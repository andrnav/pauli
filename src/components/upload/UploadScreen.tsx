import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ImagePlus, Trash2, UploadCloud, X } from "lucide-react";
import { photoCategories, uploadConfig as cfg } from "@/config/upload.config";
import { useAppStore } from "@/store/useAppStore";

export default function UploadScreen() {
  const { photos, addFiles, setPhotoCategory, removePhoto, setStage } = useAppStore();
  const [category, setCategory] = useState(cfg.defaultCategory);
  const [filter, setFilter] = useState<string>("all");
  const [drag, setDrag] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const handle = async (files: FileList | File[] | null) => {
    if (!files || !files.length) return;
    setBusy(true);
    const { added, skipped } = await addFiles(Array.from(files), category);
    setBusy(false);
    setNote(skipped ? `Įkelta: ${added}. Praleista: ${skipped} (netinkamas formatas arba per didelis failas).` : `Įkelta nuotraukų: ${added} ✓`);
    setTimeout(() => setNote(""), 4000);
  };

  const shown = filter === "all" ? photos : photos.filter((p) => p.category === filter);
  const previewPhoto = photos.find((p) => p.id === preview);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fff3e6] via-[#ffeaf3] to-[#f1e6ff]">
      <div className="mx-auto max-w-5xl px-4 pb-32 pt-5 sm:px-6">
        <button onClick={() => setStage("profile")} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-600 hover:text-neutral-900">
          <ArrowLeft size={16} /> Back to profile
        </button>
        <h1 className="font-display text-3xl font-extrabold sm:text-4xl"><span className="ig-text">{cfg.title}</span></h1>
        <p className="mt-1 max-w-2xl text-sm text-neutral-600">{cfg.subtitle}</p>

        <div
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); void handle(e.dataTransfer.files); }}
          className={`mt-6 flex flex-col items-center rounded-3xl border-2 border-dashed p-8 text-center transition ${drag ? "scale-[1.01] border-pink-500 bg-pink-50" : "border-pink-300 bg-white/70"}`}
        >
          <motion.div animate={drag ? { y: -6 } : { y: 0 }} className="ig-gradient mb-3 flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-lg"><UploadCloud size={28} /></motion.div>
          <p className="font-display text-lg font-bold">{cfg.dropText}</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <label className="flex items-center gap-2 text-sm">
              <span className="field-label">Kategorija naujoms:</span>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm font-medium outline-none focus:border-pink-400">
                {photoCategories.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
              </select>
            </label>
            <button onClick={() => input.current?.click()} className="btn-primary" disabled={busy}><ImagePlus size={18} /> {busy ? "Kraunama…" : cfg.browseText}</button>
          </div>
          <input ref={input} type="file" multiple accept={cfg.accept} className="hidden" onChange={(e) => { void handle(e.target.files); e.target.value = ""; }} />
          <AnimatePresence>{note && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-3 text-sm font-medium text-pink-600">{note}</motion.p>}</AnimatePresence>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <div className="rounded-full bg-neutral-900 px-4 py-1.5 text-sm font-bold text-white">Įkelta nuotraukų: {photos.length}</div>
          {photos.length > 0 && (
            <button onClick={() => photos.forEach((p) => removePhoto(p.id))} className="inline-flex items-center gap-1 text-sm font-semibold text-neutral-500 hover:text-red-600"><Trash2 size={14} /> Pašalinti visas</button>
          )}
        </div>

        {photos.length > 0 && (
          <div className="scrollbar-none mt-4 flex gap-2 overflow-x-auto pb-1">
            <button className="chip" data-active={filter === "all"} onClick={() => setFilter("all")}>Visos ({photos.length})</button>
            {photoCategories.map((c) => {
              const n = photos.filter((p) => p.category === c.id).length;
              return n ? <button key={c.id} className="chip" data-active={filter === c.id} onClick={() => setFilter(c.id)}>{c.emoji} {c.label} ({n})</button> : null;
            })}
          </div>
        )}

        {photos.length === 0 ? (
          <p className="mt-10 text-center text-sm text-neutral-500">{cfg.emptyText}</p>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            <AnimatePresence>
              {shown.map((p) => (
                <motion.div key={p.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} className="overflow-hidden rounded-2xl bg-white shadow-md">
                  <div className="group relative aspect-square">
                    <button onClick={() => setPreview(p.id)} className="h-full w-full" aria-label="Peržiūrėti"><img src={p.url} alt={p.name} className="h-full w-full object-cover" /></button>
                    <button onClick={() => removePhoto(p.id)} aria-label="Pašalinti" className="absolute right-2 top-2 rounded-full bg-black/60 p-1.5 text-white transition hover:bg-red-500"><X size={14} /></button>
                  </div>
                  <select value={p.category} onChange={(e) => setPhotoCategory(p.id, e.target.value)} className="w-full border-t border-neutral-100 bg-white px-2 py-2 text-xs font-semibold outline-none">
                    {photoCategories.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.label}</option>)}
                  </select>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-pink-100 bg-white/90 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <span className="text-sm font-semibold text-neutral-600">{photos.length} nuotr.</span>
          <button className="btn-primary" disabled={photos.length === 0} onClick={() => setStage("editor")}>{cfg.continueText} →</button>
        </div>
      </div>

      <AnimatePresence>
        {previewPhoto && (
          <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPreview(null)}>
            <button className="absolute right-4 top-4 rounded-full bg-white/20 p-2 text-white" aria-label="Close"><X size={22} /></button>
            <img src={previewPhoto.url} alt={previewPhoto.name} className="max-h-full max-w-full rounded-xl object-contain" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
