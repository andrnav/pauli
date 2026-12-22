import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bookmark, Heart, MessageCircle, Send, X } from "lucide-react";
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
  const closeRef = useRef(onClose);
  const historyEntryRef = useRef(false);
  const closingRef = useRef(false);

  useEffect(() => { closeRef.current = onClose; }, [onClose]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousTouchAction = document.body.style.touchAction;
    const previousScrollY = window.scrollY;

    // Give the post its own history entry so Safari's Back gesture closes the post first.
    const modalUrl = `${window.location.pathname}${window.location.search}#post-${encodeURIComponent(postId)}`;
    window.history.pushState({ ...(window.history.state ?? {}), instagramPostModal: postId }, "", modalUrl);
    historyEntryRef.current = true;

    const closeFromHistory = () => {
      closingRef.current = true;
      historyEntryRef.current = false;
      closeRef.current();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") requestClose();
    };
    const requestClose = () => {
      if (closingRef.current) return;
      closingRef.current = true;
      if (historyEntryRef.current) {
        historyEntryRef.current = false;
        window.history.back();
      } else {
        closeRef.current();
      }
    };
    const onPopState = () => closeFromHistory();

    window.addEventListener("keydown", onKey);
    window.addEventListener("popstate", onPopState);
    document.body.style.overflow = "hidden";
    document.body.style.touchAction = "none";

    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", onPopState);
      document.body.style.overflow = previousOverflow;
      document.body.style.touchAction = previousTouchAction;
      // Restore the exact profile scroll position after the modal has gone.
      requestAnimationFrame(() => window.scrollTo(0, previousScrollY));
    };
  }, [postId]);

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
    <motion.div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => {
      if (historyEntryRef.current && !closingRef.current) {
        closingRef.current = true;
        historyEntryRef.current = false;
        window.history.back();
      } else {
        onClose();
      }
    }}>
      <motion.div
        initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-[470px] flex-col overflow-hidden rounded-t-3xl bg-white sm:rounded-3xl"
        style={{ maxHeight: "calc(100dvh - env(safe-area-inset-top))", height: "min(94dvh, 900px)" }}
      >
        <div className="relative z-10 flex min-h-[56px] shrink-0 items-center gap-3 border-b border-neutral-100 bg-white px-4 py-3" style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}>
          <span className="ig-gradient rounded-full p-[2px]"><span className="block rounded-full border-2 border-white"><Avatar user={ig.profile.username} size={32} /></span></span>
          <div className="flex-1 leading-tight">
            <div className="text-sm font-bold">{ig.profile.username}</div>
            <div className="text-xs text-neutral-500">{post.location}</div>
          </div>
          <button onClick={() => {
            if (historyEntryRef.current && !closingRef.current) {
              closingRef.current = true;
              historyEntryRef.current = false;
              window.history.back();
            } else {
              onClose();
            }
          }} aria-label="Close post" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-900 active:bg-neutral-200">
            <X size={22} strokeWidth={2.5} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain" style={{ WebkitOverflowScrolling: "touch" }}>
          <div className="relative select-none" onDoubleClick={dbl}>
            <img src={post.image} alt={post.caption} className="aspect-square w-full object-cover" />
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

        <form onSubmit={submit} className="flex shrink-0 items-center gap-3 border-t border-neutral-100 bg-white px-4 py-3" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
          <Avatar user={ig.profile.username} size={28} />
          <input id="comment-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a comment..." className="flex-1 text-sm outline-none" />
          <button type="submit" disabled={!text.trim()} className="text-sm font-bold text-blue-500 disabled:opacity-40">Post</button>
        </form>
      </motion.div>
    </motion.div>
  );
}
