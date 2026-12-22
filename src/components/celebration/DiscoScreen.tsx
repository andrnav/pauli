import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import { Volume2, VolumeX } from "lucide-react";
import { celebrationConfig } from "@/config/celebration.config";
import { partyAudio } from "@/lib/audio";
import { useAppStore } from "@/store/useAppStore";

const cfg = celebrationConfig.disco;

interface Pop { id: number; emoji: string; x: number; y: number; size: number; rot: number }

export default function DiscoScreen() {
  const setStage = useAppStore((s) => s.setStage);
  const [pops, setPops] = useState<Pop[]>([]);
  const [dark, setDark] = useState(false);
  const [muted, setMuted] = useState(false);
  const counter = useRef(0);

  useEffect(() => {
    partyAudio.unlock();
    partyAudio.start();

    const emojiTimer = setInterval(() => {
      const id = ++counter.current;
      const p: Pop = {
        id,
        emoji: cfg.emojis[Math.floor(Math.random() * cfg.emojis.length)],
        x: 8 + Math.random() * 78,
        y: 12 + Math.random() * 68,
        size: 90 + Math.random() * 120,
        rot: -25 + Math.random() * 50,
      };
      setPops((l) => [...l.slice(-5), p]);
      setTimeout(() => setPops((l) => l.filter((x) => x.id !== id)), 1600);
    }, cfg.bigEmojiIntervalMs);

    const burst = () => {
      confetti({ particleCount: 70, spread: 80, origin: { x: Math.random(), y: 0.2 + Math.random() * 0.3 }, colors: cfg.colors });
    };
    burst();
    const confettiTimer = setInterval(burst, cfg.confettiIntervalMs);

    // abrupt ending: music stops, screen goes dark, then the serious screen appears
    const end = setTimeout(() => {
      clearInterval(emojiTimer);
      clearInterval(confettiTimer);
      confetti.reset();
      partyAudio.stop();
      setPops([]);
      setDark(true);
      setTimeout(() => setStage("verification"), celebrationConfig.blackoutMs);
    }, cfg.durationMs);

    return () => {
      clearInterval(emojiTimer);
      clearInterval(confettiTimer);
      clearTimeout(end);
      confetti.reset();
      partyAudio.stop();
    };
  }, [setStage]);

  const toggleMute = () => { const m = !muted; setMuted(m); partyAudio.setMuted(m); };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#09000f]">
      {/* beams */}
      <div className="disco-beams absolute left-1/2 top-1/2 h-[220vmax] w-[220vmax] -translate-x-1/2 -translate-y-1/2 opacity-70"
        style={{ background: `repeating-conic-gradient(from 0deg, ${cfg.colors[0]}55 0deg 10deg, transparent 10deg 30deg, ${cfg.colors[2]}55 30deg 40deg, transparent 40deg 60deg, ${cfg.colors[3]}44 60deg 70deg, transparent 70deg 90deg)` }} />
      <div className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 45%, transparent 0%, #09000fcc 70%)" }} />
      {cfg.colors.map((c, k) => (
        <motion.div
          key={c}
          className="absolute h-72 w-72 rounded-full blur-3xl"
          style={{ background: c, left: `${(k * 19) % 85}%`, top: `${(k * 31) % 75}%`, opacity: 0.35 }}
          animate={{ scale: [1, 1.5, 1], x: [0, 40, -40, 0], opacity: [0.25, 0.5, 0.25] }}
          transition={{ duration: 2.4 + k * 0.3, repeat: Infinity }}
        />
      ))}

      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 text-center">
        <div className="beat text-[7rem] leading-none sm:text-[10rem]">🪩</div>
        <h1 className="neon-text mt-2 font-display text-5xl font-extrabold tracking-wider sm:text-8xl">{cfg.title}</h1>
        <p className="mt-3 font-display text-lg font-semibold text-pink-200 sm:text-2xl">{cfg.subtitle}</p>
      </div>

      <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden="true">
      <AnimatePresence>
        {pops.map((p) => (
          <motion.div
            key={p.id}
            className="pointer-events-none absolute select-none"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              fontSize: `${p.size}px`,
              lineHeight: 1,
              fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif',
              WebkitTextFillColor: "initial",
              textRendering: "geometricPrecision",
              transform: "translate3d(0,0,0)",
            }}
            initial={{ scale: 0, rotate: p.rot - 40, opacity: 0 }}
            animate={{ scale: 1, rotate: p.rot, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 14 }}
          >
            {p.emoji}
          </motion.div>
        ))}
      </AnimatePresence>
      </div>

      <button onClick={toggleMute} aria-label="Mute" className="absolute right-4 top-4 z-30 rounded-full bg-white/15 p-3 text-white backdrop-blur hover:bg-white/25">
        {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
      </button>

      <motion.div className="pointer-events-none absolute inset-0 z-40 bg-black" initial={false} animate={{ opacity: dark ? 1 : 0 }} transition={{ duration: dark ? 0.12 : 0 }} />
    </div>
  );
}
