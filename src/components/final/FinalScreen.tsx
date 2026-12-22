import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import type Konva from "konva";
import { ArrowLeft, Download, Pencil, Printer } from "lucide-react";
import { finalMessageConfig as cfg } from "@/config/final-message.config";
import { CANVAS } from "@/config/collage.config";
import { downloadBlob, exportStageBlob, printBlob, type ExportFormat } from "@/lib/exportUtils";
import { useAppStore } from "@/store/useAppStore";
import CollageCanvas from "../collage/CollageCanvas";

export default function FinalScreen() {
  const { collage, setStage } = useAppStore();
  const stageRef = useRef<Konva.Stage | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const colors = ["#ff2e93", "#ff8a00", "#a855f7", "#ffd36b"];
    confetti({ particleCount: 140, spread: 90, origin: { y: 0.3 }, colors });
    const t = setTimeout(() => confetti({ particleCount: 90, angle: 60, spread: 70, origin: { x: 0, y: 0.6 }, colors }), 400);
    const t2 = setTimeout(() => confetti({ particleCount: 90, angle: 120, spread: 70, origin: { x: 1, y: 0.6 }, colors }), 400);
    return () => { clearTimeout(t); clearTimeout(t2); confetti.reset(); };
  }, []);

  const run = async (kind: ExportFormat | "print") => {
    const stage = stageRef.current;
    if (!stage) return;
    setBusy(kind);
    setError("");
    try {
      await new Promise((r) => setTimeout(r, 30));
      const blob = await exportStageBlob(stage, kind === "print" ? "png" : kind);
      if (kind === "print") printBlob(blob);
      else downloadBlob(blob, `${cfg.fileName}.${kind}`);
    } catch {
      setError("Nepavyko sugeneruoti failo. Pabandyk dar kartą.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fff3e6] via-[#ffe8f2] to-[#efe3ff] px-4 py-8">
      <div className="mx-auto max-w-4xl text-center">
        <motion.h1 initial={{ opacity: 0, scale: 0.9, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: "spring", damping: 14 }} className="ig-text font-display text-3xl font-extrabold sm:text-5xl">
          {cfg.title}
        </motion.h1>
        {cfg.lines.map((l, i) => (
          <motion.p key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.25 }} className={`mx-auto mt-3 max-w-2xl ${i === 0 ? "text-lg font-semibold text-neutral-800" : "text-sm text-neutral-600"}`}>{l}</motion.p>
        ))}

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mx-auto mt-8" style={{ aspectRatio: `${CANVAS.width} / ${CANVAS.height}`, height: "min(74vh, 800px)", maxWidth: "100%" }}>
          <CollageCanvas items={collage.items} templateId={collage.templateId} backgroundId={collage.backgroundId} readOnly stageRef={stageRef} />
        </motion.div>

        <div className="mx-auto mt-8 flex max-w-2xl flex-wrap items-center justify-center gap-3">
          <button className="btn-primary" disabled={!!busy} onClick={() => run("jpg")}><Download size={18} /> {busy === "jpg" ? "…" : cfg.buttons.jpg}</button>
          <button className="btn-primary" disabled={!!busy} onClick={() => run("png")}><Download size={18} /> {busy === "png" ? "…" : cfg.buttons.png}</button>
          <button className="btn-ghost" disabled={!!busy} onClick={() => run("print")}><Printer size={18} /> {busy === "print" ? "…" : cfg.buttons.print}</button>
          <button className="btn-ghost" onClick={() => setStage("editor")}><Pencil size={18} /> {cfg.buttons.edit}</button>
          <button className="btn-ghost" onClick={() => setStage("profile")}><ArrowLeft size={18} /> {cfg.buttons.back}</button>
        </div>
        {error && <p className="mt-3 text-sm font-medium text-red-600">{error}</p>}
      </div>
    </div>
  );
}
