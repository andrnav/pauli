import { motion } from "framer-motion";
import { X } from "lucide-react";
import { instagramConfig as ig } from "@/config/instagram.config";
import { useAppStore } from "@/store/useAppStore";

export default function MemoriesPopup({ onCreate }: { onCreate: () => void }) {
  const { setMemoriesOpen, disableMemories } = useAppStore();
  const c = ig.memoriesPopup;
  return (
    <motion.div className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 p-5 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMemoriesOpen(false)}>
      <motion.div
        initial={{ scale: 0.85, y: 30, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: "spring", damping: 18 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-2xl"
      >
        <div className="ig-gradient relative flex h-32 items-center justify-center text-6xl">
          <motion.span animate={{ rotate: [0, 8, -8, 0], scale: [1, 1.1, 1] }} transition={{ duration: 2.5, repeat: Infinity }}>✨</motion.span>
          <button onClick={() => setMemoriesOpen(false)} aria-label="Close" className="absolute right-3 top-3 rounded-full bg-white/25 p-1.5 text-white hover:bg-white/40"><X size={18} /></button>
        </div>
        <div className="p-6 text-center">
          <h2 className="font-display text-xl font-extrabold">{c.title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">{c.text}</p>
          <button onClick={onCreate} className="btn-primary mt-5 w-full">{c.button}</button>
          <div className="mt-3 flex justify-center gap-5 text-xs font-semibold text-neutral-500">
            <button onClick={() => setMemoriesOpen(false)} className="hover:text-neutral-800">{c.dismiss}</button>
            <button onClick={disableMemories} className="hover:text-neutral-800">{c.disable}</button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
