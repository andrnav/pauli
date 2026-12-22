export type AppStage =
  | "login"
  | "trust"
  | "disco"
  | "verification"
  | "profile"
  | "upload"
  | "editor"
  | "generating"
  | "final";

// ---------- Upload ----------
export interface PhotoCategory {
  id: string;
  label: string;
  emoji: string;
}

export interface UploadedPhoto {
  id: string;
  name: string;
  url: string; // temporary object URL (revoked on reset)
  category: string;
  width: number;
  height: number;
}

// ---------- Phrases ----------
export type PhraseShape =
  | "rect"
  | "pill"
  | "bubble"
  | "ticket"
  | "stamp"
  | "burst"
  | "polaroid"
  | "card"
  | "none";

export interface PhraseStyleDef {
  id: string;
  label: string;
  emoji: string;
  shape: PhraseShape;
  fontFamily: string;
  fontSize: number;
  textColor: string;
  backgroundColor: string;
  strokeColor?: string;
  strokeWidth?: number;
  shadow?: { color: string; blur: number; offsetX: number; offsetY: number; opacity: number };
  defaultWidth: number;
  defaultRotation: number;
  align: "left" | "center" | "right";
}

export interface WorkJoke {
  id: string;
  text: string;
  style: string;
  /** Short phrases that are safe to auto-place next to the photos. */
  autoPick?: boolean;
  /** Custom phrases created by the user in this session. */
  custom?: boolean;
  textColor?: string;
  backgroundColor?: string;
}

// ---------- Collage ----------
export interface CollageItemBase {
  id: string;
  /** Center position on the logical canvas. */
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  scale: number;
  zIndex: number;
}

export interface PhotoItem extends CollageItemBase {
  kind: "photo";
  photoId: string;
  src: string;
  naturalWidth: number;
  naturalHeight: number;
  frame: "none" | "polaroid";
  caption: string;
  cropZoom: number; // >= 1
  cropX: number; // 0..1
  cropY: number; // 0..1
}

export interface PhraseItem extends CollageItemBase {
  kind: "phrase";
  text: string;
  fontSize: number;
  fontFamily: string;
  textColor: string;
  backgroundColor: string;
  shape: PhraseShape;
  style: string;
  align: "left" | "center" | "right";
}

export type CollageItem = PhotoItem | PhraseItem;

export interface CollageBackground {
  id: string;
  label: string;
  type: "solid" | "gradient" | "pattern";
  colors: string[];
  pattern?: "dots" | "grid" | "stripes" | "confetti" | "hearts";
}

export interface CollageTemplate {
  id: string;
  label: string;
  emoji: string;
  description: string;
  header?: { text: string; fontFamily: string };
}

// ---------- Verification ----------
export interface VerificationAnswer {
  id: string;
  text: string;
}

export interface VerificationQuestion {
  id: string;
  question: string;
  answers: VerificationAnswer[];
  /** One id or several ids (all of them are accepted). */
  correctAnswerId: string | string[];
  enabled: boolean;
  /** Single text or a map answerId -> text. */
  feedbackCorrect: string | Record<string, string>;
  /** Optional specific message for wrong answers (otherwise a random global one). */
  feedbackIncorrect?: string | string[];
  feedbackEmoji?: Record<string, string>;
}

// ---------- Instagram ----------
export interface PostComment {
  id: string;
  user: string;
  text: string;
  time: string;
}

export interface PostData {
  id: string;
  image: string;
  caption: string;
  location: string;
  timeAgo: string;
  likes: number;
  likedBy: string[];
  comments: PostComment[];
}

export interface StoryData {
  id: string;
  label: string;
  emoji: string;
  gradient: string;
  slides: { caption: string; emoji: string; gradient: string; image?: string }[];
}

export interface ProgressStageDef {
  id: string;
  label: string;
  minMs: number;
  maxMs: number;
  task: string;
  messages: string[];
  usesJokes?: boolean;
}
