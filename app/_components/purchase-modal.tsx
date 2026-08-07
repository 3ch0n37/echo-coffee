'use client'

import { useState } from 'react'
import { Sheet } from './sheet'
import { Field, inputCx } from './field'
import { useSettings } from './settings'
import { today, fmtDate, fmtWeight } from '../_lib/formatters'
import { currencySymbol } from '../_lib/settings'
import type { CoffeeEvent } from '../_lib/types'

interface PurchaseModalProps {
  open: boolean
  onClose: () => void
  onSave: (ev: Omit<CoffeeEvent, 'id'>) => void
  lastPurchase: CoffeeEvent | undefined
  storageG: number
  capacityG: number
}

const BAG_PRESETS = [250, 500, 1000]

export function PurchaseModal({ open, onClose, onSave, lastPurchase, storageG, capacityG }: PurchaseModalProps) {
  const { settings } = useSettings()
  const [date, setDate]     = useState(today())
  const [grams, setGrams]   = useState('1000')
  const [price, setPrice]   = useState('')
  const [brand, setBrand]   = useState('')

  const g = Math.max(0, Math.round(parseFloat(grams) || 0))
  const refills = capacityG > 0 ? Math.floor(g / capacityG) : 0

  const submit = () => {
    const ev: Omit<CoffeeEvent, 'id'> = {
      type: 'purchase',
      at: new Date(date + 'T' + new Date().toTimeString().slice(0, 8)).toISOString(),
      amountG: g,
      priceUsd: parseFloat(price) || 0,
    }
    if (brand.trim()) ev.brand = brand.trim()
    onSave(ev)
  }

  const subtitle = lastPurchase
    ? `last bought · ${fmtDate(lastPurchase.at)} · ${lastPurchase.amountG != null ? fmtWeight(lastPurchase.amountG) : '—'}`
    : 'first bag — welcome'

  return (
    <Sheet open={open} onClose={onClose} title="buy beans" subtitle={subtitle}>
      <div className="space-y-4">
        <Field label="date bought">
          <input type="date" className={inputCx + ' tabular-nums'} value={date} onChange={e => setDate(e.target.value)}/>
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="bag size">
            <div className="relative">
              <input type="number" inputMode="numeric" step="50" min="0" value={grams}
                onChange={e => setGrams(e.target.value)}
                className={inputCx + ' tabular-nums pr-10'} placeholder="1000"/>
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-mute text-[13px] font-mono">g</span>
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

        <div className="flex flex-wrap gap-1.5">
          {BAG_PRESETS.map(b => (
            <button key={b} type="button" onClick={() => setGrams(String(b))}
              className={`rounded-full px-3 py-1.5 text-[12px] transition
                ${g === b ? 'bg-espresso text-cream' : 'bg-parch text-ink2 hover:bg-crust'}`}>
              {fmtWeight(b)}
            </button>
          ))}
        </div>

        <Field label="brand / origin (optional)">
          <input value={brand} onChange={e => setBrand(e.target.value)} className={inputCx} placeholder="e.g. Stumptown Hair Bender"/>
        </Field>

        <div className="rounded-2xl bg-parch border border-crust px-4 py-3 text-[12px] text-mute">
          goes to storage — {fmtWeight(storageG)} there now, {fmtWeight(storageG + g)} after.
          {refills > 0 && <> that&apos;s ~{refills} hopper refill{refills === 1 ? '' : 's'} from this bag.</>}
        </div>

        <div className="grid grid-cols-[1fr_auto] gap-2.5 pt-2">
          <button onClick={submit} disabled={g <= 0}
            className="rounded-2xl bg-espresso text-cream py-3.5 text-[15px] font-medium hover:bg-ink2 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[.99] transition">
            confirm
          </button>
          <button onClick={onClose}
            className="rounded-2xl border border-crust bg-white/40 px-6 py-3.5 text-[15px] text-ink2 hover:bg-white">
            cancel
          </button>
        </div>
      </div>
    </Sheet>
  )
}
