import type { ProgressStageDef } from "@/types";

/**
 * Collage generation stages. Each stage runs a real task (see lib/generationTasks.ts)
 * and lasts at least a random time between minMs and maxMs, so loading times differ.
 */
export const progressStages: ProgressStageDef[] = [
  { id: "analyze", label: "Nuotraukų analizė", minMs: 1500, maxMs: 2700, task: "analyzePhotos",
    messages: ["Skaičiuojamas ar visos nuotraukos pridetos prie uzsakymo...", "Ieškoma kadrų be pirštų ant nuotrauku..."] },
  { id: "select", label: "Nereikalingų žmonių pašalinimas", minMs: 2600, maxMs: 3900, task: "selectFrames",
    messages: ["Rasti veikejai siunciami i siukslediaze", "(1)item siuksliu dezeje"] },
  { id: "compose", label: "Nuotraukų komponavimas", minMs: 900, maxMs: 1800, task: "composePhotos",
    messages: ["Lyginami 4mm krasteliai, ar lygiai pagaminti."] },
  { id: "archive", label: "Darbo prisiminimų archyvavimas", minMs: 500, maxMs: 1000, task: "archiveMemories",
    messages: ["Kai kurie prisiminimai pažymėti etikete „NU NX kaip jokinga“. 😂"] },
  { id: "bmw", label: "BMW būklės analizė", minMs: 700, maxMs: 1400, task: "analyzeBmw",
    messages: ["Galimai grandines patasytos, kol nebarska, dar vaziuojam. OK"] },
  { id: "gabriele", label: "Gabrielės komentarų archyvo analizė", minMs: 1000, maxMs: 1900, task: "analyzeGabriele",
    messages: ["Rasta 2 438 zinuciu. Dauguma be emoji."] },
  { id: "lab", label: "Laboranto paieška", minMs: 900, maxMs: 2100, task: "findLaborant",
    messages: ["Laborantas kur??", "Paieška tęsiama lauke, gal BMW sedi..."], usesJokes: true },
  { id: "stickers", label: "Lipdukų spausdinimo būsenos tikrinimas", minMs: 600, maxMs: 1300, task: "checkStickers",
    messages: ["Mimaki pasiruošęs. Atsakingas asmuo – ne."], usesJokes: true },
  { id: "phrases", label: "Darbo frazių paruošimas", minMs: 700, maxMs: 1400, task: "prepareJokes",
    messages: ["Visi užsiėmę. Tik neaišku kuo..."], usesJokes: true },
  { id: "final", label: "Andriau, vanduo baigesi, ATNESK!", minMs: 1100, maxMs: 1900, task: "finalCompose",
    messages: ["Klijuojamos paskutines nuotraukos..."] },
];

export const progressUi = {
  title: "Kuriame tavo 2026 koliažą",
  doneText: "Paruošta!",
  doneDelayMs: 700,
};
