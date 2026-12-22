import type { PhraseStyleDef, WorkJoke } from "@/types";

/**
 * WORK PHRASE LIBRARY.
 * - Add a new phrase: add an entry to RAW_WORK_JOKES.
 * - Add a new visual style: add an entry to PHRASE_STYLES.
 * Identical texts with the same style are loaded only once.
 */

export const PHRASE_STYLES: Record<string, PhraseStyleDef> = {
  "sticker-pink": {
    id: "sticker-pink", label: "Rožinis lipdukas", emoji: "🌸", shape: "rect",
    fontFamily: "Fredoka", fontSize: 46, textColor: "#ffffff", backgroundColor: "#ff5fa2",
    strokeColor: "#ffffff", strokeWidth: 9,
    shadow: { color: "#7a1d4e", blur: 14, offsetX: 0, offsetY: 8, opacity: 0.35 },
    defaultWidth: 500, defaultRotation: -4, align: "center",
  },
  "chat-blue": {
    id: "chat-blue", label: "Mėlynas pokalbis", emoji: "💬", shape: "bubble",
    fontFamily: "Poppins", fontSize: 38, textColor: "#ffffff", backgroundColor: "#2f8cff",
    shadow: { color: "#1b4f99", blur: 12, offsetX: 0, offsetY: 6, opacity: 0.3 },
    defaultWidth: 520, defaultRotation: 2, align: "left",
  },
  "comic-yellow": {
    id: "comic-yellow", label: "Komiksas", emoji: "💥", shape: "rect",
    fontFamily: "Bangers", fontSize: 52, textColor: "#16121f", backgroundColor: "#ffe14d",
    strokeColor: "#16121f", strokeWidth: 6,
    shadow: { color: "#16121f", blur: 0, offsetX: 9, offsetY: 9, opacity: 1 },
    defaultWidth: 500, defaultRotation: 3, align: "center",
  },
  "stamp-purple": {
    id: "stamp-purple", label: "Antspaudas", emoji: "🟣", shape: "stamp",
    fontFamily: "Permanent Marker", fontSize: 40, textColor: "#7c3aed", backgroundColor: "#f6f0ff",
    defaultWidth: 520, defaultRotation: -6, align: "center",
  },
  "ticket-orange": {
    id: "ticket-orange", label: "Bilietas", emoji: "🎟️", shape: "ticket",
    fontFamily: "Poppins", fontSize: 36, textColor: "#7a3b00", backgroundColor: "#ffc978",
    shadow: { color: "#7a3b00", blur: 10, offsetX: 0, offsetY: 6, opacity: 0.25 },
    defaultWidth: 540, defaultRotation: -3, align: "center",
  },
  "bubble-green": {
    id: "bubble-green", label: "Žalias burbulas", emoji: "🟢", shape: "bubble",
    fontFamily: "Poppins", fontSize: 38, textColor: "#ffffff", backgroundColor: "#2fc65d",
    shadow: { color: "#12622b", blur: 12, offsetX: 0, offsetY: 6, opacity: 0.3 },
    defaultWidth: 500, defaultRotation: -2, align: "left",
  },
  "outline-white": {
    id: "outline-white", label: "Kontūras", emoji: "✨", shape: "none",
    fontFamily: "Poppins", fontSize: 54, textColor: "#ffffff", backgroundColor: "#ff2e93",
    shadow: { color: "#000000", blur: 10, offsetX: 0, offsetY: 6, opacity: 0.25 },
    defaultWidth: 560, defaultRotation: -3, align: "center",
  },
  "polaroid-note": {
    id: "polaroid-note", label: "Polaroid užrašas", emoji: "📸", shape: "polaroid",
    fontFamily: "Caveat", fontSize: 56, textColor: "#3a2a4d", backgroundColor: "#ff9ecb",
    defaultWidth: 460, defaultRotation: 4, align: "center",
  },
  "text-card": {
    id: "text-card", label: "Tekstinė kortelė", emoji: "🗒️", shape: "card",
    fontFamily: "Poppins", fontSize: 34, textColor: "#6d28d9", backgroundColor: "#fffaf0",
    shadow: { color: "#3b1d6e", blur: 16, offsetX: 0, offsetY: 8, opacity: 0.2 },
    defaultWidth: 520, defaultRotation: 2, align: "left",
  },
};

export const PHRASE_STYLE_LIST = Object.values(PHRASE_STYLES);

/** Raw list – 15 starting phrases. */
export const RAW_WORK_JOKES: WorkJoke[] = [
  { id: "wj-01", text: "Vel teplas bega", style: "text-card" },
  { id: "wj-02", text: "Šuniukaiii", style: "polaroid-note" },
  { id: "wj-03", text: "Sausra", style: "stamp-purple" },
  { id: "wj-04", text: "UPS", style: "comic-yellow" },
  { id: "wj-05", text: "Mums vanduo baigesi.", style: "chat-blue" },
  { id: "wj-06", text: "Laborantas kur??", style: "bubble-green" },
  { id: "wj-07", text: "Kada lipdukus atspausi?", style: "sticker-pink" },
  { id: "wj-08", text: "Sprindis – galimai matavimo vienetas.", style: "ticket-orange" },
  { id: "wj-09", text: "Po nauju mesiu vapinti", style: "outline-white" },
  { id: "wj-10", text: "Davai tik po vestuvių", style: "sticker-pink", autoPick: true },
  { id: "wj-11", text: "Laborantas kur??", style: "comic-yellow", autoPick: true },
  { id: "wj-12", text: "Kada lipdukus atspausi?", style: "chat-blue", autoPick: true },
  { id: "wj-13", text: "Sprindis", style: "stamp-purple", autoPick: true },
  { id: "wj-14", text: "Kur pliusiukai ant užsakymo", style: "ticket-orange", autoPick: true },
  { id: "wj-15", text: "Suskaiciavai?", style: "outline-white", autoPick: true },
];

const norm = (t: string) => t.trim().toLowerCase().replace(/\s+/g, " ");

/** Removes identical text + identical style duplicates. */
export function dedupeJokes(list: WorkJoke[]): WorkJoke[] {
  const seen = new Set<string>();
  return list.filter((j) => {
    const key = `${norm(j.text)}|${j.style}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export const WORK_JOKES: WorkJoke[] = dedupeJokes(RAW_WORK_JOKES);

/** Automatic placement rules (only once, when the first photos are added). */
export const AUTO_PLACE = {
  enabled: true,
  maxCount: 2,
  /** Styles used for the automatically placed phrases (pink sticker + yellow comic). */
  styles: ["sticker-pink", "comic-yellow"],
  width: 470,
};

export const TEXT_COLORS = ["#ffffff", "#16121f", "#ff2e93", "#7c3aed", "#2f8cff", "#2fc65d", "#ff8a00", "#7a3b00"];
export const BG_COLORS = ["#ff5fa2", "#ffe14d", "#2f8cff", "#2fc65d", "#a855f7", "#ffc978", "#fffaf0", "#16121f"];
