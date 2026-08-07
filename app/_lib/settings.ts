export type CurrencyCode = 'EUR' | 'USD' | 'GBP'
export type TimeFormat = '24h' | '12h'

export interface Settings {
  currency: CurrencyCode
  timeFormat: TimeFormat
  shotGrams: number
  /** How much the grinder hopper holds, in grams. */
  hopperGrams: number
}

export const CURRENCIES: Record<CurrencyCode, { symbol: string; label: string }> = {
  EUR: { symbol: '€', label: 'euro' },
  USD: { symbol: '$', label: 'dollar' },
  GBP: { symbol: '£', label: 'pound' },
}

export const DEFAULT_SETTINGS: Settings = {
  currency: 'EUR',
  timeFormat: '24h',
  shotGrams: 18,
  hopperGrams: 250,
}

export const SETTINGS_KEY = 'echo-coffee:settings'

export const currencySymbol = (c: CurrencyCode): string => CURRENCIES[c].symbol
