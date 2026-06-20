import { SHOT_KG } from './constants'
import type { CoffeeEvent, DayData, DerivedState } from './types'

// SHOT_KG is the fallback when no per-user shot size is provided.

const startOfToday  = (): number => { const d = new Date(); d.setHours(0,0,0,0); return d.getTime() }
const startOfWeek   = (): number => { const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()-6);  return d.getTime() }
const startOfMonth  = (): number => { const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()-29); return d.getTime() }

export function computeDerived(events: CoffeeEvent[], shotKg: number = SHOT_KG): DerivedState {
  const sorted = [...events].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
  const lastRefill = sorted.find(e => e.type === 'refill')
  const shotsSinceRefill = lastRefill
    ? sorted.filter(e => e.type === 'shot' && new Date(e.at) >= new Date(lastRefill.at)).length
    : sorted.filter(e => e.type === 'shot').length
  const consumedKg   = shotsSinceRefill * shotKg
  const bagKg        = lastRefill?.amountKg ?? 1.0
  const remainingKg  = Math.max(0, bagKg - consumedKg)
  const remainingPct = bagKg > 0 ? Math.max(0, Math.min(1, remainingKg / bagKg)) : 0
  const shotsToday   = sorted.filter(e => e.type === 'shot' && new Date(e.at).getTime() >= startOfToday()).length
  const shotsWeek    = sorted.filter(e => e.type === 'shot' && new Date(e.at).getTime() >= startOfWeek()).length
  const cafeWeekSpend  = sorted.filter(e => e.type === 'cafe' && new Date(e.at).getTime() >= startOfWeek()).reduce((a, e) => a + (e.priceUsd ?? 0), 0)
  const cafeMonthSpend = sorted.filter(e => e.type === 'cafe' && new Date(e.at).getTime() >= startOfMonth()).reduce((a, e) => a + (e.priceUsd ?? 0), 0)

  const days: DayData[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()-i)
    const next = d.getTime() + 24*3600*1000
    const count = sorted.filter(e => e.type === 'shot' && new Date(e.at).getTime() >= d.getTime() && new Date(e.at).getTime() < next).length
    days.push({
      label: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
      date: d.toISOString(),
      count,
    })
  }

  return { sorted, lastRefill, shotsSinceRefill, consumedKg, bagKg, remainingKg, remainingPct, shotsToday, shotsWeek, cafeWeekSpend, cafeMonthSpend, days }
}
