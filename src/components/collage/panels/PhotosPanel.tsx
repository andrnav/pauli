import { useRef, useState } from "react";
import { ImagePlus, Plus, Trash2 } from "lucide-react";
import { photoCategories } from "@/config/upload.config";
import { collageConfig } from "@/config/collage.config";
import { useAppStore } from "@/store/useAppStore";

export default function PhotosPanel() {
  const { photos, collage, addFiles, syncCollage, addPhotoToCollage, removePhoto } = useAppStore();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const photoItems = collage.items.filter((i) => i.kind === "photo");
  const full = photoItems.length >= collageConfig.maxPhotosInCollage;

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    await addFiles(Array.from(files));
    setBusy(false);
    syncCollage(); // new uploads are immediately available (and placed) in the collage
  };

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-bold">Įkelta: {photos.length} · Koliaže: {photoItems.length}</div>
          <div className="text-[11px] text-neutral-500">Paspausk nuotrauką, kad pridėtum dar kartą. Maks. {collageConfig.maxPhotosInCollage} koliaže.</div>
        </div>
        <button onClick={() => input.current?.click()} className="btn-ghost !px-3 !py-2 text-xs" disabled={busy}><ImagePlus size={16} /> {busy ? "…" : "Įkelti"}</button>
        <input ref={input} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { void upload(e.target.files); e.target.value = ""; }} />
      </div>
      {photos.length === 0 && <p className="py-8 text-center text-sm text-neutral-400">Nėra įkeltų nuotraukų.</p>}
      <div className="grid grid-cols-3 gap-2">
        {photos.map((p) => {
          const n = photoItems.filter((i) => i.kind === "photo" && i.photoId === p.id).length;
          const cat = photoCategories.find((c) => c.id === p.category);
          return (
            <div key={p.id} className="group relative aspect-square overflow-hidden rounded-xl bg-neutral-100">
              <button disabled={full} onClick={() => addPhotoToCollage(p.id)} className="h-full w-full disabled:opacity-60" aria-label="Pridėti į koliažą">
                <img src={p.url} alt={p.name} className="h-full w-full object-cover" />
                <span className="absolute inset-0 flex items-center justify-center bg-black/30 text-white opacity-0 transition group-hover:opacity-100"><Plus size={26} /></span>
              </button>
              <span className="pointer-events-none absolute left-1 top-1 rounded-full bg-white/90 px-1.5 text-[11px]">{cat?.emoji}</span>
              {n > 0 && <span className="pointer-events-none absolute bottom-1 left-1 rounded-full bg-pink-500 px-1.5 text-[10px] font-bold text-white">✓ {n}</span>}
              <button onClick={() => removePhoto(p.id)} aria-label="Pašalinti nuotrauką" className="absolute right-1 top-1 rounded-full bg-black/55 p-1 text-white opacity-0 transition hover:bg-red-500 group-hover:opacity-100 max-sm:opacity-100"><Trash2 size={12} /></button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
