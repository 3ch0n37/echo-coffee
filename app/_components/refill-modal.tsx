'use client'

import { useState, useEffect } from 'react'
import { Sheet } from './sheet'
import { Field, inputCx } from './field'
import { Toggle } from './toggle'
import { useSettings } from './settings'
import { today, fmtDate, fmtKg } from '../_lib/formatters'
import { currencySymbol } from '../_lib/settings'
import type { CoffeeEvent } from '../_lib/types'

interface RefillModalProps {
  open: boolean
  onClose: () => void
  onSave: (ev: Omit<CoffeeEvent, 'id'>) => void
  lastRefill: CoffeeEvent | undefined
}

export function RefillModal({ open, onClose, onSave, lastRefill }: RefillModalProps) {
  const { settings } = useSettings()
  const [date, setDate]     = useState(today())
  const [bought, setBought] = useState(true)
  const [amount, setAmount] = useState('1.00')
  const [price, setPrice]   = useState('28.00')
  const [brand, setBrand]   = useState('')

  useEffect(() => {
    if (open) { setDate(today()); setBought(true); setAmount('1.00'); setPrice('28.00'); setBrand('') }
  }, [open])

  const submit = () => {
    const ev: Omit<CoffeeEvent, 'id'> = {
      type: 'refill',
      at: new Date(date + 'T' + new Date().toTimeString().slice(0, 8)).toISOString(),
    }
    if (bought) {
      ev.amountKg = parseFloat(amount) || 0
      ev.priceUsd = parseFloat(price) || 0
      if (brand.trim()) ev.brand = brand.trim()
    }
    onSave(ev)
  }

  const clear = () => { setDate(today()); setBought(false); setAmount(''); setPrice(''); setBrand('') }

  const subtitle = lastRefill
    ? `last refill · ${fmtDate(lastRefill.at)} · ${lastRefill.amountKg ? fmtKg(lastRefill.amountKg) : '—'}`
    : 'first refill — welcome'

  return (
    <Sheet open={open} onClose={onClose} title="coffee refill" subtitle={subtitle}>
      <div className="space-y-4">
        <Field label="date filled">
          <input type="date" className={inputCx + ' tabular-nums'} value={date} onChange={e => setDate(e.target.value)}/>
        </Field>

        <Toggle checked={bought} onChange={setBought} label="I bought new coffee"/>

        {bought && (
          <div className="space-y-4 animate-fade">
            <div className="grid grid-cols-2 gap-3">
              <Field label="amount">
                <div className="relative">
                  <input type="number" inputMode="decimal" step="0.05" min="0" value={amount}
                    onChange={e => setAmount(e.target.value)}
                    className={inputCx + ' tabular-nums pr-10'} placeholder="1.00"/>
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-mute text-[13px] font-mono">kg</span>
                </div>
              </Field>
              <Field label="price">
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-mute text-[15px]">{currencySymbol(settings.currency)}</span>
                  <input type="number" inputMode="decimal" step="0.01" min="0" value={price}
                    onChange={e => setPrice(e.target.value)}
                    className={inputCx + ' tabular-nums pl-8'} placeholder="0.00"/>
                </div>
              </Field>
            </div>
            <Field label="brand / origin (optional)">
              <input value={brand} onChange={e => setBrand(e.target.value)} className={inputCx} placeholder="e.g. Stumptown Hair Bender"/>
            </Field>
          </div>
        )}

        <div className="grid grid-cols-[1fr_auto] gap-2.5 pt-2">
          <button onClick={submit}
            className="rounded-2xl bg-espresso text-cream py-3.5 text-[15px] font-medium hover:bg-ink2 active:scale-[.99] transition">
            confirm
          </button>
          <button onClick={clear}
            className="rounded-2xl border border-crust bg-white/40 px-6 py-3.5 text-[15px] text-ink2 hover:bg-white">
            clear
          </button>
        </div>
      </div>
    </Sheet>
  )
}
