import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Volume2, VolumeX } from "lucide-react";
import { storiesConfig } from "@/config/stories.config";
import { instagramConfig as ig } from "@/config/instagram.config";

const SLIDE_MS = 5000;

type StoryViewerProps = { startIndex: number; onClose: () => void };

export default function StoryViewer({ startIndex, onClose }: StoryViewerProps) {
  const [storyIndex, setStoryIndex] = useState(startIndex);
  const [slideIndex, setSlideIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const story = storiesConfig[storyIndex];
  const slide = story.slides[slideIndex];
  const backgroundImage = slide.image && !imageFailed ? slide.image : undefined;

  const next = useCallback(() => {
    if (slideIndex + 1 < story.slides.length) {
      setSlideIndex((value) => value + 1);
    } else if (storyIndex + 1 < storiesConfig.length) {
      setStoryIndex((value) => value + 1);
      setSlideIndex(0);
    } else {
      onClose();
    }
  }, [slideIndex, story.slides.length, storyIndex, onClose]);

  const previous = useCallback(() => {
    if (slideIndex > 0) {
      setSlideIndex((value) => value - 1);
    } else if (storyIndex > 0) {
      const previousStory = storiesConfig[storyIndex - 1];
      setStoryIndex((value) => value - 1);
      setSlideIndex(previousStory.slides.length - 1);
    }
  }, [slideIndex, storyIndex]);

  useEffect(() => {
    setImageFailed(false);
  }, [storyIndex, slideIndex]);

  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(next, SLIDE_MS);
    return () => window.clearTimeout(timer);
  }, [next, paused]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") previous();
      if (event.key === " ") setPaused((value) => !value);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [next, previous, onClose]);

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (!touchStart.current) return;
    const dx = event.changedTouches[0].clientX - touchStart.current.x;
    const dy = event.changedTouches[0].clientY - touchStart.current.y;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) next(); else previous();
    }
    touchStart.current = null;
  };

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-0 sm:p-5"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="relative h-[100dvh] w-full max-w-[430px] overflow-hidden bg-[#17131b] shadow-2xl sm:h-[min(92dvh,850px)] sm:rounded-[28px]"
        initial={{ scale: 0.96, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.97 }}
        transition={{ duration: 0.22 }}
        onClick={(event) => event.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Full-bleed story photograph. The gradient remains as a fallback. */}
        <div className="absolute inset-0" style={{ background: slide.gradient }} />
        <AnimatePresence mode="wait">
          {backgroundImage && (
            <motion.img
              key={backgroundImage}
              src={backgroundImage}
              alt="Story nuotrauka"
              className="absolute inset-0 h-full w-full object-cover"
              initial={{ opacity: 0, scale: 1.035 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              onError={() => setImageFailed(true)}
            />
          )}
        </AnimatePresence>

        {/* Contrast overlays keep the Instagram controls and caption readable. */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-transparent via-[35%] to-black/65" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-black/35 to-transparent" />

        {/* Story progress segments */}
        <div className="absolute left-3 right-3 top-3 z-30 flex gap-[3px]">
          {story.slides.map((_, index) => (
            <div key={`${story.id}-${index}`} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/40">
              {index < slideIndex && <div className="h-full w-full rounded-full bg-white" />}
              {index === slideIndex && (
                <motion.div
                  key={`${storyIndex}-${slideIndex}-${paused}`}
                  className="h-full rounded-full bg-white"
                  initial={{ width: "0%" }} animate={{ width: paused ? undefined : "100%" }}
                  transition={{ duration: SLIDE_MS / 1000, ease: "linear" }}
                  style={paused ? { width: "45%" } : undefined}
                />
              )}
            </div>
          ))}
        </div>

        {/* Instagram account header */}
        <div className="absolute left-4 right-4 top-7 z-30 flex items-center gap-2.5 text-white">
          <img src={ig.profile.avatar} alt="" className="h-9 w-9 rounded-full border border-white/80 object-cover shadow-md" />
          <div className="min-w-0 flex items-center gap-1.5 drop-shadow-md">
            <span className="truncate text-[14px] font-bold">{ig.profile.username}</span>
            <span className="text-[13px] text-white/75">· {story.label}</span>
          </div>
          <button
            type="button" onClick={() => setPaused((value) => !value)}
            className="ml-auto grid h-9 w-9 place-items-center rounded-full text-white transition hover:bg-white/15"
            aria-label={paused ? "Tęsti istoriją" : "Pristabdyti istoriją"}
          >
            {paused ? <VolumeX size={19} /> : <Volume2 size={19} />}
          </button>
          <button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full text-white transition hover:bg-white/15" aria-label="Uždaryti">
            <X size={27} strokeWidth={2.2} />
          </button>
        </div>

        {/* Navigation hit areas */}
        <button type="button" aria-label="Ankstesnė istorija" className="absolute inset-y-20 left-0 z-20 w-[32%] cursor-pointer" onClick={previous} />
        <button type="button" aria-label="Kita istorija" className="absolute inset-y-20 right-0 z-20 w-[68%] cursor-pointer" onClick={next} />

        {/* Caption */}
        <motion.div
          key={`${storyIndex}-${slideIndex}-caption`}
          className="pointer-events-none absolute inset-x-6 bottom-[12%] z-10 flex flex-col items-center text-center text-white"
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
        >
          {slide.emoji && <div className="mb-4 text-6xl leading-none drop-shadow-[0_5px_15px_rgba(0,0,0,0.35)]">{slide.emoji}</div>}
          <p className="max-w-[340px] whitespace-pre-line font-display text-[25px] font-extrabold leading-tight tracking-[-0.035em] drop-shadow-[0_3px_12px_rgba(0,0,0,0.65)] sm:text-[28px]">
            {slide.caption}
          </p>
        </motion.div>

        <div className="pointer-events-none absolute bottom-5 left-0 right-0 z-10 text-center text-[10px] font-medium tracking-wide text-white/65">
          {paused ? "PRISTABDYTA" : "PALIESK, KAD PEREITUM TOLIAU"}
        </div>
      </motion.div>
    </motion.div>
  );
}
