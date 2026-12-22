import avatar from "@/assets/images/avatar.jpg";

export const instagramConfig = {
  profile: {
    username: "paulinuksxx",
    avatar,
    posts: 6,
    followers: 365,
    following: 58,
    displayName: "",
    bio: "@ paulinuksxx",
    followedBy: ["gabrieleeea", "andriusnavi", "vakare_chan"],
    followedByPrefix: "Followed by",
    followingLabel: "Following",
    followLabel: "Follow",
    messageLabel: "Message",
  },
  /** Fictional commenters. `frequency` only documents their behavior. */
  commenters: {
    gabrieleeea: { role: "Geriausia draugė, komentuoja dažniausiai", color: "#ff2e93" },
    vakare_chan: { role: "Rėmėja, komentuoja rečiau", color: "#a855f7" },
    andriusnavi: { role: "Laborantas, sarkastiškas", color: "#ff8a00" },
    "fotopro.lt": { role: "Tik spaudžia Like", color: "#3b82f6" },
  } as Record<string, { role: string; color: string }>,
  memoriesPopup: {
    title: "Your 2026 memories are waiting! ✨",
    text: "Metai buvo pilni įsimintinų akimirkų, kelionių, juoko ir istorijų. Laikas sudėti viską į vieną vietą!",
    button: "Create my 2026 recap",
    dismiss: "Not now",
    disable: "Don't show again",
  },
  messageReplies: [
    "Ei! Pasherink koliaza 26 metu, kas gero? ☕",
    "Jei turit ka saldaus, ateiciau i kambariuka 😂",
    "Laborantas kur?? 👀",
    "As jau susikuriau koliaza! Labai cuteee 💖",
    "Valdas jau isejo?? Smirda lb :dd",
    "Vel vanduo bega...",
    "Andriau blet!"
  ],
  emptyTabs: {
    reels: "Dar nėra reels 🎬",
    tagged: "Dar nėra žymėjimų 🏷️",
  },
};
