'use client'

import { useState, useRef, useCallback, useContext, createContext, type ReactNode } from 'react'
import { Check } from '../_icons'
import type { ToastFn } from '../_lib/types'

interface ToastState { msg: string; kind: 'success' | 'error' }

const ToastCtx = createContext<ToastFn | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const push = useCallback<ToastFn>((msg, opts = {}) => {
    setToast({ msg, kind: opts.kind ?? 'success' })
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setToast(null), opts.duration ?? 2400)
  }, [])

  return (
    <ToastCtx.Provider value={push}>
      {children}
      {toast && (
        <div className="pointer-events-none absolute top-3 inset-x-0 flex justify-center z-[60] animate-toast">
          <div className={`pointer-events-auto flex items-center gap-2 rounded-full px-4 py-2 text-sm shadow-card
            ${toast.kind === 'success' ? 'bg-espresso text-cream' : 'bg-ruby text-cream'}`}>
            {toast.kind === 'success' && <Check className="w-4 h-4"/>}
            <span>{toast.msg}</span>
          </div>
        </div>
      )}
    </ToastCtx.Provider>
  )
}

export function useToast(): ToastFn {
  const ctx = useContext(ToastCtx)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
