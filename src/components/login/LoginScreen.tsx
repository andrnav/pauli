import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { ArrowLeft, Delete, Lock, Mail } from "lucide-react";
import { loginConfig } from "@/config/login.config";
import { isEmailShapeValid, verifyEmail, verifyPin } from "@/lib/auth";
import { partyAudio } from "@/lib/audio";
import { useAppStore } from "@/store/useAppStore";

const T = loginConfig.texts;

export default function LoginScreen() {
  const setStage = useAppStore((s) => s.setStage);
  const [step, setStep] = useState<"email" | "pin">("email");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pin, setPin] = useState("");
  const controls = useAnimationControls();
  const shakeNow = useCallback(() => { void controls.start({ x: [0, -12, 12, -8, 8, 0], transition: { duration: loginConfig.errorShakeMs / 1000 } }); }, [controls]);
  const pinRef = useRef("");
  pinRef.current = pin;
  const busyRef = useRef(false);

  const submitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!isEmailShapeValid(email)) return setError(T.invalidEmailFormat);
    setBusy(true);
    const ok = await verifyEmail(email);
    setBusy(false);
    if (!ok) {
      shakeNow();
      return setError(T.emailError);
    }
    setPin("");
    setStep("pin");
  };

  const finishPin = useCallback(
    async (value: string) => {
      if (busyRef.current) return;
      busyRef.current = true;
      const ok = await verifyPin(email, value);
      busyRef.current = false;
      if (ok) {
        setStage("trust");
      } else {
        shakeNow();
        setError(T.pinError);
        setTimeout(() => setPin(""), loginConfig.errorShakeMs / 2);
      }
    },
    [email, setStage, shakeNow]
  );

  const pushDigit = useCallback(
    (d: string) => {
      partyAudio.unlock(); // user gesture: allows music later
      setError("");
      const cur = pinRef.current;
      if (cur.length >= loginConfig.pinLength || busyRef.current) return;
      const next = cur + d;
      setPin(next);
      if (next.length === loginConfig.pinLength) setTimeout(() => finishPin(next), 180);
    },
    [finishPin]
  );

  const backspace = useCallback(() => { setError(""); setPin((p) => p.slice(0, -1)); }, []);
  const clear = useCallback(() => { setError(""); setPin(""); }, []);

  useEffect(() => {
    if (step !== "pin") return;
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) pushDigit(e.key);
      else if (e.key === "Backspace") backspace();
      else if (e.key === "Escape") clear();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, pushDigit, backspace, clear]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-50 to-slate-100 px-4 py-8">
      <motion.div
        animate={controls}
        className="w-full max-w-sm rounded-3xl bg-white p-7 shadow-[0_20px_60px_-20px_rgba(15,23,42,0.25)] border border-slate-200"
      >
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white">
          <Lock size={22} />
        </div>

        <AnimatePresence mode="wait">
          {step === "email" ? (
            <motion.form
              key="email"
              onSubmit={submitEmail}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-4"
            >
              <div className="text-center">
                <h1 className="text-2xl font-bold text-slate-900">{T.title}</h1>
                <p className="mt-1 text-sm text-slate-500">{T.subtitle}</p>
              </div>
              <label className="block">
                <span className="mb-1 block text-xs font-semibold text-slate-600">{T.emailLabel}</span>
                <div className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 focus-within:border-slate-900 focus-within:ring-2 focus-within:ring-slate-900/10">
                  <Mail size={16} className="text-slate-400" />
                  <input
                    type="email"
                    autoFocus
                    autoComplete="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError(""); }}
                    placeholder={T.emailPlaceholder}
                    className="w-full bg-transparent py-3 text-sm outline-none"
                  />
                </div>
              </label>
              {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
              <button type="submit" disabled={busy || !email} className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-40">
                {busy ? "…" : T.continue}
              </button>
              <div className="text-center">
                <button type="button" onClick={() => setShowHint((v) => !v)} className="text-xs font-medium text-slate-500 underline-offset-2 hover:underline">
                  {T.forgot}
                </button>
                <AnimatePresence>
                  {showHint && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-3 overflow-hidden rounded-xl bg-slate-50 p-3 text-left text-xs leading-relaxed text-slate-600"
                    >
                      {T.forgotHint}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </motion.form>
          ) : (
            <motion.div
              key="pin"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-5"
            >
              <div className="text-center">
                <h1 className="text-2xl font-bold text-slate-900">{T.pinTitle}</h1>
                <p className="mt-1 text-sm text-slate-500">{T.pinSubtitle}</p>
              </div>
              <div className="flex justify-center gap-3" aria-label="PIN">
                {Array.from({ length: loginConfig.pinLength }).map((_, i) => (
                  <div
                    key={i}
                    className={`flex h-14 w-12 items-center justify-center rounded-xl border-2 text-2xl font-bold transition ${
                      i === pin.length ? "border-slate-900" : pin[i] ? "border-slate-400 bg-slate-50" : "border-slate-200"
                    }`}
                  >
                    {pin[i] ? "●" : ""}
                  </div>
                ))}
              </div>
              <p className="min-h-5 text-center text-sm text-red-600" role="alert">{error}</p>
              <div className="grid grid-cols-3 gap-2">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
                  <button key={d} onClick={() => pushDigit(d)} className="h-14 rounded-xl bg-slate-100 text-xl font-semibold text-slate-900 transition active:scale-95 hover:bg-slate-200">
                    {d}
                  </button>
                ))}
                <button onClick={clear} className="h-14 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100">{T.clear}</button>
                <button onClick={() => pushDigit("0")} className="h-14 rounded-xl bg-slate-100 text-xl font-semibold text-slate-900 transition active:scale-95 hover:bg-slate-200">0</button>
                <button onClick={backspace} aria-label={T.delete} className="flex h-14 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100">
                  <Delete size={22} />
                </button>
              </div>
              <button onClick={() => { setStep("email"); setError(""); setPin(""); }} className="mx-auto flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800">
                <ArrowLeft size={14} /> {T.back}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
