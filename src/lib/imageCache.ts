import { useEffect, useState } from "react";

const cache = new Map<string, Promise<HTMLImageElement>>();

export function loadImage(url: string): Promise<HTMLImageElement> {
  let p = cache.get(url);
  if (!p) {
    p = new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("image failed"));
      img.src = url;
    });
    cache.set(url, p);
  }
  return p;
}

export function useImage(url: string): HTMLImageElement | null {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    let alive = true;
    setImg(null);
    loadImage(url)
      .then((i) => alive && setImg(i))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [url]);
  return img;
}

export function clearImageCache() {
  cache.clear();
}
