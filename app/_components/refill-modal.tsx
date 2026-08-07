'use client'

import { useState } from 'react'
import { Sheet } from './sheet'
import { Field, inputCx } from './field'
import { today, fmtDate, fmtG, fmtWeight } from '../_lib/formatters'
import type { CoffeeEvent } from '../_lib/types'

interface RefillModalProps {
  open: boolean
  onClose: () => void
  onSave: (ev: Omit<CoffeeEvent, 'id'>) => void
  lastRefill: CoffeeEvent | undefined
  hopperG: number
  capacityG: number
  storageG: number
}

export function RefillModal({ open, onClose, onSave, lastRefill, hopperG, capacityG, storageG }: RefillModalProps) {
  // What it takes to top the hopper right up — capped by what's actually in
  // storage, unless storage is empty (nothing bought yet), in which case a full
  // hopper is still the sensible suggestion.
  const room      = Math.max(0, capacityG - hopperG)
  const suggested = storageG > 0 ? Math.min(room, storageG) : room

  const [date, setDate]   = useState(today())
  const [grams, setGrams] = useState(String(suggested))

  const submit = () => {
    onSave({
      type: 'refill',
      at: new Date(date + 'T' + new Date().toTimeString().slice(0, 8)).toISOString(),
      amountG: Math.max(0, Math.round(parseFloat(grams) || 0)),
    })
  }

  const subtitle = lastRefill
    ? `last refill · ${fmtDate(lastRefill.at)} · ${lastRefill.amountG != null ? fmtG(lastRefill.amountG) : '—'}`
    : 'first refill — welcome'

  return (
    <Sheet open={open} onClose={onClose} title="refill hopper" subtitle={subtitle}>
      <div className="space-y-4">
        <div className="rounded-2xl bg-parch border border-crust px-4 py-3 grid grid-cols-2 gap-3">
          <div>
            <div className="text-[10px] uppercase tracking-[0.16em] text-mute">in hopper</div>
            <div className="font-mono text-[15px] text-ink2 tabular-nums mt-0.5">
              {hopperG} <span className="text-mute">/ {capacityG} g</span>
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-[0.16em] text-mute">in storage</div>
            <div className="font-mono text-[15px] text-ink2 tabular-nums mt-0.5">{fmtWeight(storageG)}</div>
          </div>
        </div>

        <Field label="date filled">
          <input type="date" className={inputCx + ' tabular-nums'} value={date} onChange={e => setDate(e.target.value)}/>
        </Field>

        <Field label="amount moved into the hopper" hint={`${suggested} g fills it to the top`}>
          <div className="relative">
            <input type="number" inputMode="numeric" step="10" min="0" value={grams}
              onChange={e => setGrams(e.target.value)}
              className={inputCx + ' tabular-nums pr-10'} placeholder={String(suggested)}/>
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-mute text-[13px] font-mono">g</span>
          </div>
        </Field>

        {storageG <= 0 && (
          <div className="text-[12px] text-caramel">
            storage is empty — log a bean purchase so refills have something to draw from.
          </div>
        )}

        <div className="grid grid-cols-[1fr_auto] gap-2.5 pt-2">
          <button onClick={submit}
            className="rounded-2xl bg-espresso text-cream py-3.5 text-[15px] font-medium hover:bg-ink2 active:scale-[.99] transition">
            confirm
          </button>
          <button onClick={() => { setDate(today()); setGrams(String(suggested)) }}
            className="rounded-2xl border border-crust bg-white/40 px-6 py-3.5 text-[15px] text-ink2 hover:bg-white">
            reset
          </button>
        </div>
      </div>
    </Sheet>
  )
}
