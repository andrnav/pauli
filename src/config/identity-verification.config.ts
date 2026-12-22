import type { VerificationQuestion } from "@/types";

/**
 * MAIN PLACE TO EDIT THE IDENTITY QUESTIONS.
 * - Change / add / disable questions below – the React components are generic.
 * - `correctAnswerId` may be a single id or a list of ids (all accepted).
 * - Answers are matched by their unique `id`, never by position.
 */
export const identityVerificationConfig = {
  title: "PAPILDOMAS TAPATYBĖS PATVIRTINIMAS",
  subtitle: "Two-factor authentication (2FA)",
  description: "Norėdami tęsti, atsakykite į tris kontrolinius klausimus.",
  startButton: "Pradėti patikrą",
  stepLabel: "Klausimas",
  securityBadge: "Saugus ryšys · 256-bit šifravimas",
  /** "config" keeps the order below, "random" shuffles questions. */
  questionOrder: "config" as "config" | "random",
  shuffleAnswers: true,
  incorrectMessages: [
    "Įtartina... ar čia Paulina? 🤨",
    "Sistema pradeda abejoti jūsų prisijungimu.",
    "Papildoma analizė vykdoma...",
  ],
  incorrectTitle: "Patikra nepavyko",
  correctTitle: "Atsakymas priimtas",
  success: {
    title: "TAPATYBĖ PATVIRTINTA",
    message: "Na gerai, Paulina. Šį kartą įtikinai. 😂",
    button: "Tęsti į profilį",
  },
  timings: {
    introMs: 0,
    correctFeedbackMs: 2200,
    incorrectFeedbackMs: 3600,
    transitionSec: 0.35,
  },
  questions: [
    {
      id: "q1",
      question: "Kai kažkas nepavyksta arba kažką pridirbi, kas pasigirsta?",
      answers: [
        { id: "q1-a", text: "UUPS" },
        { id: "q1-b", text: "Aaandriauuu, ateik!" },
        { id: "q1-c", text: "Reikia pasakyt Gabrielei" },
      ],
      correctAnswerId: "q1-a",
      enabled: true,
      feedbackCorrect: "Aišku kaip diena. UPS. Klasika. ✅",
      feedbackIncorrect: "Žinom, kad būna taip, bet ne šį kartą. 😏",
    },
    {
      id: "q2",
      question: "Cezario salotos su vištiena. Koks padažas?",
      answers: [
        { id: "q2-a", text: "Be padažo" },
        { id: "q2-b", text: "Baltas padažas" },
        { id: "q2-c", text: "Actinis skaidrus padažas" },
      ],
      correctAnswerId: "q2-b",
      enabled: true,
      feedbackCorrect: "Baltas. Kaip ir turi būti. 🥗",
    },
    {
      id: "q3",
      question: "Kur dėti XXL spaudos užsakymus?",
      answers: [
        { id: "q3-a", text: "Tuščiais folderiais perduoti Andriui užsakymus." },
        { id: "q3-b", text: "Dėti prie Noritsu foto spaudos." },
        { id: "q3-c", text: "Į plačiaformatės spaudos vietą padėti." },
      ],
      correctAnswerId: ["q3-a", "q3-b", "q3-c"],
      enabled: true,
      feedbackCorrect: {
        "q3-a": "Va čia tikroji Paulina! 😈",
        "q3-b": "Va čia tikroji Paulina! 😈",
        "q3-c": "Teoriškai taip, praktiškai ne, bet čia Paulina xD 😂",
      },
    },
  ] as VerificationQuestion[],
};
