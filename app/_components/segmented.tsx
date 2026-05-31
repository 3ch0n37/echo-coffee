'use client'

import type { ReactNode } from 'react'

export interface SegmentedOption {
  value: string
  label: string
  icon?: ReactNode
}

interface SegmentedProps {
  options: SegmentedOption[]
  value: string
  onChange: (v: string) => void
}

export function Segmented({ options, value, onChange }: SegmentedProps) {
  return (
    <div className="flex gap-1.5 rounded-2xl bg-parch p-1.5">
      {options.map(o => (
        <button key={o.value} onClick={() => onChange(o.value)}
          className={`flex-1 flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-[14px] transition
            ${value === o.value ? 'bg-cream text-espresso shadow-card' : 'text-mute hover:text-ink2'}`}>
          {o.icon}{o.label}
        </button>
      ))}
    </div>
  )
}
