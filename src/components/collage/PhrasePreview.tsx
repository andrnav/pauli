import type { CSSProperties } from "react";
import { PHRASE_STYLES } from "@/config/work-jokes.config";
import type { PhraseShape } from "@/types";

interface Props {
  text: string;
  style: string;
  textColor?: string;
  backgroundColor?: string;
  shape?: PhraseShape;
  size?: number;
}

/** HTML approximation of the canvas phrase look – used in the library and in the "new phrase" form. */
export default function PhrasePreview({ text, style, textColor, backgroundColor, shape, size = 15 }: Props) {
  const st = PHRASE_STYLES[style] ?? Object.values(PHRASE_STYLES)[0];
  const color = textColor ?? st.textColor;
  const bg = backgroundColor ?? st.backgroundColor;
  const sh = shape ?? st.shape;
  const k = size / st.fontSize;
  const base: CSSProperties = {
    fontFamily: `"${st.fontFamily}", sans-serif`,
    fontWeight: st.fontFamily === "Bangers" || st.fontFamily === "Permanent Marker" ? 400 : 700,
    fontSize: size * (st.fontFamily === "Caveat" ? 1.25 : 1),
    color, background: bg, textAlign: st.align, lineHeight: 1.15, padding: `${size * 0.6}px ${size * 0.8}px`,
    position: "relative", display: "inline-block", maxWidth: "100%", wordBreak: "break-word",
  };
  const shadow = st.shadow ? `${st.shadow.offsetX * k * 0.6}px ${st.shadow.offsetY * k * 0.6}px ${st.shadow.blur * k * 0.6}px ${st.shadow.color}${Math.round(st.shadow.opacity * 255).toString(16).padStart(2, "0")}` : undefined;
  const stroke = st.strokeColor ? `${Math.max(2, (st.strokeWidth ?? 4) * k * 0.6)}px solid ${st.strokeColor}` : undefined;

  let extra: CSSProperties = {};
  let deco: React.ReactNode = null;
  switch (sh) {
    case "rect": extra = { borderRadius: st.id === "comic-yellow" ? 6 : 14, border: stroke, boxShadow: shadow }; break;
    case "pill": extra = { borderRadius: 999, border: stroke, boxShadow: shadow, padding: `${size * 0.5}px ${size * 1.1}px` }; break;
    case "bubble":
      extra = { borderRadius: 16, boxShadow: shadow, marginBottom: 8 };
      deco = <span style={{ position: "absolute", left: "8%", bottom: -8, width: 0, height: 0, borderLeft: "8px solid transparent", borderRight: "8px solid transparent", borderTop: `10px solid ${bg}` }} />;
      break;
    case "ticket": extra = { borderRadius: 6, boxShadow: shadow, outline: `2px dashed ${color}55`, outlineOffset: -6, padding: `${size * 0.7}px ${size * 1.4}px` }; break;
    case "stamp": extra = { borderRadius: 8, border: `3px solid ${color}`, outline: `1px solid ${color}`, outlineOffset: -7 }; break;
    case "burst": extra = { clipPath: "polygon(50% 0%,61% 8%,75% 3%,80% 17%,95% 20%,92% 35%,100% 50%,92% 65%,95% 80%,80% 83%,75% 97%,61% 92%,50% 100%,39% 92%,25% 97%,20% 83%,5% 80%,8% 65%,0% 50%,8% 35%,5% 20%,20% 17%,25% 3%,39% 8%)", padding: `${size * 1.3}px ${size * 1.6}px` }; break;
    case "polaroid":
      extra = { background: "#fff", color, boxShadow: "0 6px 16px rgba(43,23,71,.25)", borderRadius: 3, padding: `${size * 0.8}px ${size}px` };
      deco = <span style={{ position: "absolute", left: "50%", top: -8, width: 46, height: 14, marginLeft: -23, background: bg, opacity: 0.8, transform: "rotate(-3deg)" }} />;
      break;
    case "card": extra = { borderRadius: 10, boxShadow: shadow, borderLeft: `5px solid ${color}`, paddingLeft: size * 1.1 }; break;
    case "none": extra = { background: "transparent", WebkitTextStroke: `${size * 0.28}px ${bg}`, paintOrder: "stroke fill" } as CSSProperties; break;
  }
  return (
    <span style={{ ...base, ...extra }}>
      {deco}
      {text || "…"}
    </span>
  );
}
