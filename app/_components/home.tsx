'use client'

import { Cup, Bag, Coin, Bars, Plus, Gear } from '../_icons'
import { HopperGauge } from './hopper-gauge'
import { ActivityRow } from './activity-row'
import { useSettings } from './settings'
import { relTime, fmtWeight } from '../_lib/formatters'
import type { DerivedState } from '../_lib/types'

interface HomeProps {
  derived: DerivedState
  onAction: (action: 'refill' | 'cafe' | 'purchase') => void
  onShot: () => void
  onStats: () => void
  onSettings: () => void
  lastShotKey: number
}

export function Home({ derived, onAction, onShot, onStats, onSettings, lastShotKey }: HomeProps) {
  const { hopperG, hopperCapacityG, hopperPct, storageG, refillsLeft, shotsToday, lastRefill, sorted } = derived
  const { settings } = useSettings()
  const shotsLeft = Math.floor(hopperG / settings.shotGrams)
  const recent = sorted.slice(0, 4)

  return (
    <div className="min-h-dvh flex flex-col lg:items-center">
      <div className="w-full lg:max-w-6xl flex flex-col lg:flex-row lg:gap-8 lg:px-8 lg:py-10 flex-1">

        <div className="lg:max-w-md lg:shrink-0 flex flex-col">
          <div className="px-6 pt-5 pb-3 lg:px-0 lg:pt-0 flex items-center justify-between">
            <div>
              <div className="text-[11px] uppercase tracking-[0.18em] text-mute">
                {new Date().toLocaleDateString('en-US', { weekday: 'long' })}
              </div>
              <div className="font-serif-it text-[26px] lg:text-[32px] text-espresso leading-tight">good morning</div>
            </div>
            <div className="flex items-center gap-2">
              <div className="text-right">
                <div className="font-mono text-[11px] text-mute uppercase tracking-wider">today</div>
                <div className="font-mono text-[15px] text-ink2 tabular-nums">
                  {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </div>
              </div>
              <button onClick={onSettings} aria-label="settings"
                className="h-9 w-9 grid place-items-center rounded-full text-ink2 hover:bg-parch active:bg-crust transition">
                <Gear className="w-5 h-5"/>
              </button>
            </div>
          </div>

          <div className="mx-5 lg:mx-0 rounded-[28px] bg-cream border border-crust shadow-card px-5 pt-5 pb-4 relative overflow-hidden">
            <div className="absolute top-4 right-4 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-mute">
              {lastRefill
                ? <><span>refilled</span><span className="font-mono tabular-nums text-ink2">{relTime(lastRefill.at)}</span></>
                : 'no refill yet'}
            </div>
            <div className="flex items-center gap-4">
              <HopperGauge pct={hopperPct} hopperG={hopperG} capacityG={hopperCapacityG} shotsLeft={shotsLeft}/>
              <div className="flex-1 min-w-0">
                <div className="text-[11px] uppercase tracking-[0.16em] text-mute">today</div>
                <div className="font-serif-it text-[56px] leading-none text-espresso tabular-nums">{shotsToday}</div>
                <div className="text-[12px] text-mute mt-0.5">shot{shotsToday === 1 ? '' : 's'} pulled</div>
                <div className="mt-3 flex items-center gap-1.5">
                  {Array.from({ length: Math.max(5, shotsToday) }).map((_, i) => (
                    <span key={i} className={`h-2.5 w-2.5 rounded-full ${i < shotsToday ? 'bg-espresso' : 'bg-crust'}`}/>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-crust flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-[0.16em] text-mute">in storage</div>
                <div className="font-mono text-[15px] text-ink2 tabular-nums mt-0.5 truncate">
                  {fmtWeight(storageG)}
                  <span className="text-mute"> · ~{refillsLeft} refill{refillsLeft === 1 ? '' : 's'}</span>
                </div>
              </div>
              <button onClick={() => onAction('purchase')}
                className="shrink-0 flex items-center gap-1.5 rounded-full border border-crust bg-parch px-3.5 py-2 text-[12px] text-ink2 hover:bg-crust active:scale-[.98] transition">
                <Plus className="w-3.5 h-3.5"/>
                buy beans
              </button>
            </div>
          </div>

          <div className="px-5 lg:px-0 pt-4">
            <button
              key={lastShotKey}
              onClick={onShot}
              className="group relative w-full overflow-hidden rounded-[24px] bg-espresso text-cream py-5 px-6 flex items-center gap-4 hover:bg-ink2 active:scale-[.995] transition">
              <div className="relative h-12 w-12 grid place-items-center rounded-full bg-cream/10 text-cream">
                <Cup className="w-6 h-6"/>
                <svg className="steam absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 text-cream/60"
                  viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                  <path d="M10 14c0-2 2-2 2-4"/>
                  <path d="M14 14c0-2 2-2 2-4"/>
                  <path d="M6 14c0-2 2-2 2-4"/>
                </svg>
              </div>
              <div className="flex-1 text-left">
                <div className="font-serif-it text-[26px] leading-none">
                  espresso <span className="opacity-70">@ home</span>
                </div>
                <div className="text-[12px] text-cream/60 mt-1.5">tap to log a shot · {settings.shotGrams}g per pull</div>
              </div>
              <Plus className="w-5 h-5 text-cream/70 group-active:rotate-90 transition"/>
            </button>
          </div>

          <div className="px-5 lg:px-0 pt-3 grid grid-cols-2 gap-3">
            <button onClick={() => onAction('refill')}
              className="rounded-[20px] bg-cream border border-crust shadow-card px-4 py-4 text-left hover:bg-white transition">
              <Bag className="w-5 h-5 text-caramel"/>
              <div className="font-serif-it text-[20px] text-espresso leading-none mt-2">refill hopper</div>
              <div className="text-[11px] text-mute mt-1">storage → hopper</div>
            </button>
            <button onClick={() => onAction('cafe')}
              className="rounded-[20px] bg-cream border border-crust shadow-card px-4 py-4 text-left hover:bg-white transition">
              <Coin className="w-5 h-5 text-caramel"/>
              <div className="font-serif-it text-[20px] text-espresso leading-none mt-2">espresso $</div>
              <div className="text-[11px] text-mute mt-1">a coffee bought out</div>
            </button>
          </div>
        </div>

        <div className="px-5 lg:px-0 pt-5 pb-5 lg:pt-0 lg:pb-0 flex-1 min-h-0 flex flex-col">
          <div className="flex items-end justify-between">
            <div className="text-[11px] uppercase tracking-[0.18em] text-mute">recent</div>
            <button onClick={onStats} className="flex items-center gap-1.5 text-[12px] text-ink2 hover:text-espresso">
              <Bars className="w-3.5 h-3.5"/>
              statistics
            </button>
          </div>
          <div className="mt-1 divide-y divide-crust/70 lg:bg-cream lg:border lg:border-crust lg:shadow-card lg:rounded-[20px] lg:px-5 lg:mt-3">
            {recent.length === 0 && (
              <div className="py-4 text-[13px] text-mute">no activity yet — pull your first shot.</div>
            )}
            {recent.map(e => <ActivityRow key={e.id} ev={e}/>)}
          </div>
        </div>

      </div>
    </div>
  )
}
