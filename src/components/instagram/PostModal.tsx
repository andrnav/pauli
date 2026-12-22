import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Bookmark, Heart, MessageCircle, Send, X } from "lucide-react";
import { postsConfig } from "@/config/posts.config";
import { instagramConfig as ig } from "@/config/instagram.config";
import { useAppStore } from "@/store/useAppStore";

export function Avatar({ user, size = 28 }: { user: string; size?: number }) {
  const color = ig.commenters[user]?.color ?? "#999";
  if (user === ig.profile.username)
    return <img src={ig.profile.avatar} alt="" className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />;
  return (
    <span className="flex shrink-0 items-center justify-center rounded-full font-bold text-white" style={{ width: size, height: size, background: color, fontSize: size * 0.42 }}>
      {user[0].toUpperCase()}
    </span>
  );
}

export default function PostModal({ postId, onClose }: { postId: string; onClose: () => void }) {
  const post = postsConfig.find((p) => p.id === postId)!;
  const { liked, toggleLike, extraComments, addComment } = useAppStore();
  const [showAll, setShowAll] = useState(false);
  const [text, setText] = useState("");
  const [saved, setSaved] = useState(false);
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);

  const isLiked = !!liked[postId];
  const likeCount = post.likes + (isLiked ? 1 : 0);
  const all = [...post.comments, ...(extraComments[postId] ?? [])];
  const visible = showAll ? all : all.slice(0, 2);

  const dbl = () => { if (!isLiked) toggleLike(postId); setBurst((n) => n + 1); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    addComment(postId, text.trim());
    setText("");
    setShowAll(true);
  };

  return (
    <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[94vh] w-full max-w-[470px] flex-col overflow-hidden rounded-t-3xl bg-white sm:rounded-3xl"
      >
        <div className="flex items-center gap-3 border-b border-neutral-100 px-4 py-3">
          <span className="ig-gradient rounded-full p-[2px]"><span className="block rounded-full border-2 border-white"><Avatar user={ig.profile.username} size={32} /></span></span>
          <div className="flex-1 leading-tight">
            <div className="text-sm font-bold">{ig.profile.username}</div>
            <div className="text-xs text-neutral-500">{post.location}</div>
          </div>
          <button onClick={onClose} aria-label="Close"><X size={22} /></button>
        </div>

        <div className="overflow-y-auto">
          <div className="relative select-none" onDoubleClick={dbl}>
            <img src={post.image} alt={post.caption} className="aspect-square w-full object-cover" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Grįžti į profilį"
              className="absolute left-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white shadow-lg backdrop-blur-sm transition hover:bg-black/70 active:scale-95"
            >
              <ArrowLeft size={22} strokeWidth={2.5} />
            </button>
            <AnimatePresence>
              {burst > 0 && (
                <motion.div key={burst} className="pointer-events-none absolute inset-0 flex items-center justify-center" initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: [0.3, 1.2, 1], opacity: [0, 1, 0] }} transition={{ duration: 0.8 }}>
                  <Heart size={96} fill="white" className="text-white drop-shadow-lg" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="px-4 pt-3">
            <div className="flex items-center gap-4">
              <motion.button whileTap={{ scale: 0.8 }} onClick={() => toggleLike(postId)} aria-label="Like" aria-pressed={isLiked}>
                <Heart size={26} className={isLiked ? "text-red-500" : ""} fill={isLiked ? "currentColor" : "none"} />
              </motion.button>
              <button aria-label="Comment" onClick={() => document.getElementById("comment-input")?.focus()}><MessageCircle size={25} /></button>
              <button aria-label="Share" onClick={() => navigator.clipboard?.writeText(window.location.href).catch(() => undefined)}><Send size={24} /></button>
              <button aria-label="Save" className="ml-auto" onClick={() => setSaved((v) => !v)}><Bookmark size={25} fill={saved ? "currentColor" : "none"} /></button>
            </div>
            <div className="mt-2 text-sm font-bold">{likeCount} likes</div>
            <div className="text-xs text-neutral-500">Liked by <b className="text-neutral-800">{post.likedBy[0]}</b> and <b className="text-neutral-800">{likeCount - 1} others</b></div>
            <p className="mt-2 text-sm"><b>{ig.profile.username}</b> {post.caption}</p>

            {all.length > 2 && !showAll && (
              <button onClick={() => setShowAll(true)} className="mt-2 text-sm text-neutral-500">View all {all.length} comments</button>
            )}
            <ul className="mt-2 space-y-2.5">
              {visible.map((c) => (
                <motion.li key={c.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex items-start gap-2.5 text-sm">
                  <Avatar user={c.user} />
                  <div className="flex-1"><b>{c.user}</b> {c.text}<div className="text-[11px] text-neutral-400">{c.time}</div></div>
                </motion.li>
              ))}
            </ul>
            <div className="mt-3 pb-3 text-[10px] font-medium tracking-wide text-neutral-400">{post.timeAgo}</div>
          </div>
        </div>

        <form onSubmit={submit} className="flex items-center gap-3 border-t border-neutral-100 px-4 py-3">
          <Avatar user={ig.profile.username} size={28} />
          <input id="comment-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a comment..." className="flex-1 text-sm outline-none" />
          <button type="submit" disabled={!text.trim()} className="text-sm font-bold text-blue-500 disabled:opacity-40">Post</button>
        </form>
      </motion.div>
    </motion.div>
  );
}
