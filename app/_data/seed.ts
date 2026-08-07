import type { AppState } from '../_lib/types'

export function seedData(): AppState {
  const now = new Date()
  const d = (offsetDays: number, h: number, m = 0): string => {
    const x = new Date(now)
    x.setDate(x.getDate() - offsetDays)
    x.setHours(h, m, 0, 0)
    return x.toISOString()
  }
  return {
    events: [
      // A 1 kg bag into storage, then hopper-fulls drawn from it over time.
      { id: 'p1',  type: 'purchase', at: d(8, 9, 25),  amountG: 1000,   priceUsd: 28.0, brand: 'house bag' },
      { id: 'r1',  type: 'refill',   at: d(8, 9, 30),  amountG: 250 },
      { id: 's1',  type: 'shot',     at: d(7, 7, 45) },
      { id: 's2',  type: 'shot',     at: d(7, 14, 10) },
      { id: 's3',  type: 'shot',     at: d(6, 8, 5) },
      { id: 'c1',  type: 'cafe',     at: d(6, 13, 0),  place: '@ work', priceUsd: 3.75 },
      { id: 's4',  type: 'shot',     at: d(5, 7, 30) },
      { id: 's5',  type: 'shot',     at: d(4, 8, 0) },
      { id: 'c2',  type: 'cafe',     at: d(4, 16, 20), place: 'Verve',  priceUsd: 5.50 },
      { id: 's6',  type: 'shot',     at: d(3, 7, 50) },
      { id: 's7',  type: 'shot',     at: d(2, 8, 10) },
      { id: 's8',  type: 'shot',     at: d(2, 15, 0) },
      { id: 'r2',  type: 'refill',   at: d(2, 18, 0),  amountG: 144 },
      { id: 'c3',  type: 'cafe',     at: d(1, 10, 30), place: '@ work', priceUsd: 3.75 },
      { id: 's9',  type: 'shot',     at: d(1, 7, 25) },
      { id: 's10', type: 'shot',     at: d(0, 7, 40) },
    ],
  }
}
