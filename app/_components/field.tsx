import type { ReactNode } from 'react'

export const inputCx = 'w-full rounded-2xl border border-crust bg-white/70 px-4 py-3 text-[16px] text-ink placeholder:text-mute/70 focus:outline-none focus:border-espresso focus:ring-2 focus:ring-espresso/15 transition'

interface FieldProps {
  label: string
  hint?: string
  children: ReactNode
}

export function Field({ label, hint, children }: FieldProps) {
  return (
    <label className="block">
      <div className="text-[11px] uppercase tracking-[0.16em] text-mute mb-1.5">{label}</div>
      {children}
      {hint && <div className="text-[11px] text-mute mt-1.5">{hint}</div>}
    </label>
  )
}
