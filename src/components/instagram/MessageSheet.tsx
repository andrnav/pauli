import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Send, X } from "lucide-react";
import { instagramConfig as ig } from "@/config/instagram.config";
import { pick } from "@/lib/utils";
import { Avatar } from "./PostModal";

interface Msg { id: number; from: string; text: string }

export default function MessageSheet({ onClose }: { onClose: () => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([{ id: 0, from: "gabrieleeea", text: "Ei, Paulina! Jau matei, kas laukia profilyje? 👀" }]);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const counter = useRef(1);

  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, typing]);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setMsgs((m) => [...m, { id: counter.current++, from: ig.profile.username, text: text.trim() }]);
    setText("");
    setTyping(true);
    setTimeout(() => {
      const who = pick(["gabrieleeea", "gabrieleeea", "andriusnavi", "vakare_chan"]);
      setMsgs((m) => [...m, { id: counter.current++, from: who, text: pick(ig.messageReplies) }]);
      setTyping(false);
    }, 1100);
  };

  return (
    <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div initial={{ y: 60 }} animate={{ y: 0 }} exit={{ y: 60 }} onClick={(e) => e.stopPropagation()} className="flex h-[75vh] w-full max-w-[470px] flex-col overflow-hidden rounded-t-3xl bg-white sm:rounded-3xl">
        <div className="flex items-center gap-3 border-b border-neutral-100 px-4 py-3">
          <Avatar user="gabrieleeea" size={34} />
          <div className="flex-1 leading-tight"><div className="text-sm font-bold">Lab crew 🧪</div><div className="text-xs text-neutral-500">Active now</div></div>
          <button onClick={onClose} aria-label="Close"><X size={22} /></button>
        </div>
        <div className="flex-1 space-y-2 overflow-y-auto bg-neutral-50 p-4">
          {msgs.map((m) => {
            const mine = m.from === ig.profile.username;
            return (
              <div key={m.id} className={`flex items-end gap-2 ${mine ? "justify-end" : ""}`}>
                {!mine && <Avatar user={m.from} size={24} />}
                <div className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-sm ${mine ? "ig-gradient text-white" : "bg-white shadow-sm"}`}>
                  {!mine && <div className="text-[10px] font-bold opacity-60">{m.from}</div>}
                  {m.text}
                </div>
              </div>
            );
          })}
          {typing && <div className="text-xs text-neutral-400">rašo…</div>}
          <div ref={end} />
        </div>
        <form onSubmit={send} className="flex items-center gap-2 border-t border-neutral-100 p-3">
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Message..." className="flex-1 rounded-full border border-neutral-200 px-4 py-2 text-sm outline-none focus:border-pink-400" />
          <button type="submit" disabled={!text.trim()} className="rounded-full bg-pink-500 p-2.5 text-white disabled:opacity-40" aria-label="Send"><Send size={16} /></button>
        </form>
      </motion.div>
    </motion.div>
  );
}
