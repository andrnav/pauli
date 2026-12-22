import type { CollageBackground, CollageTemplate } from "@/types";

/** Logical canvas size (everything is stored in these units, export is scaled). */
export const CANVAS = {
  width: 1200,
  height: 1500,
  margin: 60,
  /** Reserved band at the top / bottom (headers & automatically placed phrases). */
  header: 170,
  bottom: 230,
};

export const EXPORT = { width: 2400, jpgQuality: 0.95 };

export const collageConfig = {
  maxPhotosInCollage: 16,
  maxAutoPhotos: 12,
  defaultTemplate: "main",
  defaultBackground: "cream",
  minPhotoWidth: 90,
  maxPhotoWidth: 1400,
};

export const collageTemplates: CollageTemplate[] = [
  { id: "main", label: "Metų koliažas", emoji: "✨", description: "Didelė pagrindinė nuotrauka ir mozaika", header: { text: "PAULINA · 2026", fontFamily: "Poppins" } },
  { id: "grid", label: "Klasikinis tinklelis", emoji: "▦", description: "Tvarkingas vienodų langelių tinklelis" },
  { id: "polaroid", label: "Polaroid", emoji: "📸", description: "Baltas rėmelis, šešėlis, nedidelis posvyris" },
  { id: "free", label: "Laisvas", emoji: "🎈", description: "Išbarstytos, persidengiančios nuotraukos" },
];

export const collageBackgrounds: CollageBackground[] = [
  { id: "white", label: "Balta", type: "solid", colors: ["#ffffff"] },
  { id: "cream", label: "Kreminė", type: "solid", colors: ["#fff6e5"] },
  { id: "pink", label: "Šviesiai rožinė", type: "solid", colors: ["#ffe4ef"] },
  { id: "grey", label: "Šviesiai pilka", type: "solid", colors: ["#f0f0f4"] },
  { id: "lilac", label: "Švelniai violetinė", type: "solid", colors: ["#eee6ff"] },
  { id: "g-sunset", label: "Saulėlydis", type: "gradient", colors: ["#ffd3e6", "#ffe0c7", "#fff3d6"] },
  { id: "g-lilac", label: "Alyvinis", type: "gradient", colors: ["#e6dbff", "#ffd9ec"] },
  { id: "g-ig", label: "Insta", type: "gradient", colors: ["#f3dcff", "#ffd6e8", "#ffe6c9"] },
  { id: "p-dots", label: "Taškeliai", type: "pattern", pattern: "dots", colors: ["#fff1f6", "#ffb7d3"] },
  { id: "p-grid", label: "Languotas", type: "pattern", pattern: "grid", colors: ["#fff9ec", "#f0dcc0"] },
  { id: "p-stripes", label: "Juostelės", type: "pattern", pattern: "stripes", colors: ["#f6f0ff", "#e5d8ff"] },
  { id: "p-confetti", label: "Konfeti", type: "pattern", pattern: "confetti", colors: ["#fffaf2", "#ff8fbf", "#ffc46b", "#b58cff", "#7fd6ff"] },
  { id: "p-hearts", label: "Širdelės", type: "pattern", pattern: "hearts", colors: ["#ffeaf3", "#ffb9d6"] },
];

export interface FontDef {
  family: string;
  label: string;
  /** Konva fontStyle matching the loaded weight. */
  konvaStyle: string;
  load: string;
}

export const FONT_FAMILIES: FontDef[] = [
  { family: "Poppins", label: "Poppins", konvaStyle: "bold", load: "700" },
  { family: "Fredoka", label: "Fredoka", konvaStyle: "bold", load: "700" },
  { family: "Caveat", label: "Caveat", konvaStyle: "bold", load: "700" },
  { family: "Bangers", label: "Bangers", konvaStyle: "normal", load: "400" },
  { family: "Permanent Marker", label: "Marker", konvaStyle: "normal", load: "400" },
];

export const CROP_PRESETS: { id: string; label: string; ratio: number | null }[] = [
  { id: "original", label: "Original", ratio: null },
  { id: "1-1", label: "1:1", ratio: 1 },
  { id: "4-5", label: "4:5", ratio: 4 / 5 },
  { id: "3-4", label: "3:4", ratio: 3 / 4 },
  { id: "3-2", label: "3:2", ratio: 3 / 2 },
  { id: "16-9", label: "16:9", ratio: 16 / 9 },
];
