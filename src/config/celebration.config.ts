/** Trust animation, disco and music settings. All durations are in milliseconds. */
export const celebrationConfig = {
  /** Playful trust animation phrases – edit text or duration freely. */
  trustPhrases: [
    { text: "Paulina2002 xDDDDD", durationMs: 2400 },
    { text: "Tikriname, ar čia ne Gabrielė su svetimu el. paštu.", durationMs: 2900 },
    { text: "Ar čia tikrai Paulina2002 xDDDDD", durationMs: 2300 },
    { text: "Identifikuotas retas egzempliorius.", durationMs: 2200 },
    { text: "Jūsų sprindis buvo sėkmingai išmatuotas.", durationMs: 2400 },
    { text: "Juokauju, geras tas EMAIL! ❤️", durationMs: 2300 },
  ],
  trustPhraseTransitionMs: 350,
  disco: {
    durationMs: 11000,
    title: "PARTY TIME",
    subtitle: "Paulina2002 in da house",
    emojis: ["🪩", "🎉", "💃", "🕺", "🔥", "✨", "🎶", "🥳", "💖", "🍾"],
    bigEmojiIntervalMs: 650,
    colors: ["#ff2e93", "#ff8a00", "#a855f7", "#22d3ee", "#facc15", "#34d399"],
    confettiIntervalMs: 900,
  },
  /** Screen goes dark after disco, music stops abruptly. */
  blackoutMs: 1400,
  music: {
    /** Optional MP3 (e.g. "/audio/party.mp3" in /public). Empty = WebAudio synth. */
    musicUrl: "",
    volume: 0.5,
    bpm: 124,
    /** Chord roots (MIDI) – one per bar. */
    progression: [57, 53, 48, 55],
  },
};
