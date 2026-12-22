import type { StoryData } from "@/types";

import story2026a from "@/assets/images/stories/2026-01.jpg";
import story2026b from "@/assets/images/stories/2026-02.jpg";
import storyTravelA from "@/assets/images/stories/travel-01.jpg";
import storyTravelB from "@/assets/images/stories/travel-02.jpg";
import storyWorkA from "@/assets/images/stories/work-01.jpg";
import storyWorkB from "@/assets/images/stories/work-02.jpg";
import storyBmwA from "@/assets/images/stories/bmw-01.jpg";
import storyBmwB from "@/assets/images/stories/bmw-02.jpg";
import storyGirlsA from "@/assets/images/stories/girls-01.jpg";
import storyGirlsB from "@/assets/images/stories/girls-02.jpg";
import storyMemoriesA from "@/assets/images/stories/memories-01.jpg";
import storyMemoriesB from "@/assets/images/stories/memories-02.jpg";

const g = {
  pink: "linear-gradient(160deg,#ff5fa2,#ff9a5a)",
  violet: "linear-gradient(160deg,#a855f7,#ff5fa2)",
  orange: "linear-gradient(160deg,#ff9a5a,#ffd36b)",
  blue: "linear-gradient(160deg,#4f8cff,#a855f7)",
  rose: "linear-gradient(160deg,#ff7eb6,#ffb3d1)",
  night: "linear-gradient(160deg,#3b1d6e,#ff5fa2)",
};

export const storiesConfig: StoryData[] = [
  {
    id: "s1", label: "2026 ❤️", emoji: "❤️", gradient: g.pink,
    slides: [
      { caption: "Darbo metu ugdomi svarbūs įgūdžiai.", emoji: "🎬", gradient: g.pink, image: story2026a },
      { caption: "Hidratacija pagal mūsų metodiką.", emoji: "🍹", gradient: g.violet, image: story2026b },
    ],
  },
  {
    id: "s2", label: "Travel ✈️", emoji: "✈️", gradient: g.blue,
    slides: [
      { caption: "Kuo daugiau meno, tuo mažiau suprantam, kas vyksta.", emoji: "🌍", gradient: g.blue, image: storyTravelA },
      { caption: "Atostogos: kai nežinai, kokia šiandien savaitės diena.", emoji: "☀️", gradient: g.orange, image: storyTravelB },
    ],
  },
  {
    id: "s3", label: "Work", emoji: "💼", gradient: g.violet,
    slides: [
      { caption: "Vienintelis kolega, kuris nusipelnė kalėdinės premijos.", emoji: "☕", gradient: g.violet, image: storyWorkA },
      { caption: "Mmmmm kepta duona", emoji: "🖤", gradient: g.pink, image: storyWorkB },
    ],
  },
  {
    id: "s4", label: "BMW 🚗", emoji: "🚗", gradient: g.night,
    slides: [
      { caption: "Kas sakė, kad dyzelis ekonomiškas, bet pamiršo smulkmenas.", emoji: "🖤", gradient: g.night, image: storyBmwA },
      { caption: "Jei jau neblizga gyvenimas, tai tegul bent BMW.", emoji: "💅", gradient: g.orange, image: storyBmwB },
    ],
  },
  {
    id: "s5", label: "Girls 💅", emoji: "💅", gradient: g.rose,
    slides: [
      { caption: "Kolektyvinė terapija su padažu.", emoji: "✨", gradient: g.rose, image: storyGirlsA },
      { caption: "Atsargiai, pikti šunys", emoji: "💬", gradient: g.violet, image: storyGirlsB },
    ],
  },
  {
    id: "s6", label: "Memories", emoji: "📸", gradient: g.orange,
    slides: [
      { caption: "Kai mama liepė gražiai elgtis, bet charakteris jau buvo susiformavęs.", emoji: "💬", gradient: g.orange, image: storyMemoriesA },
      { caption: "Labaratorijoj. Nerasinekit", emoji: "💼", gradient: g.pink, image: storyMemoriesB },
    ],
  },
];
