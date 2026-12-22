import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Bookmark, Camera, ChevronDown, Clapperboard, Grid3x3, Heart, House, LogOut, Menu, MessageCircle, Search, Sparkles, SquarePlus, Tag } from "lucide-react";
import { instagramConfig as ig } from "@/config/instagram.config";
import { postsConfig } from "@/config/posts.config";
import { storiesConfig } from "@/config/stories.config";
import { appConfig } from "@/config/app.config";
import { useAppStore } from "@/store/useAppStore";
import PostModal from "./PostModal";
import StoryViewer from "./StoryViewer";
import MemoriesPopup from "./MemoriesPopup";
import MessageSheet from "./MessageSheet";

type Tab = "grid" | "reels" | "tagged";

export default function InstagramProfile() {
  const { following, toggleFollow, liked, extraComments, memoriesOpen, memoriesDisabled, memoriesShown, setMemoriesOpen, markMemoriesShown, setStage, resetSession } = useAppStore();
  const [tab, setTab] = useState<Tab>("grid");
  const [openPost, setOpenPost] = useState<string | null>(null);
  const postHistoryEntry = useRef(false);
  const [openStory, setOpenStory] = useState<number | null>(null);
  const [menu, setMenu] = useState(false);
  const [msg, setMsg] = useState(false);
  const p = ig.profile;

  useEffect(() => {
    if (memoriesShown || memoriesDisabled) return;
    const t = setTimeout(() => { setMemoriesOpen(true); markMemoriesShown(); }, 900);
    return () => clearTimeout(t);
  }, [memoriesShown, memoriesDisabled, setMemoriesOpen, markMemoriesShown]);

  // Keep the post detail inside browser history so the native Back gesture
  // closes the post first instead of leaving the Instagram screen.
  useEffect(() => {
    if (!openPost) return;

    const previousState = window.history.state ?? {};
    window.history.pushState({ ...previousState, __instagramPost: openPost }, "");
    postHistoryEntry.current = true;

    const handlePopState = () => {
      if (postHistoryEntry.current) {
        postHistoryEntry.current = false;
        setOpenPost(null);
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [openPost]);

  const closePost = () => {
    if (postHistoryEntry.current && window.history.state?.__instagramPost) {
      window.history.back();
      return;
    }
    postHistoryEntry.current = false;
    setOpenPost(null);
  };

  const startRecap = () => { setMemoriesOpen(false); setStage("upload"); };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fff3e6] via-[#ffe9f2] to-[#f1e6ff] sm:py-5">
      <div className="relative mx-auto flex min-h-screen w-full flex-col bg-white sm:min-h-[calc(100vh-2.5rem)] sm:overflow-clip sm:rounded-[2rem] sm:border sm:border-pink-100 sm:shadow-[0_30px_80px_-30px_rgba(168,85,247,0.45)]" style={{ maxWidth: appConfig.phoneMaxWidth }}>
        {/* top bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-neutral-100 bg-white/90 px-4 py-3 backdrop-blur">
          <button className="flex items-center gap-1 text-lg font-bold" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            {p.username} <ChevronDown size={16} />
          </button>
          <div className="relative flex items-center gap-4">
            <button aria-label="Create recap" onClick={startRecap}><SquarePlus size={24} /></button>
            <button aria-label="Notifications" className="relative" onClick={() => setMemoriesOpen(true)}>
              <Bell size={24} />
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-pink-500 ring-2 ring-white" />
            </button>
            <button aria-label="Menu" onClick={() => setMenu((v) => !v)}><Menu size={24} /></button>
            <AnimatePresence>
              {menu && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute right-0 top-9 z-30 w-56 overflow-hidden rounded-2xl border border-neutral-100 bg-white text-sm shadow-xl">
                  <button onClick={startRecap} className="flex w-full items-center gap-2 px-4 py-3 text-left font-semibold hover:bg-pink-50"><Sparkles size={16} className="text-pink-500" /> Create my 2026 recap</button>
                  <button onClick={() => { setMenu(false); resetSession(); }} className="flex w-full items-center gap-2 px-4 py-3 text-left text-neutral-600 hover:bg-neutral-50"><LogOut size={16} /> Log out & clear data</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        <main className="flex-1 pb-20">
          {/* profile */}
          <section className="px-4 pt-4">
            <div className="flex items-center gap-5">
              <div className="ig-gradient shrink-0 rounded-full p-[3px]">
                <img src={p.avatar} alt="" className="h-20 w-20 rounded-full border-[3px] border-white object-cover sm:h-24 sm:w-24" />
              </div>
              <div className="flex flex-1 justify-around text-center">
                <Stat n={p.posts} label="posts" />
                <Stat n={p.followers + (following ? 0 : -1)} label="followers" />
                <Stat n={p.following} label="following" />
              </div>
            </div>
            <div className="mt-3 text-sm">
              <div className="font-bold">{p.displayName}</div>
              <div>{p.bio}</div>
              <div className="mt-1 text-xs text-neutral-500">
                {p.followedByPrefix} <b className="text-neutral-800">{p.followedBy[0]}</b>, <b className="text-neutral-800">{p.followedBy[1]}</b> and <b className="text-neutral-800">{p.followedBy[2]}</b>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <button onClick={toggleFollow} className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${following ? "bg-neutral-100 hover:bg-neutral-200" : "ig-gradient text-white"}`}>
                {following ? <span className="inline-flex items-center gap-1">{p.followingLabel} <ChevronDown size={14} /></span> : p.followLabel}
              </button>
              <button onClick={() => setMsg(true)} className="flex-1 rounded-lg bg-neutral-100 py-2 text-sm font-semibold transition hover:bg-neutral-200">{p.messageLabel}</button>
            </div>
          </section>

          {/* stories */}
          <section className="scrollbar-none mt-4 flex gap-4 overflow-x-auto px-4 pb-2">
            {storiesConfig.map((s, i) => (
              <button key={s.id} onClick={() => setOpenStory(i)} className="flex w-16 shrink-0 flex-col items-center gap-1">
                <span className="ig-gradient rounded-full p-[2.5px]">
                  <span className="flex h-[60px] w-[60px] items-center justify-center rounded-full border-[3px] border-white text-2xl" style={{ background: s.gradient }}>{s.emoji}</span>
                </span>
                <span className="w-full truncate text-center text-[11px] text-neutral-700">{s.label}</span>
              </button>
            ))}
          </section>

          {/* tabs */}
          <div className="mt-2 flex border-t border-neutral-100">
            {([["grid", Grid3x3], ["reels", Clapperboard], ["tagged", Tag]] as const).map(([id, Icon]) => (
              <button key={id} onClick={() => setTab(id)} aria-label={id} className={`flex flex-1 justify-center border-t-2 py-3 ${tab === id ? "border-neutral-900 text-neutral-900" : "border-transparent text-neutral-400"}`}>
                <Icon size={22} />
              </button>
            ))}
          </div>

          {tab === "grid" ? (
            <div className="grid grid-cols-3 gap-0.5">
              {postsConfig.map((post) => (
                <button key={post.id} onClick={() => setOpenPost(post.id)} className="group relative aspect-square overflow-hidden bg-neutral-100">
                  <img src={post.image} alt={post.caption} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" loading="lazy" />
                  <div className="absolute inset-0 flex items-center justify-center gap-4 bg-black/35 text-sm font-bold text-white opacity-0 transition group-hover:opacity-100">
                    <span className="flex items-center gap-1"><Heart size={16} fill="white" /> {post.likes + (liked[post.id] ? 1 : 0)}</span>
                    <span className="flex items-center gap-1"><MessageCircle size={16} fill="white" /> {post.comments.length + (extraComments[post.id]?.length ?? 0)}</span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center py-16 text-neutral-400">
              <Camera size={40} strokeWidth={1.4} />
              <p className="mt-3 text-sm">{tab === "reels" ? ig.emptyTabs.reels : ig.emptyTabs.tagged}</p>
            </div>
          )}
        </main>

        {/* bottom nav */}
        <nav className="sticky bottom-0 z-20 flex items-center justify-around border-t border-neutral-100 bg-white/95 py-3 backdrop-blur">
          <button aria-label="Home" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}><House size={25} /></button>
          <button aria-label="Search" onClick={() => setMemoriesOpen(true)}><Search size={25} /></button>
          <button aria-label="Create" onClick={startRecap} className="ig-gradient rounded-xl p-1.5 text-white"><SquarePlus size={22} /></button>
          <button aria-label="Saved" onClick={() => setTab("tagged")}><Bookmark size={25} /></button>
          <img src={p.avatar} alt="" className="h-7 w-7 rounded-full border-2 border-neutral-900 object-cover" />
        </nav>

        <AnimatePresence>{memoriesOpen && <MemoriesPopup onCreate={startRecap} />}</AnimatePresence>
      </div>

      <AnimatePresence>{openPost && <PostModal postId={openPost} onClose={closePost} />}</AnimatePresence>
      <AnimatePresence>{openStory !== null && <StoryViewer startIndex={openStory} onClose={() => setOpenStory(null)} />}</AnimatePresence>
      <AnimatePresence>{msg && <MessageSheet onClose={() => setMsg(false)} />}</AnimatePresence>
    </div>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <div>
      <div className="text-base font-bold">{n}</div>
      <div className="text-xs text-neutral-600">{label}</div>
    </div>
  );
}
