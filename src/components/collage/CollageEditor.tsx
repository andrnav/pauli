import { useEffect, useState } from "react";
import { ArrowLeft, ImageIcon, Layers, LayoutTemplate, MessageSquareText, SlidersHorizontal, Sparkles } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import CollageCanvas from "./CollageCanvas";
import LayoutPanel from "./panels/LayoutPanel";
import PhotosPanel from "./panels/PhotosPanel";
import PhrasesPanel from "./panels/PhrasesPanel";
import LayersPanel from "./panels/LayersPanel";
import Inspector from "./panels/Inspector";

type Tab = "layout" | "photos" | "phrases" | "layers" | "edit";

const TABS: { id: Tab; label: string; icon: typeof Layers }[] = [
  { id: "layout", label: "Šablonai", icon: LayoutTemplate },
  { id: "photos", label: "Nuotraukos", icon: ImageIcon },
  { id: "phrases", label: "Darbo frazės", icon: MessageSquareText },
  { id: "layers", label: "Sluoksniai", icon: Layers },
  { id: "edit", label: "Redaguoti", icon: SlidersHorizontal },
];

export default function CollageEditor() {
  const { collage, setStage, select, updateItem, deleteItem, duplicateItem, syncCollage, refitPhrases } = useAppStore();
  const [tab, setTab] = useState<Tab>("layout");

  // Photos uploaded before are immediately available; first photos trigger automatic 1–2 phrases.
  useEffect(() => { syncCollage(); }, [syncCollage]);

  // Selecting something on the canvas opens the editing tab.
  useEffect(() => { if (collage.selectedId) setTab("edit"); }, [collage.selectedId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT")) return;
      const id = useAppStore.getState().collage.selectedId;
      if (!id) return;
      const it = useAppStore.getState().collage.items.find((i) => i.id === id);
      if (!it) return;
      const step = e.shiftKey ? 20 : 4;
      if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); deleteItem(id); }
      else if (e.key === "Escape") select(null);
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d") { e.preventDefault(); duplicateItem(id); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); updateItem(id, { x: it.x - step }); }
      else if (e.key === "ArrowRight") { e.preventDefault(); updateItem(id, { x: it.x + step }); }
      else if (e.key === "ArrowUp") { e.preventDefault(); updateItem(id, { y: it.y - step }); }
      else if (e.key === "ArrowDown") { e.preventDefault(); updateItem(id, { y: it.y + step }); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [deleteItem, duplicateItem, select, updateItem]);

  const photoCount = collage.items.filter((i) => i.kind === "photo").length;
  const phraseCount = collage.items.length - photoCount;

  const editText = (id: string) => {
    select(id);
    setTab("edit");
    setTimeout(() => (document.getElementById("phrase-text") as HTMLTextAreaElement | null)?.focus(), 80);
  };

  return (
    <div className="flex h-[100dvh] flex-col bg-[#f6effa]">
      <header className="flex items-center gap-3 border-b border-pink-100 bg-white px-3 py-2.5 sm:px-5">
        <button onClick={() => setStage("upload")} className="flex items-center gap-1 text-sm font-semibold text-neutral-600 hover:text-neutral-900"><ArrowLeft size={18} /> <span className="hidden sm:inline">Nuotraukos</span></button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-base font-extrabold sm:text-lg">Koliažo redaktorius</h1>
          <p className="text-[11px] text-neutral-500">{photoCount} nuotr. · {phraseCount} frazių</p>
        </div>
        <button className="btn-primary !px-4 !py-2 text-sm" disabled={photoCount === 0} onClick={() => { select(null); setStage("generating"); }}>
          <Sparkles size={16} /> Sukurti koliažą
        </button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <section className="relative min-h-0 flex-1 p-3 sm:p-5">
          {photoCount === 0 && phraseCount === 0 && (
            <p className="pointer-events-none absolute inset-x-0 top-1/2 z-10 text-center text-sm text-neutral-500">Koliažas tuščias – pridėk nuotraukų skiltyje „Nuotraukos“.</p>
          )}
          <CollageCanvas
            items={collage.items}
            templateId={collage.templateId}
            backgroundId={collage.backgroundId}
            selectedId={collage.selectedId}
            onSelect={select}
            onChange={updateItem}
            onEditText={editText}
            onFontsReady={refitPhrases}
          />
        </section>

        <aside className="flex h-[44dvh] shrink-0 flex-col border-t border-pink-100 bg-white lg:h-auto lg:w-[400px] lg:border-l lg:border-t-0">
          <nav className="scrollbar-none flex shrink-0 overflow-x-auto border-b border-neutral-100">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button key={id} onClick={() => setTab(id)} className={`flex flex-1 shrink-0 flex-col items-center gap-0.5 border-b-2 px-3 py-2 text-[11px] font-bold transition ${tab === id ? "border-pink-500 text-pink-600" : "border-transparent text-neutral-500 hover:text-neutral-800"}`}>
                <Icon size={18} /> <span className="whitespace-nowrap">{label}</span>
              </button>
            ))}
          </nav>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {tab === "layout" && <LayoutPanel />}
            {tab === "photos" && <PhotosPanel />}
            {tab === "phrases" && <PhrasesPanel />}
            {tab === "layers" && <LayersPanel />}
            {tab === "edit" && <Inspector />}
          </div>
        </aside>
      </div>
    </div>
  );
}
