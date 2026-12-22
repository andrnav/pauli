import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Check, CheckCircle2, Fingerprint, ShieldCheck } from "lucide-react";
import { identityVerificationConfig as cfg } from "@/config/identity-verification.config";
import type { VerificationAnswer, VerificationQuestion } from "@/types";
import { pick, shuffle } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";

interface PreparedQuestion extends VerificationQuestion { shuffled: VerificationAnswer[] }

const isCorrect = (q: VerificationQuestion, answerId: string) =>
  Array.isArray(q.correctAnswerId) ? q.correctAnswerId.includes(answerId) : q.correctAnswerId === answerId;

const correctText = (q: VerificationQuestion, answerId: string) =>
  typeof q.feedbackCorrect === "string" ? q.feedbackCorrect : q.feedbackCorrect[answerId] ?? Object.values(q.feedbackCorrect)[0] ?? "";

function prepare(): PreparedQuestion[] {
  let list = cfg.questions.filter((q) => q.enabled);
  if (cfg.questionOrder === "random") list = shuffle(list);
  return list.map((q) => ({ ...q, shuffled: cfg.shuffleAnswers ? shuffle(q.answers) : q.answers }));
}

type Phase = "intro" | "questions" | "success";

export default function IdentityVerification() {
  const setStage = useAppStore((s) => s.setStage);
  const questions = useMemo(prepare, []);
  const [phase, setPhase] = useState<Phase>("intro");
  const [index, setIndex] = useState(0);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [reaction, setReaction] = useState<{ ok: boolean; text: string; sub?: string; answerId: string } | null>(null);
  const [shake, setShake] = useState(0);

  const q = questions[index];
  const total = questions.length;

  const start = () => (total === 0 ? setPhase("success") : setPhase("questions"));

  const answer = (a: VerificationAnswer) => {
    if (reaction || !q) return;
    if (isCorrect(q, a.id)) {
      setReaction({ ok: true, text: correctText(q, a.id), answerId: a.id });
      setTimeout(() => {
        setReaction(null);
        setWrongIds([]);
        if (index + 1 >= total) setPhase("success");
        else setIndex(index + 1);
      }, cfg.timings.correctFeedbackMs);
    } else {
      const specific = q.feedbackIncorrect ? (Array.isArray(q.feedbackIncorrect) ? pick(q.feedbackIncorrect) : q.feedbackIncorrect) : null;
      const generic = pick(cfg.incorrectMessages);
      setWrongIds((w) => [...w, a.id]);
      setShake((n) => n + 1);
      setReaction({ ok: false, text: specific ?? generic, sub: specific ? generic : undefined, answerId: a.id });
      setTimeout(() => setReaction(null), cfg.timings.incorrectFeedbackMs);
    }
  };

  const tr = cfg.timings.transitionSec;

  return (
    <div className="relative flex min-h-screen flex-col bg-[#eef1f6] text-slate-900"
      style={{ backgroundImage: "radial-gradient(circle at 20% 10%, #ffffff 0, transparent 45%), linear-gradient(#dfe5ee 1px, transparent 1px), linear-gradient(90deg,#dfe5ee 1px, transparent 1px)", backgroundSize: "auto, 44px 44px, 44px 44px" }}>
      <header className="flex items-center justify-between border-b border-slate-200 bg-white/80 px-5 py-3 backdrop-blur">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <ShieldCheck size={18} className="text-slate-900" /> SECURE ACCESS
        </div>
        <div className="hidden text-xs text-slate-500 sm:block">{cfg.securityBadge}</div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }} className="w-full max-w-lg">
          <AnimatePresence mode="wait">
            {phase === "intro" && (
              <motion.section key="intro" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: tr }}
                className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-[0_20px_50px_-25px_rgba(15,23,42,0.4)]">
                <motion.div animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 2.2, repeat: Infinity }}
                  className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-slate-900 text-white">
                  <Fingerprint size={32} />
                </motion.div>
                <h1 className="text-xl font-extrabold tracking-wide text-slate-900 sm:text-2xl">{cfg.title}</h1>
                <p className="mt-3 text-base font-medium text-slate-700">{cfg.subtitle}</p>
                <p className="mt-2 text-sm text-slate-500">{cfg.description}</p>
                <button onClick={start} className="mt-7 w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white transition hover:bg-slate-700">
                  {cfg.startButton}
                </button>
              </motion.section>
            )}

            {phase === "questions" && q && (
              <motion.section key={q.id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: tr }}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_20px_50px_-25px_rgba(15,23,42,0.4)] sm:p-8">
                <div className="mb-5">
                  <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <span>{cfg.stepLabel} {index + 1}/{total}</span>
                    <ShieldCheck size={16} />
                  </div>
                  <div className="flex gap-1.5">
                    {questions.map((_, k) => (
                      <div key={k} className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                        <motion.div className="h-full bg-slate-900" initial={false} animate={{ width: k < index ? "100%" : k === index ? "35%" : "0%" }} />
                      </div>
                    ))}
                  </div>
                </div>

                <motion.div key={shake} animate={shake ? { x: [0, -9, 9, -6, 6, 0] } : {}} transition={{ duration: 0.4 }}>
                  <h2 className="text-lg font-bold leading-snug text-slate-900 sm:text-xl">{q.question}</h2>
                  <div className="mt-5 space-y-3">
                    {q.shuffled.map((a, n) => {
                      const wrong = wrongIds.includes(a.id);
                      const chosenOk = reaction?.ok && reaction.answerId === a.id;
                      return (
                        <button
                          key={a.id}
                          disabled={!!reaction || wrong}
                          onClick={() => answer(a)}
                          className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition ${
                            chosenOk ? "border-emerald-500 bg-emerald-50 text-emerald-900"
                            : wrong ? "border-red-200 bg-red-50 text-red-300 line-through"
                            : "border-slate-200 bg-white text-slate-800 hover:border-slate-900 hover:bg-slate-50"
                          }`}
                        >
                          <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${chosenOk ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-600"}`}>
                            {chosenOk ? <Check size={14} /> : String.fromCharCode(65 + n)}
                          </span>
                          {a.text}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>

                <div className="mt-5 min-h-[76px]">
                  <AnimatePresence>
                    {reaction && (
                      <motion.div
                        key={reaction.text + reaction.answerId}
                        initial={{ opacity: 0, y: 10, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0 }}
                        role="status"
                        className={`flex items-start gap-3 rounded-xl border p-4 ${reaction.ok ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-red-200 bg-red-50 text-red-900"}`}
                      >
                        {reaction.ok ? <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-600" size={20} /> : <AlertTriangle className="mt-0.5 shrink-0 text-red-600" size={20} />}
                        <div>
                          <div className="text-xs font-bold uppercase tracking-wider opacity-70">{reaction.ok ? cfg.correctTitle : cfg.incorrectTitle}</div>
                          <div className="text-sm font-semibold">{reaction.text}</div>
                          {reaction.sub && <div className="mt-1 text-xs opacity-75">{reaction.sub}</div>}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.section>
            )}

            {phase === "success" && (
              <motion.section key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: tr }}
                className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-[0_20px_50px_-25px_rgba(16,185,129,0.5)]">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.15 }}
                  className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500 text-white">
                  <Check size={44} strokeWidth={3} />
                </motion.div>
                <h1 className="text-xl font-extrabold tracking-wide text-slate-900 sm:text-2xl">{cfg.success.title}</h1>
                <p className="mt-3 text-base text-slate-600">{cfg.success.message}</p>
                <button onClick={() => setStage("profile")} className="mt-7 w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white transition hover:bg-slate-700">
                  {cfg.success.button}
                </button>
              </motion.section>
            )}
          </AnimatePresence>
        </motion.div>
      </main>
    </div>
  );
}
