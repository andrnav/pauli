import { AUTO_PLACE, PHRASE_STYLES, PHRASE_STYLE_LIST } from "@/config/work-jokes.config";
import { CANVAS } from "@/config/collage.config";
import type { CollageItem, PhotoItem, PhraseItem, PhraseShape, UploadedPhoto, WorkJoke } from "@/types";
import { clamp, mulberry32, pick, rand, shuffle, uid } from "./utils";
import { fitPhrase } from "./textMeasure";

/* ---------------- photo geometry ---------------- */

export interface Area { x: number; y: number; w: number; h: number }

const POL_PAD = 0.06;
const POL_BOTTOM = 0.2;

export function photoArea(width: number, height: number, frame: "none" | "polaroid"): Area {
  if (frame === "polaroid") {
    const pad = width * POL_PAD;
    const bottom = width * POL_BOTTOM;
    return { x: pad, y: pad, w: width - pad * 2, h: Math.max(10, height - pad - bottom) };
  }
  return { x: 0, y: 0, w: width, h: height };
}

/** Item height for a wanted photo-area aspect ratio (w/h). */
export function heightForAreaRatio(width: number, ratio: number, frame: "none" | "polaroid"): number {
  if (frame === "polaroid") {
    const aw = width * (1 - POL_PAD * 2);
    return aw / ratio + width * (POL_PAD + POL_BOTTOM);
  }
  return width / ratio;
}

/** Source crop rectangle (cover + zoom + pan). Never distorts the image. */
export function cropRect(item: PhotoItem) {
  const a = photoArea(item.width, item.height, item.frame);
  const iw = item.naturalWidth;
  const ih = item.naturalHeight;
  const cover = Math.max(a.w / iw, a.h / ih) * Math.max(1, item.cropZoom);
  const sw = a.w / cover;
  const sh = a.h / cover;
  return { x: (iw - sw) * item.cropX, y: (ih - sh) * item.cropY, width: sw, height: sh };
}

/* ---------------- layouts ---------------- */

interface Slot { x: number; y: number; width: number; height: number; rotation: number; frame: "none" | "polaroid" }
interface Dim { naturalWidth: number; naturalHeight: number }

const AREA: Area = {
  x: CANVAS.margin,
  y: CANVAS.header,
  w: CANVAS.width - CANVAS.margin * 2,
  h: CANVAS.height - CANVAS.header - CANVAS.bottom,
};

function gridRects(n: number, area: Area, gap: number) {
  let best = { cols: 1, score: -1 };
  for (let c = 1; c <= n; c++) {
    const rows = Math.ceil(n / c);
    const cw = (area.w - (c - 1) * gap) / c;
    const ch = (area.h - (rows - 1) * gap) / rows;
    const score = (cw * ch) / (1 + Math.abs(Math.log(cw / ch)) * 1.5);
    if (score > best.score) best = { cols: c, score };
  }
  const cols = best.cols;
  const rows = Math.ceil(n / cols);
  const cw = (area.w - (cols - 1) * gap) / cols;
  const ch = (area.h - (rows - 1) * gap) / rows;
  const rects: Area[] = [];
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / cols);
    const inRow = r === rows - 1 ? n - r * cols : cols;
    const rowW = inRow * cw + (inRow - 1) * gap;
    const startX = area.x + (area.w - rowW) / 2;
    const c = i - r * cols;
    rects.push({ x: startX + c * (cw + gap), y: area.y + r * (ch + gap), w: cw, h: ch });
  }
  return rects;
}

const centerOf = (r: Area) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

export function layoutSlots(templateId: string, dims: Dim[]): Slot[] {
  const n = dims.length;
  if (n === 0) return [];

  if (templateId === "grid") {
    return gridRects(n, AREA, 18).map((r) => ({
      ...centerOf(r), width: r.w, height: r.h, rotation: 0, frame: "none" as const,
    }));
  }

  if (templateId === "polaroid") {
    return gridRects(n, AREA, 0).map((r) => {
      const w = Math.min(r.w * 0.9, (r.h * 0.9) / 1.2);
      const c = centerOf(r);
      return {
        x: c.x + rand(-r.w * 0.04, r.w * 0.04),
        y: c.y + rand(-r.h * 0.04, r.h * 0.04),
        width: w, height: w * 1.2, rotation: rand(-6, 6), frame: "polaroid" as const,
      };
    });
  }

  if (templateId === "free") {
    const cells = shuffle(gridRects(n, AREA, 0));
    return dims.map((d, i) => {
      const r = cells[i];
      const aspect = clamp(d.naturalHeight / d.naturalWidth, 0.75, 1.33);
      let w = Math.max(r.w, r.h / aspect) * rand(0.95, 1.25);
      if (w * aspect > r.h * 1.35) w = (r.h * 1.35) / aspect;
      w = Math.min(w, r.w * 1.4);
      const c = centerOf(r);
      return {
        x: clamp(c.x + rand(-r.w * 0.12, r.w * 0.12), 140, CANVAS.width - 140),
        y: clamp(c.y + rand(-r.h * 0.12, r.h * 0.12), CANVAS.header, CANVAS.height - CANVAS.bottom),
        width: w, height: w * aspect, rotation: rand(-9, 9), frame: "none" as const,
      };
    });
  }

  // "main": hero + mosaic
  const gap = 16;
  const slots: Area[] = [];
  if (n === 1) {
    slots.push(AREA);
  } else {
    const topH = n <= 3 ? AREA.h : AREA.h * 0.58;
    const heroW = AREA.w * 0.64;
    slots.push({ x: AREA.x, y: AREA.y, w: heroW, h: topH });
    const side = Math.min(n - 1, 2);
    const sideW = AREA.w - heroW - gap;
    const sideH = (topH - (side - 1) * gap) / side;
    for (let i = 0; i < side; i++) slots.push({ x: AREA.x + heroW + gap, y: AREA.y + i * (sideH + gap), w: sideW, h: sideH });
    const rest = n - 1 - side;
    if (rest > 0) {
      const sub = gridRects(rest, { x: AREA.x, y: AREA.y + topH + gap, w: AREA.w, h: AREA.h - topH - gap }, gap);
      slots.push(...sub);
    }
  }
  return slots.map((r) => ({ ...centerOf(r), width: r.w, height: r.h, rotation: 0, frame: "none" as const }));
}

/* ---------------- item factories ---------------- */

export function createPhotoItem(photo: UploadedPhoto, slot: Slot, zIndex: number): PhotoItem {
  return {
    id: uid("photo"),
    kind: "photo",
    photoId: photo.id,
    src: photo.url,
    naturalWidth: photo.width,
    naturalHeight: photo.height,
    x: slot.x, y: slot.y, width: slot.width, height: slot.height,
    rotation: slot.rotation, scale: 1, zIndex,
    frame: slot.frame, caption: "", cropZoom: 1, cropX: 0.5, cropY: 0.5,
  };
}

export function relayoutPhotos(items: PhotoItem[], templateId: string): PhotoItem[] {
  const slots = layoutSlots(templateId, items);
  return items.map((it, i) => ({
    ...it, ...slots[i], cropZoom: 1, cropX: 0.5, cropY: 0.5,
  }));
}

/** Position for a single photo added later on top of an existing collage. */
export function scatterSlot(photo: UploadedPhoto, templateId: string): Slot {
  const aspect = clamp(photo.height / photo.width, 0.75, 1.33);
  const polaroid = templateId === "polaroid";
  const w = rand(330, 430);
  return {
    x: rand(380, CANVAS.width - 380),
    y: rand(CANVAS.header + 200, CANVAS.height - CANVAS.bottom - 200),
    width: w,
    height: polaroid ? w * 1.2 : w * aspect,
    rotation: rand(-8, 8),
    frame: polaroid ? "polaroid" : "none",
  };
}

export interface PhraseDraft {
  text: string;
  style: string;
  textColor?: string;
  backgroundColor?: string;
  shape?: PhraseShape;
  fontFamily?: string;
  width?: number;
  x?: number;
  y?: number;
  rotation?: number;
}

export function createPhraseItem(draft: PhraseDraft, zIndex: number): PhraseItem {
  const st = PHRASE_STYLES[draft.style] ?? PHRASE_STYLE_LIST[0];
  const base: PhraseItem = {
    id: uid("phrase"),
    kind: "phrase",
    text: draft.text,
    x: draft.x ?? CANVAS.width / 2 + rand(-120, 120),
    y: draft.y ?? CANVAS.height / 2 + rand(-200, 200),
    width: draft.width ?? st.defaultWidth,
    height: 100,
    rotation: draft.rotation ?? st.defaultRotation,
    scale: 1,
    zIndex,
    fontSize: st.fontSize,
    fontFamily: draft.fontFamily ?? st.fontFamily,
    textColor: draft.textColor ?? st.textColor,
    backgroundColor: draft.backgroundColor ?? st.backgroundColor,
    shape: draft.shape ?? st.shape,
    style: st.id,
    align: st.align,
  };
  return fitPhrase(base);
}

/** Picks 1–2 short phrases and places them in the free bands next to the photos. */
export function createAutoPhrases(library: WorkJoke[], photoCount: number, startZ: number): PhraseItem[] {
  if (!AUTO_PLACE.enabled) return [];
  const pool = library.filter((j) => j.autoPick);
  const chosen = shuffle(pool.length ? pool : library).slice(0, Math.min(AUTO_PLACE.maxCount, photoCount >= 3 ? 2 : 1));
  const spots = [
    { x: 330, y: CANVAS.height - CANVAS.bottom / 2 - 5, rotation: -4 },
    { x: 880, y: CANVAS.height - CANVAS.bottom / 2 + 5, rotation: 3 },
  ];
  return chosen.map((j, i) =>
    createPhraseItem(
      { text: j.text, style: AUTO_PLACE.styles[i % AUTO_PLACE.styles.length], width: AUTO_PLACE.width, ...spots[i] },
      startZ + i
    )
  );
}

export function randomLibraryPhrase(library: WorkJoke[]) {
  return pick(library);
}

/* ---------------- layers ---------------- */

export function normalizeZ<T extends CollageItem>(items: T[]): T[] {
  const order = [...items].sort((a, b) => a.zIndex - b.zIndex).map((i) => i.id);
  return items.map((it) => ({ ...it, zIndex: order.indexOf(it.id) }));
}

export function moveLayer<T extends CollageItem>(items: T[], id: string, dir: "front" | "back" | "up" | "down"): T[] {
  const sorted = [...items].sort((a, b) => a.zIndex - b.zIndex);
  const idx = sorted.findIndex((i) => i.id === id);
  if (idx < 0) return items;
  const [it] = sorted.splice(idx, 1);
  let to = idx;
  if (dir === "front") to = sorted.length;
  if (dir === "back") to = 0;
  if (dir === "up") to = Math.min(sorted.length, idx + 1);
  if (dir === "down") to = Math.max(0, idx - 1);
  sorted.splice(to, 0, it);
  const z = new Map(sorted.map((s, i) => [s.id, i]));
  return items.map((i) => ({ ...i, zIndex: z.get(i.id) ?? i.zIndex }));
}

/* ---------------- background patterns ---------------- */

export function drawPattern(c: CanvasRenderingContext2D, pattern: string, colors: string[], w: number, h: number) {
  const rnd = mulberry32(2026);
  c.save();
  if (pattern === "dots") {
    c.fillStyle = colors[1];
    for (let y = 30, r = 0; y < h + 30; y += 56, r++)
      for (let x = (r % 2) * 28; x < w + 30; x += 56) { c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill(); }
  } else if (pattern === "grid") {
    c.strokeStyle = colors[1]; c.lineWidth = 2;
    c.beginPath();
    for (let x = 0; x <= w; x += 60) { c.moveTo(x, 0); c.lineTo(x, h); }
    for (let y = 0; y <= h; y += 60) { c.moveTo(0, y); c.lineTo(w, y); }
    c.stroke();
  } else if (pattern === "stripes") {
    c.strokeStyle = colors[1]; c.lineWidth = 26;
    c.beginPath();
    for (let x = -h; x < w + h; x += 80) { c.moveTo(x, 0); c.lineTo(x + h, h); }
    c.stroke();
  } else if (pattern === "confetti") {
    for (let i = 0; i < 170; i++) {
      c.save();
      c.translate(rnd() * w, rnd() * h);
      c.rotate(rnd() * Math.PI);
      c.fillStyle = colors[1 + Math.floor(rnd() * (colors.length - 1))];
      c.globalAlpha = 0.75;
      if (rnd() > 0.5) c.fillRect(-7, -3, 14, 6);
      else { c.beginPath(); c.arc(0, 0, 5, 0, Math.PI * 2); c.fill(); }
      c.restore();
    }
  } else if (pattern === "hearts") {
    c.fillStyle = colors[1];
    for (let y = 40, r = 0; y < h + 40; y += 96, r++)
      for (let x = (r % 2) * 48; x < w + 40; x += 96) {
        c.save(); c.translate(x, y); c.beginPath();
        c.moveTo(0, 8); c.bezierCurveTo(-22, -10, -10, -24, 0, -10); c.bezierCurveTo(10, -24, 22, -10, 0, 8);
        c.fill(); c.restore();
      }
  }
  c.restore();
}
