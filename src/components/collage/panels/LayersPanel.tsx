import { ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { PHRASE_STYLES } from "@/config/work-jokes.config";
import { useAppStore } from "@/store/useAppStore";
import { IconBtn } from "../controls";

export default function LayersPanel() {
  const { collage, select, layer, deleteItem } = useAppStore();
  const list = [...collage.items].sort((a, b) => b.zIndex - a.zIndex);
  return (
    <div className="space-y-2 p-4">
      <div className="text-sm font-bold">Sluoksniai ({list.length})</div>
      <div className="text-[11px] text-neutral-500">Viršuje – priekiniai sluoksniai.</div>
      {list.length === 0 && <p className="py-8 text-center text-sm text-neutral-400">Koliažas tuščias.</p>}
      {list.map((it, idx) => (
        <div key={it.id} onClick={() => select(it.id)} className={`flex cursor-pointer items-center gap-2 rounded-xl border p-2 transition ${collage.selectedId === it.id ? "border-pink-500 bg-pink-50" : "border-neutral-200 bg-white hover:border-pink-300"}`}>
          {it.kind === "photo" ? (
            <img src={it.src} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" />
          ) : (
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-lg">{PHRASE_STYLES[it.style]?.emoji ?? "💬"}</span>
          )}
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-bold">{it.kind === "photo" ? "Nuotrauka" : it.text}</div>
            <div className="text-[10px] text-neutral-400">{it.kind === "photo" ? (it.frame === "polaroid" ? "Polaroid" : "Foto") : "Frazė"} · #{list.length - idx}</div>
          </div>
          <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
            <IconBtn label="Aukštyn" onClick={() => layer(it.id, "up")} disabled={idx === 0}><ChevronUp size={15} /></IconBtn>
            <IconBtn label="Žemyn" onClick={() => layer(it.id, "down")} disabled={idx === list.length - 1}><ChevronDown size={15} /></IconBtn>
            <IconBtn label="Ištrinti" danger onClick={() => deleteItem(it.id)}><Trash2 size={15} /></IconBtn>
          </div>
        </div>
      ))}
    </div>
  );
}
