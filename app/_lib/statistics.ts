import { HOPPER_G, SHOT_G } from './constants'
import type { CoffeeEvent, DayData, DerivedState } from './types'

// SHOT_G / HOPPER_G are the fallbacks when no per-user sizes are provided.
// Every bean quantity below is whole grams, so the levels stay exact no matter
// how many shots and refills get replayed.

const startOfToday  = (): number => { const d = new Date(); d.setHours(0,0,0,0); return d.getTime() }
const startOfWeek   = (): number => { const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()-6);  return d.getTime() }
const startOfMonth  = (): number => { const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()-29); return d.getTime() }

export function computeDerived(
  events: CoffeeEvent[],
  shotG: number = SHOT_G,
  hopperCapacityG: number = HOPPER_G,
): DerivedState {
  const sorted = [...events].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
  const lastRefill = sorted.find(e => e.type === 'refill')
  const lastPurchase = sorted.find(e => e.type === 'purchase')
  const shotsSinceRefill = lastRefill
    ? sorted.filter(e => e.type === 'shot' && new Date(e.at) >= new Date(lastRefill.at)).length
    : sorted.filter(e => e.type === 'shot').length
  const consumedG      = shotsSinceRefill * shotG
  const totalConsumedG = sorted.filter(e => e.type === 'shot').length * shotG

  // Replay the log oldest-first to get the two levels: a purchase adds to
  // storage, a refill moves beans from storage into the hopper, a shot drains
  // the hopper. Both levels clamp — an unlogged refill leaves the hopper at
  // empty rather than going negative, and the hopper never exceeds its capacity.
  let storageG = 0
  let hopperG  = 0
  for (let i = sorted.length - 1; i >= 0; i--) {
    const e = sorted[i]
    if (e.type === 'purchase') {
      storageG += e.amountG ?? 0
    } else if (e.type === 'refill') {
      const moved = e.amountG ?? Math.min(Math.max(0, hopperCapacityG - hopperG), storageG)
      storageG = Math.max(0, storageG - moved)
      hopperG  = Math.min(hopperCapacityG, hopperG + moved)
    } else if (e.type === 'shot') {
      hopperG = Math.max(0, hopperG - shotG)
    }
  }

  const hopperPct   = hopperCapacityG > 0 ? Math.max(0, Math.min(1, hopperG / hopperCapacityG)) : 0
  const refillsLeft = hopperCapacityG > 0 ? Math.floor(storageG / hopperCapacityG) : 0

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

  return {
    sorted, lastRefill, lastPurchase, shotsSinceRefill, consumedG, totalConsumedG,
    hopperG, hopperCapacityG, hopperPct, storageG, refillsLeft,
    shotsToday, shotsWeek, cafeWeekSpend, cafeMonthSpend, days,
  }
}
