import { useState } from "react";
import { Plus, X } from "lucide-react";
import { BG_COLORS, PHRASE_STYLES, PHRASE_STYLE_LIST, TEXT_COLORS } from "@/config/work-jokes.config";
import { useAppStore } from "@/store/useAppStore";
import PhrasePreview from "../PhrasePreview";
import { ColorField, Field } from "../controls";

export default function PhrasesPanel() {
  const { library, collage, addPhrase, addToLibrary } = useAppStore();
  const [creating, setCreating] = useState(false);
  const [text, setText] = useState("");
  const [style, setStyle] = useState(PHRASE_STYLE_LIST[0].id);
  const [textColor, setTextColor] = useState(PHRASE_STYLE_LIST[0].textColor);
  const [bgColor, setBgColor] = useState(PHRASE_STYLE_LIST[0].backgroundColor);
  const [save, setSave] = useState(true);

  const pickStyle = (id: string) => {
    setStyle(id);
    setTextColor(PHRASE_STYLES[id].textColor);
    setBgColor(PHRASE_STYLES[id].backgroundColor);
  };

  const insertCustom = () => {
    if (!text.trim()) return;
    addPhrase({ text: text.trim(), style, textColor, backgroundColor: bgColor });
    if (save) addToLibrary({ text: text.trim(), style, textColor, backgroundColor: bgColor });
    setText("");
    setCreating(false);
  };

  const count = (t: string) => collage.items.filter((i) => i.kind === "phrase" && i.text === t).length;

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="text-sm font-bold">Darbo frazės ({library.length})</div>
          <div className="text-[11px] text-neutral-500">Paspausk frazę – ji atsiras koliaže. Gali dėti kelis kartus.</div>
        </div>
        <button className="btn-primary !px-3 !py-2 text-xs" onClick={() => setCreating((v) => !v)}>{creating ? <X size={15} /> : <Plus size={15} />} {creating ? "Uždaryti" : "Nauja frazė"}</button>
      </div>

      {creating && (
        <div className="space-y-3 rounded-2xl border-2 border-pink-200 bg-pink-50/50 p-3">
          <Field label="Tekstas">
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={140} placeholder="Įrašyk savo frazę…" className="w-full resize-none rounded-xl border border-neutral-200 bg-white p-2.5 text-sm outline-none focus:border-pink-400" />
          </Field>
          <Field label="Stilius">
            <div className="flex flex-wrap gap-1.5">
              {PHRASE_STYLE_LIST.map((s) => <button key={s.id} className="chip" data-active={style === s.id} onClick={() => pickStyle(s.id)}>{s.emoji} {s.label}</button>)}
            </div>
          </Field>
          <ColorField label="Teksto spalva" value={textColor} onChange={setTextColor} presets={TEXT_COLORS} />
          <ColorField label="Fono spalva" value={bgColor} onChange={setBgColor} presets={BG_COLORS} />
          <div className="flex min-h-20 items-center justify-center rounded-xl bg-white p-3"><PhrasePreview text={text || "Peržiūra"} style={style} textColor={textColor} backgroundColor={bgColor} size={16} /></div>
          <label className="flex items-center gap-2 text-xs font-medium text-neutral-600"><input type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} className="accent-pink-500" /> Išsaugoti bibliotekoje (iki perkrovimo)</label>
          <button className="btn-primary w-full" disabled={!text.trim()} onClick={insertCustom}>Įdėti į koliažą</button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-2.5">
        {library.map((j) => {
          const n = count(j.text);
          return (
            <button
              key={j.id}
              onClick={() => addPhrase({ text: j.text, style: j.style, textColor: j.textColor, backgroundColor: j.backgroundColor })}
              className="group relative flex items-center justify-center rounded-2xl border border-neutral-200 bg-white p-4 text-center transition hover:border-pink-400 hover:shadow-md active:scale-[0.99]"
              aria-label={`Įdėti frazę: ${j.text}`}
            >
              <PhrasePreview text={j.text} style={j.style} textColor={j.textColor} backgroundColor={j.backgroundColor} size={14} />
              {n > 0 && <span className="absolute right-2 top-2 rounded-full bg-pink-500 px-1.5 text-[10px] font-bold text-white">×{n}</span>}
              <span className="absolute bottom-1.5 right-2 text-[10px] font-bold text-pink-500 opacity-0 transition group-hover:opacity-100">+ Įdėti</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
