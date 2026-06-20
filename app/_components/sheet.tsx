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
    <div className="fixed inset-0 z-50">
      <div className="fixed inset-0 bg-espresso/40 backdrop-blur-[2px] animate-fade" onClick={onClose}/>
      <div className="fixed inset-x-0 bottom-0 md:inset-0 flex md:items-center md:justify-center md:p-6">
        <div className="w-full md:max-w-md bg-cream rounded-t-[28px] md:rounded-[28px] shadow-sheet animate-sheet max-h-[88%] md:max-h-[85vh] overflow-hidden flex flex-col">
          <div className="pt-2 pb-1 grid place-items-center md:hidden">
            <div className="h-1.5 w-10 rounded-full bg-crust"/>
          </div>
          <div className="px-6 pt-4 md:pt-5 pb-3 flex items-start justify-between">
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
    </div>
  )
}
