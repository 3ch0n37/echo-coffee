'use client'

interface ToggleProps {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
}

export function Toggle({ checked, onChange, label }: ToggleProps) {
  return (
    <button type="button" onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between rounded-2xl bg-white/70 border border-crust px-4 py-3">
      <span className="text-[15px] text-ink">{label}</span>
      <span className={`relative h-6 w-10 rounded-full transition ${checked ? 'bg-espresso' : 'bg-crust'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-cream shadow transition-all ${checked ? 'left-[18px]' : 'left-0.5'}`}/>
      </span>
    </button>
  )
}
