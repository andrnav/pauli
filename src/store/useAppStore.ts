import { create } from "zustand";
import type {
  AppStage, CollageItem, PhotoItem, PhraseItem, PhraseShape, PostComment, UploadedPhoto, WorkJoke,
} from "@/types";
import { collageConfig } from "@/config/collage.config";
import { photoCategories, uploadConfig } from "@/config/upload.config";
import { PHRASE_STYLES, WORK_JOKES } from "@/config/work-jokes.config";
import {
  createAutoPhrases, createPhotoItem, createPhraseItem, heightForAreaRatio, layoutSlots, moveLayer,
  normalizeZ, photoArea, relayoutPhotos, scatterSlot, type PhraseDraft,
} from "@/lib/collage";
import { fitPhrase } from "@/lib/textMeasure";
import { clamp, uid } from "@/lib/utils";
import { clearTemporaryStorage, newSessionId } from "@/lib/storage";
import { clearImageCache } from "@/lib/imageCache";

interface CollageState {
  templateId: string;
  backgroundId: string;
  items: CollageItem[];
  selectedId: string | null;
  knownPhotoIds: string[];
  autoPhrasesDone: boolean;
}

interface AppState {
  stage: AppStage;
  sessionId: string;
  setStage: (s: AppStage) => void;

  // uploads
  photos: UploadedPhoto[];
  addFiles: (files: File[], category?: string) => Promise<{ added: number; skipped: number }>;
  setPhotoCategory: (id: string, category: string) => void;
  removePhoto: (id: string) => void;

  // instagram (temporary social state)
  following: boolean;
  toggleFollow: () => void;
  liked: Record<string, boolean>;
  toggleLike: (postId: string) => void;
  extraComments: Record<string, PostComment[]>;
  addComment: (postId: string, text: string) => void;
  memoriesOpen: boolean;
  memoriesDisabled: boolean;
  memoriesShown: boolean;
  setMemoriesOpen: (v: boolean) => void;
  disableMemories: () => void;
  markMemoriesShown: () => void;

  // collage
  collage: CollageState;
  library: WorkJoke[];
  syncCollage: () => void;
  setTemplate: (id: string) => void;
  autoArrange: () => void;
  setBackground: (id: string) => void;
  select: (id: string | null) => void;
  addPhotoToCollage: (photoId: string) => void;
  addPhrase: (draft: PhraseDraft) => void;
  addToLibrary: (j: { text: string; style: string; textColor: string; backgroundColor: string }) => void;
  updateItem: (id: string, patch: Partial<CollageItem>) => void;
  resizePhoto: (id: string, width: number) => void;
  setPhotoRatio: (id: string, ratio: number | null) => void;
  setPhotoFrame: (id: string, frame: "none" | "polaroid") => void;
  applyPhraseStyle: (id: string, styleId: string) => void;
  setPhraseShape: (id: string, shape: PhraseShape) => void;
  duplicateItem: (id: string) => void;
  deleteItem: (id: string) => void;
  layer: (id: string, dir: "front" | "back" | "up" | "down") => void;
  refitPhrases: () => void;

  resetSession: () => void;
}

const initialCollage = (): CollageState => ({
  templateId: collageConfig.defaultTemplate,
  backgroundId: collageConfig.defaultBackground,
  items: [],
  selectedId: null,
  knownPhotoIds: [],
  autoPhrasesDone: false,
});

const maxZ = (items: CollageItem[]) => items.reduce((m, i) => Math.max(m, i.zIndex), -1);

function readImageSize(url: string): Promise<{ w: number; h: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
    img.onerror = reject;
    img.src = url;
  });
}

export const useAppStore = create<AppState>((set, get) => {
  const patchCollage = (fn: (c: CollageState) => Partial<CollageState>) =>
    set((s) => ({ collage: { ...s.collage, ...fn(s.collage) } }));

  return {
    stage: "login",
    sessionId: newSessionId(),
    setStage: (stage) => set({ stage }),

    /* ---------- uploads ---------- */
    photos: [],
    addFiles: async (files, category = uploadConfig.defaultCategory) => {
      let added = 0;
      let skipped = 0;
      const room = uploadConfig.maxFiles - get().photos.length;
      const list = files.slice(0, Math.max(0, room));
      skipped += files.length - list.length;
      const results: UploadedPhoto[] = [];
      for (const f of list) {
        if (!f.type.startsWith("image/") || f.size > uploadConfig.maxFileSizeMb * 1024 * 1024) { skipped++; continue; }
        const url = URL.createObjectURL(f);
        try {
          const { w, h } = await readImageSize(url);
          results.push({ id: uid("img"), name: f.name, url, category, width: w, height: h });
          added++;
        } catch {
          URL.revokeObjectURL(url);
          skipped++;
        }
      }
      if (results.length) set((s) => ({ photos: [...s.photos, ...results] }));
      return { added, skipped };
    },
    setPhotoCategory: (id, category) =>
      set((s) => ({ photos: s.photos.map((p) => (p.id === id ? { ...p, category } : p)) })),
    removePhoto: (id) => {
      const p = get().photos.find((x) => x.id === id);
      set((s) => ({
        photos: s.photos.filter((x) => x.id !== id),
        collage: {
          ...s.collage,
          items: s.collage.items.filter((i) => !(i.kind === "photo" && i.photoId === id)),
          knownPhotoIds: s.collage.knownPhotoIds.filter((k) => k !== id),
        },
      }));
      if (p) setTimeout(() => URL.revokeObjectURL(p.url), 1000);
    },

    /* ---------- instagram ---------- */
    following: true,
    toggleFollow: () => set((s) => ({ following: !s.following })),
    liked: {},
    toggleLike: (postId) => set((s) => ({ liked: { ...s.liked, [postId]: !s.liked[postId] } })),
    extraComments: {},
    addComment: (postId, text) =>
      set((s) => ({
        extraComments: {
          ...s.extraComments,
          [postId]: [...(s.extraComments[postId] ?? []), { id: uid("c"), user: "paulinuksxx", text, time: "now" }],
        },
      })),
    memoriesOpen: false,
    memoriesDisabled: false,
    memoriesShown: false,
    setMemoriesOpen: (v) => set({ memoriesOpen: v }),
    disableMemories: () => set({ memoriesDisabled: true, memoriesOpen: false }),
    markMemoriesShown: () => set({ memoriesShown: true }),

    /* ---------- collage ---------- */
    collage: initialCollage(),
    library: WORK_JOKES.map((j) => ({ ...j })),

    syncCollage: () => {
      const { photos, collage, library } = get();
      let items = [...collage.items];
      const known = new Set(collage.knownPhotoIds);
      // forget items of photos that no longer exist
      items = items.filter((i) => i.kind !== "photo" || photos.some((p) => p.id === i.photoId));
      const fresh = photos.filter((p) => !known.has(p.id));
      const existingPhotos = items.filter((i): i is PhotoItem => i.kind === "photo");
      let z = maxZ(items);

      if (fresh.length) {
        if (existingPhotos.length === 0) {
          const batch = fresh.slice(0, collageConfig.maxAutoPhotos);
          const dims = batch.map((p) => ({ naturalWidth: p.width, naturalHeight: p.height }));
          const slots = layoutSlots(collage.templateId, dims);
          batch.forEach((p, i) => { items.push(createPhotoItem(p, slots[i], ++z)); known.add(p.id); });
        } else {
          const room = collageConfig.maxPhotosInCollage - existingPhotos.length;
          fresh.slice(0, Math.max(0, room)).forEach((p) => {
            items.push(createPhotoItem(p, scatterSlot(p, collage.templateId), ++z));
            known.add(p.id);
          });
        }
      }

      let autoDone = collage.autoPhrasesDone;
      const photoCount = items.filter((i) => i.kind === "photo").length;
      const hasPhrases = items.some((i) => i.kind === "phrase");
      // Automatic 1–2 phrases: only once, only if the collage has no phrases yet.
      if (!autoDone && photoCount > 0 && !hasPhrases) {
        items.push(...createAutoPhrases(library, photoCount, z + 1));
        autoDone = true;
      } else if (photoCount > 0) {
        autoDone = true;
      }

      set({
        collage: { ...collage, items: normalizeZ(items), knownPhotoIds: [...known], autoPhrasesDone: autoDone },
      });
    },

    setTemplate: (id) =>
      patchCollage((c) => {
        const photoItems = c.items.filter((i): i is PhotoItem => i.kind === "photo");
        const re = new Map(relayoutPhotos(photoItems, id).map((p) => [p.id, p]));
        return { templateId: id, items: c.items.map((i) => re.get(i.id) ?? i) };
      }),

    autoArrange: () => get().setTemplate(get().collage.templateId),

    setBackground: (id) => patchCollage(() => ({ backgroundId: id })),
    select: (id) => patchCollage(() => ({ selectedId: id })),

    addPhotoToCollage: (photoId) => {
      const p = get().photos.find((x) => x.id === photoId);
      if (!p) return;
      patchCollage((c) => {
        const item = createPhotoItem(p, scatterSlot(p, c.templateId), maxZ(c.items) + 1);
        return {
          items: [...c.items, item],
          selectedId: item.id,
          knownPhotoIds: c.knownPhotoIds.includes(p.id) ? c.knownPhotoIds : [...c.knownPhotoIds, p.id],
        };
      });
    },

    addPhrase: (draft) =>
      patchCollage((c) => {
        const item = createPhraseItem(draft, maxZ(c.items) + 1);
        return { items: [...c.items, item], selectedId: item.id };
      }),

    addToLibrary: (j) =>
      set((s) => ({
        library: [...s.library, { id: uid("custom"), custom: true, ...j }],
      })),

    updateItem: (id, patch) =>
      patchCollage((c) => ({
        items: c.items.map((it) => {
          if (it.id !== id) return it;
          const next = { ...it, ...patch } as CollageItem;
          if (next.kind === "phrase") {
            const keys: (keyof PhraseItem)[] = ["text", "fontSize", "fontFamily", "width", "shape", "align"];
            if (keys.some((k) => k in patch)) return fitPhrase(next);
          }
          return next;
        }),
      })),

    resizePhoto: (id, width) =>
      patchCollage((c) => ({
        items: c.items.map((it) => {
          if (it.id !== id || it.kind !== "photo") return it;
          const w = clamp(width, collageConfig.minPhotoWidth, collageConfig.maxPhotoWidth);
          return { ...it, width: w, height: (w * it.height) / it.width }; // aspect ratio locked
        }),
      })),

    setPhotoRatio: (id, ratio) =>
      patchCollage((c) => ({
        items: c.items.map((it) => {
          if (it.id !== id || it.kind !== "photo") return it;
          const r = ratio ?? it.naturalWidth / it.naturalHeight;
          return { ...it, height: heightForAreaRatio(it.width, r, it.frame), cropZoom: 1, cropX: 0.5, cropY: 0.5 };
        }),
      })),

    setPhotoFrame: (id, frame) =>
      patchCollage((c) => ({
        items: c.items.map((it) => {
          if (it.id !== id || it.kind !== "photo" || it.frame === frame) return it;
          const a = photoArea(it.width, it.height, it.frame);
          return { ...it, frame, height: heightForAreaRatio(it.width, a.w / a.h, frame) };
        }),
      })),

    applyPhraseStyle: (id, styleId) => {
      const st = PHRASE_STYLES[styleId];
      if (!st) return;
      get().updateItem(id, {
        style: st.id, shape: st.shape, fontFamily: st.fontFamily, fontSize: st.fontSize,
        textColor: st.textColor, backgroundColor: st.backgroundColor, align: st.align,
      } as Partial<PhraseItem>);
    },

    setPhraseShape: (id, shape) => get().updateItem(id, { shape } as Partial<PhraseItem>),

    duplicateItem: (id) =>
      patchCollage((c) => {
        const src = c.items.find((i) => i.id === id);
        if (!src) return {};
        const copy = { ...src, id: uid(src.kind), x: src.x + 50, y: src.y + 50, zIndex: maxZ(c.items) + 1 } as CollageItem;
        return { items: [...c.items, copy], selectedId: copy.id };
      }),

    deleteItem: (id) =>
      patchCollage((c) => ({
        items: normalizeZ(c.items.filter((i) => i.id !== id)),
        selectedId: c.selectedId === id ? null : c.selectedId,
      })),

    layer: (id, dir) => patchCollage((c) => ({ items: moveLayer(c.items, id, dir) })),

    refitPhrases: () =>
      patchCollage((c) => ({ items: c.items.map((i) => (i.kind === "phrase" ? fitPhrase(i) : i)) })),

    /* ---------- reset ---------- */
    resetSession: () => {
      get().photos.forEach((p) => URL.revokeObjectURL(p.url));
      clearImageCache();
      clearTemporaryStorage();
      set({
        stage: "login",
        sessionId: newSessionId(),
        photos: [],
        liked: {},
        extraComments: {},
        following: true,
        memoriesOpen: false,
        memoriesDisabled: false,
        memoriesShown: false,
        collage: initialCollage(),
        library: WORK_JOKES.map((j) => ({ ...j })),
      });
    },
  };
});

export const categoryLabel = (id: string) => photoCategories.find((c) => c.id === id);
