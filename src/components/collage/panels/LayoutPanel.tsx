import { Shuffle } from "lucide-react";
import { collageBackgrounds, collageTemplates } from "@/config/collage.config";
import type { CollageBackground } from "@/types";
import { useAppStore } from "@/store/useAppStore";

function bgCss(b: CollageBackground): React.CSSProperties {
  if (b.type === "solid") return { background: b.colors[0] };
  if (b.type === "gradient") return { background: `linear-gradient(135deg, ${b.colors.join(",")})` };
  const [base, a, c] = b.colors;
  switch (b.pattern) {
    case "dots": return { backgroundColor: base, backgroundImage: `radial-gradient(${a} 2.5px, transparent 3px)`, backgroundSize: "12px 12px" };
    case "grid": return { backgroundColor: base, backgroundImage: `linear-gradient(${a} 1px, transparent 1px), linear-gradient(90deg, ${a} 1px, transparent 1px)`, backgroundSize: "12px 12px" };
    case "stripes": return { backgroundColor: base, backgroundImage: `repeating-linear-gradient(45deg, ${a} 0 6px, transparent 6px 16px)` };
    case "confetti": return { backgroundColor: base, backgroundImage: `radial-gradient(${a} 2px, transparent 2.5px), radial-gradient(${c} 2px, transparent 2.5px)`, backgroundSize: "14px 14px, 11px 11px", backgroundPosition: "0 0, 5px 6px" };
    default: return { backgroundColor: base, backgroundImage: `radial-gradient(${a} 3px, transparent 3.5px)`, backgroundSize: "14px 14px" };
  }
}

export default function LayoutPanel() {
  const { collage, setTemplate, setBackground, autoArrange } = useAppStore();
  return (
    <div className="space-y-5 p-4">
      <section>
        <h3 className="field-label mb-2">Šablonai</h3>
        <div className="grid grid-cols-2 gap-2">
          {collageTemplates.map((t) => (
            <button key={t.id} onClick={() => setTemplate(t.id)} className={`rounded-2xl border-2 p-3 text-left transition ${collage.templateId === t.id ? "border-pink-500 bg-pink-50" : "border-neutral-200 bg-white hover:border-pink-300"}`}>
              <div className="text-2xl">{t.emoji}</div>
              <div className="mt-1 text-sm font-bold">{t.label}</div>
              <div className="text-[11px] leading-snug text-neutral-500">{t.description}</div>
            </button>
          ))}
        </div>
        <button onClick={autoArrange} className="btn-ghost mt-3 w-full"><Shuffle size={16} /> Automatinis išdėstymas</button>
        <p className="mt-1.5 text-[11px] text-neutral-400">Šablono keitimas perdėsto nuotraukas. Darbo frazės išlieka vietoje.</p>
      </section>
      <section>
        <h3 className="field-label mb-2">Fonas</h3>
        <div className="grid grid-cols-4 gap-2">
          {collageBackgrounds.map((b) => (
            <button key={b.id} onClick={() => setBackground(b.id)} title={b.label} className="group text-center">
              <span className={`block aspect-square rounded-xl border-2 transition ${collage.backgroundId === b.id ? "border-pink-500 ring-2 ring-pink-200" : "border-neutral-200 group-hover:border-pink-300"}`} style={bgCss(b)} />
              <span className="mt-1 block truncate text-[10px] font-semibold text-neutral-500">{b.label}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
