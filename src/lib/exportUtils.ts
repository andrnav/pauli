import type Konva from "konva";
import { EXPORT } from "@/config/collage.config";

export type ExportFormat = "png" | "jpg";

/** High-resolution export of exactly what is rendered on the (non-interactive) stage. */
export async function exportStageBlob(stage: Konva.Stage, format: ExportFormat): Promise<Blob> {
  const pixelRatio = EXPORT.width / stage.width();
  const dataUrl = stage.toDataURL({
    pixelRatio,
    mimeType: format === "png" ? "image/png" : "image/jpeg",
    quality: EXPORT.jpgQuality,
  });
  const res = await fetch(dataUrl);
  return res.blob();
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function printBlob(blob: Blob) {
  const url = URL.createObjectURL(blob);
  const iframe = document.createElement("iframe");
  iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0";
  document.body.appendChild(iframe);
  const doc = iframe.contentWindow!.document;
  doc.open();
  doc.write(
    `<!doctype html><html><head><title>Print</title><style>@page{margin:8mm}html,body{margin:0;height:100%}body{display:flex;align-items:center;justify-content:center}img{max-width:100%;max-height:100vh;object-fit:contain}</style></head><body><img id="i" src="${url}"></body></html>`
  );
  doc.close();
  const img = doc.getElementById("i") as HTMLImageElement;
  const run = () => {
    iframe.contentWindow!.focus();
    iframe.contentWindow!.print();
    setTimeout(() => { iframe.remove(); URL.revokeObjectURL(url); }, 60000);
  };
  if (img.complete) run();
  else img.onload = run;
}
