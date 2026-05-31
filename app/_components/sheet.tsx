'use client'

import type { ReactNode } from 'react'
import { Close } from '../_icons'

interface SheetProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: ReactNode
}

export function Sheet({ open, onClose, title, subtitle, children }: SheetProps) {
  if (!open) return null
  return (
    <div className="absolute inset-0 z-50">
      <div className="absolute inset-0 bg-espresso/40 backdrop-blur-[2px] animate-fade" onClick={onClose}/>
      <div className="absolute inset-x-0 bottom-0 bg-cream rounded-t-[28px] shadow-sheet animate-sheet max-h-[88%] overflow-hidden flex flex-col">
        <div className="pt-2 pb-1 grid place-items-center">
          <div className="h-1.5 w-10 rounded-full bg-crust"/>
        </div>
        <div className="px-6 pt-2 pb-3 flex items-start justify-between">
          <div>
            <div className="font-serif-it text-[28px] leading-none text-espresso">{title}</div>
            {subtitle && <div className="text-[12px] text-mute mt-1.5">{subtitle}</div>}
          </div>
          <button onClick={onClose} className="-mr-1 h-9 w-9 grid place-items-center rounded-full text-ink2 hover:bg-parch active:bg-crust">
            <Close className="w-4 h-4"/>
          </button>
        </div>
        <div className="px-6 pb-8 pt-2 overflow-y-auto no-scrollbar">{children}</div>
      </div>
    </div>
  )
}
