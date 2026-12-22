import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { celebrationConfig } from "@/config/celebration.config";
import { useAppStore } from "@/store/useAppStore";

const { trustPhrases, trustPhraseTransitionMs } = celebrationConfig;

export default function TrustAnimation() {
  const setStage = useAppStore((s) => s.setStage);
  const [i, setI] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => {
      if (i + 1 >= trustPhrases.length) setStage("disco");
      else setI(i + 1);
    }, trustPhrases[i].durationMs);
    return () => clearTimeout(t);
  }, [i, setStage]);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#fff3e0] via-[#ffe1ee] to-[#efe2ff] px-6">
      {[...Array(10)].map((_, k) => (
        <motion.span
          key={k}
          className="pointer-events-none absolute text-2xl opacity-40"
          style={{ left: `${(k * 37) % 100}%`, top: `${(k * 53) % 100}%` }}
          animate={{ y: [0, -18, 0], rotate: [0, 12, -12, 0] }}
          transition={{ duration: 4 + (k % 3), repeat: Infinity, delay: k * 0.2 }}
        >
          {["✨", "💖", "⭐", "🌸"][k % 4]}
        </motion.span>
      ))}
      <AnimatePresence mode="wait">
        <motion.h1
          key={i}
          initial={{ opacity: 0, y: 24, scale: 0.92, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -24, scale: 1.04, filter: "blur(6px)" }}
          transition={{ duration: trustPhraseTransitionMs / 1000 }}
          className="ig-text max-w-3xl text-center font-display text-4xl font-extrabold leading-tight sm:text-6xl"
        >
          {trustPhrases[i].text}
        </motion.h1>
      </AnimatePresence>
      <div className="absolute bottom-10 flex gap-2">
        {trustPhrases.map((_, k) => (
          <span key={k} className={`h-1.5 rounded-full transition-all ${k === i ? "w-8 bg-pink-500" : "w-3 bg-pink-300/60"}`} />
        ))}
      </div>
    </div>
  );
}
