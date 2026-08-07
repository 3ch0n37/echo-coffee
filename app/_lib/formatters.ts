export const today = (): string => new Date().toISOString().slice(0, 10)
export const nowIso = (): string => new Date().toISOString()

export function relTime(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000
  if (diff < 60)    return 'just now'
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  const days = Math.floor(diff / 86400)
  if (days < 7) return `${days}d ago`
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

import { currencySymbol, type CurrencyCode, type TimeFormat } from './settings'

export const fmtMoney = (n: number, currency: CurrencyCode = 'EUR'): string =>
  `${currencySymbol(currency)}${n.toFixed(2)}`
/** Beans in grams, always as grams — for hopper-scale amounts. */
export const fmtG      = (g: number): string => `${g} g`
/** Beans in grams, switching to kg once there's a kilo or more — for bag-scale amounts. */
export const fmtWeight = (g: number): string => (g >= 1000 ? `${(g / 1000).toFixed(2)} kg` : `${g} g`)
export const fmtDate  = (iso: string): string =>
  new Date(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
export const fmtTime  = (iso: string, format: TimeFormat = '24h'): string =>
  new Date(iso).toLocaleTimeString(
    format === '24h' ? 'en-GB' : 'en-US',
    format === '24h'
      ? { hour: '2-digit', minute: '2-digit', hour12: false }
      : { hour: 'numeric', minute: '2-digit', hour12: true },
  )
