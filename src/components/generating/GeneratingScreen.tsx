import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import { progressStages, progressUi } from "@/config/progress.config";
import { WORK_JOKES } from "@/config/work-jokes.config";
import { generationTasks, type TaskContext } from "@/lib/generationTasks";
import { pick, rand, sleep } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";

export default function GeneratingScreen() {
  const setStage = useAppStore((s) => s.setStage);
  const photos = useAppStore((s) => s.photos);
  const [current, setCurrent] = useState(0);
  const [stageProgress, setStageProgress] = useState(0);
  const [results, setResults] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);
  const started = useRef(0);

  useEffect(() => {
    const run = ++started.current;
    const alive = () => started.current === run;
    (async () => {
      const shared: TaskContext["shared"] = {};
      for (let i = 0; i < progressStages.length; i++) {
        if (!alive()) return;
        const st = progressStages[i];
        setCurrent(i);
        setStageProgress(0);
        setMessage(st.usesJokes ? `„${pick(WORK_JOKES).text}“` : pick(st.messages));
        const duration = rand(st.minMs, st.maxMs);
        const t0 = performance.now();
        let finished = false;
        const store = useAppStore.getState();
        const ctx: TaskContext = {
          items: store.collage.items,
          photos: store.photos,
          updateItem: store.updateItem,
          refitPhrases: store.refitPhrases,
          shared,
        };
        const task = (generationTasks[st.task]?.(ctx) ?? Promise.resolve("")).catch(() => "").then((r) => { finished = true; return r; });
        const tick = setInterval(() => {
          const p = Math.min(1, (performance.now() - t0) / duration);
          setStageProgress(finished ? p : Math.min(p, 0.94));
        }, 40);
        const [res] = await Promise.all([task, sleep(duration)]);
        clearInterval(tick);
        if (!alive()) return;
        setStageProgress(1);
        setResults((r) => ({ ...r, [st.id]: res }));
        await sleep(140);
      }
      if (!alive()) return;
      setDone(true);
      await sleep(progressUi.doneDelayMs);
      if (alive()) setStage("final");
    })();
    return () => { started.current++; };
  }, [setStage]);

  const total = progressStages.length;
  const overall = done ? 1 : (current + stageProgress) / total;
  const stage = progressStages[current];
  const thumbs = photos.slice(0, 7);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#fff3e6] via-[#ffe6f1] to-[#eee1ff] px-4 py-8">
      <div className="w-full max-w-xl rounded-3xl bg-white/90 p-6 shadow-[0_30px_80px_-30px_rgba(168,85,247,0.5)] backdrop-blur sm:p-8">
        <div className="flex justify-center gap-2">
          {thumbs.map((p, i) => (
            <motion.img key={p.id} src={p.url} alt="" className="h-12 w-12 rounded-xl object-cover shadow" animate={{ y: i === current % thumbs.length ? -8 : 0, scale: i === current % thumbs.length ? 1.15 : 1 }} transition={{ type: "spring", stiffness: 300 }} />
          ))}
        </div>
        <h1 className="mt-5 text-center font-display text-2xl font-extrabold"><span className="ig-text">{done ? progressUi.doneText : progressUi.title}</span></h1>

        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-sm font-bold">
            <span className="truncate pr-3">{done ? "🎉" : stage.label}</span>
            <span className="tabular-nums">{Math.round(overall * 100)}%</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-pink-100">
            <div className="ig-gradient shimmer h-full rounded-full transition-[width] duration-100" style={{ width: `${overall * 100}%` }} />
          </div>
          <motion.p key={message} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-3 min-h-10 text-center text-sm italic text-neutral-500">{done ? "" : message}</motion.p>
        </div>

        <ul className="mt-4 space-y-1.5">
          {progressStages.map((s, i) => {
            const isDone = done || i < current;
            const active = !done && i === current;
            return (
              <li key={s.id} className={`flex items-start gap-2.5 text-sm transition ${isDone || active ? "opacity-100" : "opacity-35"}`}>
                <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${isDone ? "bg-emerald-500 text-white" : active ? "bg-pink-500 text-white" : "bg-neutral-200"}`}>
                  {isDone ? <Check size={12} strokeWidth={3} /> : active ? <Loader2 size={12} className="animate-spin" /> : null}
                </span>
                <span className="flex-1">
                  <span className={active ? "font-bold" : "font-medium"}>{s.label}</span>
                  {isDone && results[s.id] && <span className="block text-xs text-neutral-500">{results[s.id]}</span>}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
