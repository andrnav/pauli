import { FONT_FAMILIES } from "@/config/collage.config";

let fontsPromise: Promise<void> | null = null;

/** Loads all collage fonts (Google Fonts are linked in index.html). Never rejects. */
export function loadCollageFonts(): Promise<void> {
  if (fontsPromise) return fontsPromise;
  fontsPromise = (async () => {
    try {
      if (!document.fonts) return;
      await Promise.race([
        Promise.all(FONT_FAMILIES.map((f) => document.fonts.load(`${f.load} 40px "${f.family}"`, "Ąčęėįšųūž Aa 😀"))),
        new Promise((r) => setTimeout(r, 4000)),
      ]);
      await document.fonts.ready;
    } catch {
      /* ignore – fall back to system fonts */
    }
  })();
  return fontsPromise;
}

export const fontStyleFor = (family: string) =>
  FONT_FAMILIES.find((f) => f.family === family)?.konvaStyle ?? "normal";
