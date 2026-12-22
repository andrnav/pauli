import travel from "@/assets/images/post-travel.jpg";
import leisure from "@/assets/images/post-leisure.jpg";
import bmw from "@/assets/images/post-bmw.jpg";
import work from "@/assets/images/post-work.jpg";
import clients from "@/assets/images/post-clients.jpg";
import lab from "@/assets/images/post-lab.jpg";
import type { PostData } from "@/types";

/** Six fictional posts (illustrations – not real photos). Max 30 likes each. */
export const postsConfig: PostData[] = [
  {
    id: "p1",
    image: travel,
    caption: "Nežinau, kas labiau nustebęs: aš, kad viskas tilpo, ar BMW, kad dar užsidarė bagažinė.",
    location: "Kažkur virš debesų",
    timeAgo: "2 DAYS AGO",
    likes: 27,
    likedBy: ["gabrieleeea", "fotopro.lt", "vakare_chan"],
    comments: [
      { id: "c1", user: "gabrieleeea", text: "Aš dar dabar jaučiu tą stalą savo nugaroje. 😂", time: "2d" },
      { id: "c2", user: "andriusnavi", text: "Pirmadieni is heliopolio gal drobe 40m paimtum? xD", time: "2d" },
    ],
  },
  {
    id: "p2",
    image: leisure,
    caption: "Kuo toliau nuo darbų, tuo gražesnis vaizdas. 🌊☀️",
    location: "Kačerginė",
    timeAgo: "2 WEEK AGO",
    likes: 22,
    likedBy: ["gabrieleeea", "fotopro.lt"],
    comments: [
      { id: "c1", user: "gabrieleeea", text: " Gražu, bet kas dabar už tave dirba? 😂❤️", time: "6d" },
      { id: "c2", user: "andriusnavi", text: "Laisvalaikis? Čia ką, atostogos nuo fotopro???", time: "6d" },
    ],
  },
  {
    id: "p3",
    image: bmw,
    caption: "Bent kažkas šiandien gavo daugiau dėmesio nei aš. 🫧",
    location: "Miesto gatvės",
    timeAgo: "2 WEEKS AGO",
    likes: 30,
    likedBy: ["gabrieleeea", "andriusnavi", "fotopro.lt", "vakare_chan"],
    comments: [
      { id: "c1", user: "gabrieleeea", text: "Mašina graži, vairuotoja dar gražesnė 😍", time: "2w" },
      { id: "c2", user: "vakare_chan", text: "Gražus automobilis, bet AUDI geriau 🔥", time: "2w" },
      { id: "c3", user: "andriusnavi", text: "Alyvos lygį patikrinai?", time: "2w" },
    ],
  },
  {
    id: "p4",
    image: work,
    caption: "Šiandien mano pagrindinis darbas – ištuštinti šitą lėkštę. ☕🍰",
    location: "Kauno pilis",
    timeAgo: "3 WEEKS AGO",
    likes: 18,
    likedBy: ["gabrieleeea", "fotopro.lt"],
    comments: [
      { id: "c1", user: "andriusnavi", text: "Pliusiukai ant užsakymo yra? 👀", time: "3w" },
      { id: "c2", user: "gabrieleeea", text: "Be manęs vėl valgai??? 😭", time: "3w" },
    ],
  },
  {
    id: "p5",
    image: clients,
    caption: "Veidas ramus, galvoje 47 neatlikti darbai. 🤍",
    location: "Miego kambarys",
    timeAgo: "1 MONTH AGO",
    likes: 14,
    likedBy: ["fotopro.lt", "andriusnavi"],
    comments: [
      { id: "c1", user: "vakare_chan", text: "Cuteeee ❤️❤️", time: "4w" },
      { id: "c2", user: "gabrieleeea", text: "86 nuotraukos ir vis tiek sakysi, kad negražiai gavosi 😂❤️", time: "4w" },
    ],
  },
  {
    id: "p6",
    image: lab,
    caption: "Fotolaboratorija: kur gimsta prisiminimai 🖨️",
    location: "fotopro.lt",
    timeAgo: "2 MONTHS AGO",
    likes: 25,
    likedBy: ["gabrieleeea", "fotopro.lt", "vakare_chan"],
    comments: [
      { id: "c1", user: "andriusnavi", text: "Laborantas kur????", time: "8w" },
      { id: "c2", user: "gabrieleeea", text: "Turbut lauke pakvepuot isejo vel 😂", time: "8w" },
      { id: "c3", user: "vakare_chan", text: "Savex'a uzsaket penktadieniui? reik remeliu ✨", time: "8w" },
      { id: "c4", user: "vakare_chan", text: "kaip istrint", time: "8w" },
    ],
  },
];
