export const today = (): string => new Date().toISOString().slice(0, 10)
export const nowIso = (): string => new Date().toISOString()

export function relTime(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000
  if (diff < 60)    return 'just now'
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  const days = Math.floor(diff / 86400)
  if (days < 7) return `${days}d ago`
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export const fmtMoney = (n: number): string => `$${n.toFixed(2)}`
export const fmtKg    = (n: number): string => `${n.toFixed(2)} kg`
export const fmtDate  = (iso: string): string =>
  new Date(iso).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
