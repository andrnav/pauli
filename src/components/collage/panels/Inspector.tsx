import { AlignCenter, AlignLeft, AlignRight, ChevronDown, ChevronUp, ChevronsDown, ChevronsUp, Copy, Lock, Minus, Plus, RotateCcw, RotateCw, Trash2 } from "lucide-react";
import { CROP_PRESETS, FONT_FAMILIES, collageConfig } from "@/config/collage.config";
import { BG_COLORS, PHRASE_STYLE_LIST, TEXT_COLORS } from "@/config/work-jokes.config";
import type { PhotoItem, PhraseItem, PhraseShape } from "@/types";
import { photoArea } from "@/lib/collage";
import { useAppStore } from "@/store/useAppStore";
import { ColorField, Field, IconBtn, RangeField } from "../controls";

const SHAPES: { id: PhraseShape; label: string }[] = [
  { id: "rect", label: "Stačiakampis" },
  { id: "pill", label: "Tabletė" },
  { id: "bubble", label: "Burbulas" },
  { id: "ticket", label: "Bilietas" },
  { id: "stamp", label: "Antspaudas" },
  { id: "burst", label: "Sprogimas" },
  { id: "polaroid", label: "Polaroid" },
  { id: "card", label: "Kortelė" },
  { id: "none", label: "Kontūras" },
];

function Actions({ id }: { id: string }) {
  const { layer, duplicateItem, deleteItem } = useAppStore();
  return (
    <div className="space-y-2 border-t border-neutral-100 pt-4">
      <Field label="Sluoksnis">
        <div className="flex gap-1.5">
          <IconBtn label="Į priekį" onClick={() => layer(id, "front")}><ChevronsUp size={16} /></IconBtn>
          <IconBtn label="Aukštyn" onClick={() => layer(id, "up")}><ChevronUp size={16} /></IconBtn>
          <IconBtn label="Žemyn" onClick={() => layer(id, "down")}><ChevronDown size={16} /></IconBtn>
          <IconBtn label="Į galą" onClick={() => layer(id, "back")}><ChevronsDown size={16} /></IconBtn>
          <span className="flex-1" />
          <IconBtn label="Dubliuoti" onClick={() => duplicateItem(id)}><Copy size={15} /> Dubl.</IconBtn>
          <IconBtn label="Ištrinti" danger onClick={() => deleteItem(id)}><Trash2 size={15} /></IconBtn>
        </div>
      </Field>
    </div>
  );
}

function RotationField({ id, value }: { id: string; value: number }) {
  const updateItem = useAppStore((s) => s.updateItem);
  const norm = (r: number) => ((((r + 180) % 360) + 360) % 360) - 180;
  return (
    <Field label="Pasukimas" hint={`${Math.round(value)}°`}>
      <div className="flex items-center gap-2">
        <IconBtn label="-15°" onClick={() => updateItem(id, { rotation: norm(value - 15) })}><RotateCcw size={15} /></IconBtn>
        <input type="range" min={-180} max={180} value={Math.round(norm(value))} onChange={(e) => updateItem(id, { rotation: Number(e.target.value) })} />
        <IconBtn label="+15°" onClick={() => updateItem(id, { rotation: norm(value + 15) })}><RotateCw size={15} /></IconBtn>
      </div>
    </Field>
  );
}

function PhotoInspector({ item }: { item: PhotoItem }) {
  const { resizePhoto, updateItem, setPhotoRatio, setPhotoFrame } = useAppStore();
  const a = photoArea(item.width, item.height, item.frame);
  const ratio = a.w / a.h;
  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold">Nuotrauka</h3>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700"><Lock size={11} /> Proporcijos užrakintos</span>
      </div>
      <RangeField label="Dydis (plotis)" value={Math.round(item.width)} min={collageConfig.minPhotoWidth} max={collageConfig.maxPhotoWidth} step={2} onChange={(v) => resizePhoto(item.id, v)} display={`${Math.round(item.width)} × ${Math.round(item.height)} px`} />
      <RotationField id={item.id} value={item.rotation} />
      <Field label="Apkirpimas (kadro formatas)">
        <div className="flex flex-wrap gap-1.5">
          {CROP_PRESETS.map((c) => {
            const r = c.ratio ?? item.naturalWidth / item.naturalHeight;
            return <button key={c.id} className="chip" data-active={Math.abs(ratio - r) < 0.02} onClick={() => setPhotoRatio(item.id, c.ratio)}>{c.label}</button>;
          })}
        </div>
      </Field>
      <RangeField label="Priartinimas" value={item.cropZoom} min={1} max={3} step={0.05} onChange={(v) => updateItem(item.id, { cropZoom: v })} display={`${item.cropZoom.toFixed(2)}×`} />
      <div className="grid grid-cols-2 gap-3">
        <RangeField label="Kadras ←→" value={item.cropX} min={0} max={1} step={0.01} onChange={(v) => updateItem(item.id, { cropX: v })} display={`${Math.round(item.cropX * 100)}%`} />
        <RangeField label="Kadras ↑↓" value={item.cropY} min={0} max={1} step={0.01} onChange={(v) => updateItem(item.id, { cropY: v })} display={`${Math.round(item.cropY * 100)}%`} />
      </div>
      <Field label="Rėmelis">
        <div className="flex gap-1.5">
          <button className="chip" data-active={item.frame === "none"} onClick={() => setPhotoFrame(item.id, "none")}>Be rėmelio</button>
          <button className="chip" data-active={item.frame === "polaroid"} onClick={() => setPhotoFrame(item.id, "polaroid")}>📸 Polaroid</button>
        </div>
      </Field>
      {item.frame === "polaroid" && (
        <Field label="Užrašas po nuotrauka">
          <input value={item.caption} maxLength={40} onChange={(e) => updateItem(item.id, { caption: e.target.value })} placeholder="Pvz. Vasara 2026 ☀️" className="w-full rounded-xl border border-neutral-200 p-2.5 text-sm outline-none focus:border-pink-400" />
        </Field>
      )}
      <Actions id={item.id} />
    </div>
  );
}

function PhraseInspector({ item }: { item: PhraseItem }) {
  const { updateItem, applyPhraseStyle, setPhraseShape } = useAppStore();
  const bgLabel = item.shape === "none" ? "Kontūro spalva" : item.shape === "polaroid" ? "Juostelės spalva" : "Fono spalva";
  return (
    <div className="space-y-4 p-4">
      <h3 className="text-sm font-bold">Darbo frazė</h3>
      <Field label="Tekstas">
        <textarea id="phrase-text" value={item.text} rows={3} maxLength={160} onChange={(e) => updateItem(item.id, { text: e.target.value })} className="w-full resize-none rounded-xl border border-neutral-200 p-2.5 text-sm outline-none focus:border-pink-400" />
      </Field>
      <Field label="Stilius">
        <div className="flex flex-wrap gap-1.5">
          {PHRASE_STYLE_LIST.map((s) => <button key={s.id} className="chip" data-active={item.style === s.id} onClick={() => applyPhraseStyle(item.id, s.id)}>{s.emoji} {s.label}</button>)}
        </div>
      </Field>
      <Field label="Forma">
        <div className="flex flex-wrap gap-1.5">
          {SHAPES.map((s) => <button key={s.id} className="chip" data-active={item.shape === s.id} onClick={() => setPhraseShape(item.id, s.id)}>{s.label}</button>)}
        </div>
      </Field>
      <ColorField label="Teksto spalva" value={item.textColor} onChange={(v) => updateItem(item.id, { textColor: v })} presets={TEXT_COLORS} />
      <ColorField label={bgLabel} value={item.backgroundColor} onChange={(v) => updateItem(item.id, { backgroundColor: v })} presets={BG_COLORS} />
      <Field label="Šriftas">
        <div className="flex flex-wrap gap-1.5">
          {FONT_FAMILIES.map((f) => <button key={f.family} className="chip" style={{ fontFamily: f.family }} data-active={item.fontFamily === f.family} onClick={() => updateItem(item.id, { fontFamily: f.family })}>{f.label}</button>)}
        </div>
      </Field>
      <RangeField label="Teksto dydis" value={item.fontSize} min={18} max={120} onChange={(v) => updateItem(item.id, { fontSize: v })} display={`${item.fontSize}px`} />
      <Field label="Lygiavimas">
        <div className="flex gap-1.5">
          {([["left", AlignLeft], ["center", AlignCenter], ["right", AlignRight]] as const).map(([a, Icon]) => (
            <button key={a} onClick={() => updateItem(item.id, { align: a })} aria-label={a} className={`flex h-9 w-12 items-center justify-center rounded-lg border ${item.align === a ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-200"}`}><Icon size={16} /></button>
          ))}
        </div>
      </Field>
      <Field label="Frazės dydis" hint={`${Math.round(item.scale * 100)}%`}>
        <div className="flex items-center gap-2">
          <IconBtn label="Sumažinti" onClick={() => updateItem(item.id, { scale: Math.max(0.3, +(item.scale - 0.1).toFixed(2)) })}><Minus size={15} /></IconBtn>
          <input type="range" min={0.3} max={3} step={0.05} value={item.scale} onChange={(e) => updateItem(item.id, { scale: Number(e.target.value) })} />
          <IconBtn label="Padidinti" onClick={() => updateItem(item.id, { scale: Math.min(3, +(item.scale + 0.1).toFixed(2)) })}><Plus size={15} /></IconBtn>
        </div>
      </Field>
      <RotationField id={item.id} value={item.rotation} />
      <Actions id={item.id} />
    </div>
  );
}

export default function Inspector() {
  const { collage } = useAppStore();
  const item = collage.items.find((i) => i.id === collage.selectedId);
  if (!item) return <p className="p-8 text-center text-sm text-neutral-400">Pasirink nuotrauką ar frazę koliaže, kad ją redaguotum.</p>;
  return item.kind === "photo" ? <PhotoInspector item={item} /> : <PhraseInspector item={item} />;
}
