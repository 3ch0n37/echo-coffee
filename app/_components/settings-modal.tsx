'use client'

import { Sheet } from './sheet'
import { Field, inputCx } from './field'
import { Segmented } from './segmented'
import { useSettings } from './settings'
import { CURRENCIES, type CurrencyCode, type TimeFormat } from '../_lib/settings'

interface SettingsModalProps {
  open: boolean
  onClose: () => void
}

const SHOT_PRESETS = [16, 18, 20]
const HOPPER_PRESETS = [150, 250, 350]

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const { settings, update } = useSettings()

  return (
    <Sheet open={open} onClose={onClose} title="settings" subtitle="how things look around here">
      <div className="space-y-5">
        <Field label="currency">
          <Segmented
            value={settings.currency}
            onChange={v => update({ currency: v as CurrencyCode })}
            options={(Object.keys(CURRENCIES) as CurrencyCode[]).map(code => ({
              value: code,
              label: `${CURRENCIES[code].symbol} ${code}`,
            }))}
          />
        </Field>

        <Field label="time format">
          <Segmented
            value={settings.timeFormat}
            onChange={v => update({ timeFormat: v as TimeFormat })}
            options={[
              { value: '24h', label: '24-hour' },
              { value: '12h', label: '12-hour' },
            ]}
          />
        </Field>

        <Field label="espresso shot" hint="grams of coffee per pull — drains the hopper">
          <div className="relative">
            <input
              type="number" inputMode="numeric" step="1" min="1"
              value={settings.shotGrams}
              onChange={e => {
                const n = Math.round(parseFloat(e.target.value))
                if (Number.isFinite(n) && n > 0) update({ shotGrams: n })
              }}
              className={inputCx + ' tabular-nums pr-10'} placeholder="18"/>
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-mute text-[13px] font-mono">g</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {SHOT_PRESETS.map(g => (
              <button key={g} type="button" onClick={() => update({ shotGrams: g })}
                className={`rounded-full px-3 py-1.5 text-[12px] transition
                  ${settings.shotGrams === g ? 'bg-espresso text-cream' : 'bg-parch text-ink2 hover:bg-crust'}`}>
                {g}g
              </button>
            ))}
          </div>
        </Field>

        <Field label="hopper size" hint="how much your grinder holds — a bag refills it this much at a time">
          <div className="relative">
            <input
              type="number" inputMode="numeric" step="10" min="1"
              value={settings.hopperGrams}
              onChange={e => {
                const n = Math.round(parseFloat(e.target.value))
                if (Number.isFinite(n) && n > 0) update({ hopperGrams: n })
              }}
              className={inputCx + ' tabular-nums pr-10'} placeholder="250"/>
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-mute text-[13px] font-mono">g</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {HOPPER_PRESETS.map(g => (
              <button key={g} type="button" onClick={() => update({ hopperGrams: g })}
                className={`rounded-full px-3 py-1.5 text-[12px] transition
                  ${settings.hopperGrams === g ? 'bg-espresso text-cream' : 'bg-parch text-ink2 hover:bg-crust'}`}>
                {g}g
              </button>
            ))}
          </div>
        </Field>

        <button onClick={onClose}
          className="w-full rounded-2xl bg-espresso text-cream py-3.5 text-[15px] font-medium hover:bg-ink2 active:scale-[.99] transition">
          done
        </button>
      </div>
    </Sheet>
  )
}
