export interface CoffeeEvent {
  id: string
  /**
   * purchase — beans bought, added to storage.
   * refill   — beans moved from storage into the grinder hopper (amountG = amount moved).
   * shot     — an espresso pulled at home, drains the hopper.
   * cafe     — a coffee bought out.
   */
  type: 'shot' | 'refill' | 'cafe' | 'purchase'
  at: string
  /** Beans, in whole grams. */
  amountG?: number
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
  lastPurchase: CoffeeEvent | undefined
  shotsSinceRefill: number
  consumedG: number
  totalConsumedG: number
  /** Beans currently in the hopper, in grams. */
  hopperG: number
  hopperCapacityG: number
  /** Hopper fill as a 0–1 ratio, for rendering the gauge. */
  hopperPct: number
  /** Unopened / leftover beans waiting to go into the hopper, in grams. */
  storageG: number
  /** Whole hopper-fills left in storage. */
  refillsLeft: number
  shotsToday: number
  shotsWeek: number
  cafeWeekSpend: number
  cafeMonthSpend: number
  days: DayData[]
}

export type ToastFn = (msg: string, opts?: { kind?: 'success' | 'error'; duration?: number }) => void
