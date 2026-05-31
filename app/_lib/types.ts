export interface CoffeeEvent {
  id: string
  type: 'shot' | 'refill' | 'cafe'
  at: string
  amountKg?: number
  priceUsd?: number
  brand?: string
  place?: string
}

export interface AppState {
  events: CoffeeEvent[]
}

export interface DayData {
  label: string
  date: string
  count: number
}

export interface DerivedState {
  sorted: CoffeeEvent[]
  lastRefill: CoffeeEvent | undefined
  shotsSinceRefill: number
  consumedKg: number
  bagKg: number
  remainingKg: number
  remainingPct: number
  shotsToday: number
  shotsWeek: number
  cafeWeekSpend: number
  cafeMonthSpend: number
  days: DayData[]
}

export type ToastFn = (msg: string, opts?: { kind?: 'success' | 'error'; duration?: number }) => void
