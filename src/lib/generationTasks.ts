import type { CollageItem, PhotoItem, PhraseItem, UploadedPhoto } from "@/types";
import { loadImage } from "./imageCache";
import { loadCollageFonts } from "./fonts";
import { CANVAS } from "@/config/collage.config";
import { WORK_JOKES } from "@/config/work-jokes.config";
import { photoCategories } from "@/config/upload.config";

export interface TaskContext {
  items: CollageItem[];
  photos: UploadedPhoto[];
  /** Applies a correction to the collage (used by the compose step). */
  updateItem: (id: string, patch: Partial<CollageItem>) => void;
  refitPhrases: () => void;
  shared: { brightness?: number[] };
}

type Task = (ctx: TaskContext) => Promise<string>;

const photoItems = (c: TaskContext) => c.items.filter((i): i is PhotoItem => i.kind === "photo");
const phraseItems = (c: TaskContext) => c.items.filter((i): i is PhraseItem => i.kind === "phrase");

/** Average brightness of an image (real pixel analysis on a tiny canvas). */
async function brightness(url: string): Promise<number> {
  const img = await loadImage(url);
  const cv = document.createElement("canvas");
  cv.width = 24; cv.height = 24;
  const ctx = cv.getContext("2d");
  if (!ctx) return 0.5;
  ctx.drawImage(img, 0, 0, 24, 24);
  const d = ctx.getImageData(0, 0, 24, 24).data;
  let sum = 0;
  for (let i = 0; i < d.length; i += 4) sum += (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) / 255;
  return sum / (d.length / 4);
}

export const generationTasks: Record<string, Task> = {
  async analyzePhotos(ctx) {
    const items = photoItems(ctx);
    const values: number[] = [];
    for (const p of items) {
      try { values.push(await brightness(p.src)); } catch { values.push(0.5); }
    }
    ctx.shared.brightness = values;
    const avg = values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
    return `${items.length} nuotr. išanalizuota · vid. ryškumas ${Math.round(avg * 100)}%`;
  },

  async selectFrames(ctx) {
    const items = photoItems(ctx);
    const ok = await Promise.all(items.map((p) => loadImage(p.src).then(() => true).catch(() => false)));
    return `${ok.filter(Boolean).length}/${items.length} kadrų tinka koliažui`;
  },

  async composePhotos(ctx) {
    // Real correction: pull any item that drifted outside the canvas back inside.
    let fixed = 0;
    for (const it of ctx.items) {
      const nx = Math.min(CANVAS.width - 20, Math.max(20, it.x));
      const ny = Math.min(CANVAS.height - 20, Math.max(20, it.y));
      if (nx !== it.x || ny !== it.y) { ctx.updateItem(it.id, { x: nx, y: ny }); fixed++; }
    }
    return fixed ? `Pataisyta ${fixed} išsiritusių elementų` : "Visi elementai savo vietose";
  },

  async archiveMemories(ctx) {
    const cats = new Set(ctx.photos.map((p) => p.category));
    return `${ctx.photos.length} prisiminimų · ${cats.size} kategorijos archyve`;
  },

  async analyzeBmw(ctx) {
    const n = ctx.photos.filter((p) => p.category === "car").length;
    return n ? `BMW kadrų rasta: ${n}. Būklė: stilinga 😎` : "BMW nuotraukų nėra, bet alyvos lygis vis tiek reikia";
  },

  async analyzeGabriele() {
    return "Gabrielė: 100% komentatorė";
  },

  async findLaborant(ctx) {
    const team = ctx.photos.filter((p) => p.category === "team").length;
    return team ? `Kolektyvo nuotraukų: ${team}. Laborantas... galbūt kadre?` : "Laborantas nerastas. Paieška nesibaigia.";
  },

  async checkStickers(ctx) {
    const n = phraseItems(ctx).filter((p) => /lipduk/i.test(p.text)).length;
    return n ? "Lipdukų klausimas koliaže užfiksuotas" : "Lipdukai vis dar laukia spaudos";
  },

  async prepareJokes(ctx) {
    await loadCollageFonts();
    ctx.refitPhrases();
    return `${phraseItems(ctx).length} frazių paruošta · biblioteka: ${WORK_JOKES.length}`;
  },

  async finalCompose(ctx) {
    await loadCollageFonts();
    await Promise.all(photoItems(ctx).map((p) => loadImage(p.src).catch(() => null)));
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    const cats = photoCategories.length;
    return `Koliažas sukomponuotas · ${ctx.items.length} elementų (${cats} kategorijų šaltinis)`;
  },
};
