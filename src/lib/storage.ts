import { appConfig } from "@/config/app.config";
import { uid } from "./utils";

/**
 * All user data (photos, collage, edits) lives only in memory (React/zustand state + object URLs).
 * On every page load – and on every reset – any leftover temporary browser storage is wiped,
 * so a previous session can never be restored.
 */
export function clearTemporaryStorage() {
  try {
    const toRemove: string[] = [];
    for (let i = 0; i < sessionStorage.length; i++) {
      const k = sessionStorage.key(i);
      if (k && k.startsWith(appConfig.storagePrefix)) toRemove.push(k);
    }
    toRemove.forEach((k) => sessionStorage.removeItem(k));
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(appConfig.storagePrefix)) localStorage.removeItem(k);
    }
  } catch {
    /* storage may be unavailable */
  }
  try {
    indexedDB?.deleteDatabase(appConfig.indexedDbName);
  } catch {
    /* ignore */
  }
}

export const newSessionId = () => uid("session");
