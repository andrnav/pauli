import type { ReactNode } from "react";

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="field-label">{label}</span>
        {hint && <span className="text-[11px] font-medium text-neutral-400">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

export function RangeField({
  label, value, min, max, step = 1, onChange, display,
}: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; display?: string }) {
  return (
    <Field label={label} hint={display ?? String(Math.round(value * 100) / 100)}>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </Field>
  );
}

export function ColorField({ label, value, onChange, presets }: { label: string; value: string; onChange: (v: string) => void; presets: string[] }) {
  return (
    <Field label={label}>
      <div className="flex flex-wrap items-center gap-1.5">
        {presets.map((c) => (
          <button
            key={c}
            onClick={() => onChange(c)}
            aria-label={c}
            className={`h-7 w-7 rounded-full border-2 transition ${value.toLowerCase() === c.toLowerCase() ? "scale-110 border-pink-500" : "border-neutral-200"}`}
            style={{ background: c }}
          />
        ))}
        <label className="relative h-7 w-7 cursor-pointer overflow-hidden rounded-full border-2 border-dashed border-neutral-300" title="Kita spalva" style={{ background: "conic-gradient(red,yellow,lime,aqua,blue,magenta,red)" }}>
          <input type="color" value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#ffffff"} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
        </label>
      </div>
    </Field>
  );
}

export function IconBtn({ children, onClick, label, danger, disabled }: { children: ReactNode; onClick: () => void; label: string; danger?: boolean; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className={`flex h-9 min-w-9 items-center justify-center gap-1 rounded-lg border px-2 text-xs font-semibold transition disabled:opacity-40 ${danger ? "border-red-200 text-red-600 hover:bg-red-50" : "border-neutral-200 text-neutral-700 hover:bg-pink-50"}`}
    >
      {children}
    </button>
  );
}
