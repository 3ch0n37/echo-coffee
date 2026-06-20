'use client'

import { useState, useEffect } from 'react'
import { Sheet } from './sheet'
import { Field, inputCx } from './field'
import { Segmented } from './segmented'
import { useSettings } from './settings'
import { Briefcase, Pin } from '../_icons'
import { nowIso } from '../_lib/formatters'
import { currencySymbol } from '../_lib/settings'
import type { CoffeeEvent } from '../_lib/types'

interface CafeModalProps {
  open: boolean
  onClose: () => void
  onSave: (ev: Omit<CoffeeEvent, 'id'>) => void
}

const RECENT_PLACES = ['Verve', 'Blue Bottle', 'Sightglass']

export function CafeModal({ open, onClose, onSave }: CafeModalProps) {
  const { settings } = useSettings()
  const [place, setPlace]             = useState('@ work')
  const [customPlace, setCustomPlace] = useState('')
  const [price, setPrice]             = useState('')

  useEffect(() => {
    if (open) { setPlace('@ work'); setCustomPlace(''); setPrice('') }
  }, [open])

  const submit = () => {
    const finalPlace = place === 'other' ? (customPlace.trim() || 'other') : place
    onSave({ type: 'cafe', at: nowIso(), place: finalPlace, priceUsd: parseFloat(price) || 0 })
  }

  return (
    <Sheet open={open} onClose={onClose} title="espresso $" subtitle="logging a coffee you bought out">
      <div className="space-y-4">
        <Field label="where">
          <Segmented
            value={place}
            onChange={setPlace}
            options={[
              { value: '@ work', label: '@ work', icon: <Briefcase className="w-4 h-4"/> },
              { value: 'other',  label: 'other',  icon: <Pin className="w-4 h-4"/> },
            ]}
          />
        </Field>

        {place === 'other' && (
          <div className="animate-fade space-y-2">
            <input value={customPlace} onChange={e => setCustomPlace(e.target.value)}
              className={inputCx} placeholder="café name" autoFocus/>
            <div className="flex flex-wrap gap-1.5">
              {RECENT_PLACES.map(r => (
                <button key={r} onClick={() => setCustomPlace(r)}
                  className="rounded-full bg-parch px-3 py-1.5 text-[12px] text-ink2 hover:bg-crust">
                  {r}
                </button>
              ))}
            </div>
          </div>
        )}

        <Field label="price">
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-mute text-[18px]">{currencySymbol(settings.currency)}</span>
            <input type="number" inputMode="decimal" step="0.25" min="0" value={price}
              onChange={e => setPrice(e.target.value)}
              className={inputCx + ' tabular-nums pl-8 text-[20px] py-4'} placeholder="0.00"
              autoFocus={place !== 'other'}/>
          </div>
        </Field>

        <div className="grid grid-cols-[1fr_auto] gap-2.5 pt-2">
          <button onClick={submit} disabled={!price}
            className="rounded-2xl bg-espresso text-cream py-3.5 text-[15px] font-medium hover:bg-ink2 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[.99] transition">
            save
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
