import Konva from "konva";
import type { PhraseItem, PhraseShape } from "@/types";
import { fontStyleFor } from "./fonts";

export const LINE_HEIGHT = 1.15;

export function phrasePadding(shape: PhraseShape, fontSize: number, width: number) {
  switch (shape) {
    case "burst":
      return { x: width * 0.17, y: fontSize * 1.0 };
    case "bubble":
      return { x: fontSize * 0.75, y: fontSize * 0.55 };
    case "ticket":
      return { x: fontSize * 1.5, y: fontSize * 0.75 };
    case "polaroid":
      return { x: fontSize * 0.7, y: fontSize * 0.8 };
    case "stamp":
      return { x: fontSize * 0.85, y: fontSize * 0.6 };
    case "card":
      return { x: fontSize * 0.95, y: fontSize * 0.7 };
    case "none":
      return { x: fontSize * 0.25, y: fontSize * 0.25 };
    case "pill":
      return { x: fontSize * 1.1, y: fontSize * 0.6 };
    default:
      return { x: fontSize * 0.75, y: fontSize * 0.6 };
  }
}

export function measureTextHeight(
  text: string,
  fontSize: number,
  fontFamily: string,
  width: number,
  align: string
): number {
  const node = new Konva.Text({
    text: text || " ",
    fontSize,
    fontFamily,
    fontStyle: fontStyleFor(fontFamily),
    width: Math.max(20, width),
    align,
    lineHeight: LINE_HEIGHT,
  });
  const h = node.height();
  node.destroy();
  return h;
}

/** Recomputes the phrase height so that the background always fits the text. */
export function fitPhrase<T extends PhraseItem>(item: T): T {
  const pad = phrasePadding(item.shape, item.fontSize, item.width);
  const textW = Math.max(30, item.width - pad.x * 2);
  const th = measureTextHeight(item.text, item.fontSize, item.fontFamily, textW, item.align);
  return { ...item, height: Math.round(th + pad.y * 2) };
}
