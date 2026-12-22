import type { PhotoCategory } from "@/types";

export const photoCategories: PhotoCategory[] = [
  { id: "work", label: "Darbas", emoji: "💼" },
  { id: "team", label: "Darbo kolektyvas", emoji: "👯" },
  { id: "car", label: "Automobilis (BMW)", emoji: "🚗" },
  { id: "travel", label: "Kelionės", emoji: "✈️" },
  { id: "nature", label: "Gamta", emoji: "🌿" },
  { id: "selfie", label: "Selfie", emoji: "🤳" },
  { id: "food", label: "Maistas", emoji: "🍕" },
  { id: "leisure", label: "Laisvalaikis", emoji: "🎈" },
  { id: "surprise", label: "Netikėta akimirka", emoji: "⚡" },
];

export const uploadConfig = {
  title: "Įkelk 2026 nuotraukas",
  subtitle: "Tempk nuotraukas čia arba pasirink iš įrenginio. Jos išsitrins perkrovus puslapį.",
  dropText: "Tempk nuotraukas čia",
  browseText: "Pasirinkti nuotraukas",
  continueText: "Atidaryti koliažo redaktorių",
  emptyText: "Dar nėra įkeltų nuotraukų",
  defaultCategory: "leisure",
  accept: "image/*",
  maxFiles: 60,
  maxFileSizeMb: 40,
};
