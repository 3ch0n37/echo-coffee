'use client'

import {
  useState, useEffect, useMemo, useCallback, useRef,
  createContext, useContext, type ReactNode,
} from 'react'

/* ------------------------------------------------------------------ */
/* Types                                                                 */
/* ------------------------------------------------------------------ */

interface CoffeeEvent {
  id: string
  type: 'shot' | 'refill' | 'cafe'
  at: string
  amountKg?: number
  priceUsd?: number
  brand?: string
  place?: string
}

interface AppState {
  events: CoffeeEvent[]
}

interface DayData {
  label: string
  date: Date
  count: number
}

interface DerivedState {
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

type ToastFn = (msg: string, opts?: { kind?: 'success' | 'error'; duration?: number }) => void

/* ------------------------------------------------------------------ */
/* Constants & helpers                                                   */
/* ------------------------------------------------------------------ */

const STORAGE_KEY = 'coffee-tracker:v1'
const SHOT_KG = 0.018

const today = (): string => new Date().toISOString().slice(0, 10)
const nowIso = (): string => new Date().toISOString()

/* ------------------------------------------------------------------ */
/* Seed data                                                             */
/* ------------------------------------------------------------------ */

function seedData(): AppState {
  const now = new Date()
  const d = (offsetDays: number, h: number, m = 0): string => {
    const x = new Date(now)
    x.setDate(x.getDate() - offsetDays)
    x.setHours(h, m, 0, 0)
    return x.toISOString()
  }
  return {
    events: [
      { id: 'r1',  type: 'refill', at: d(8, 9, 30),  amountKg: 1.0,  priceUsd: 28.0, brand: 'house bag' },
      { id: 's1',  type: 'shot',   at: d(7, 7, 45) },
      { id: 's2',  type: 'shot',   at: d(7, 14, 10) },
      { id: 's3',  type: 'shot',   at: d(6, 8, 5) },
      { id: 'c1',  type: 'cafe',   at: d(6, 13, 0),  place: '@ work', priceUsd: 3.75 },
      { id: 's4',  type: 'shot',   at: d(5, 7, 30) },
      { id: 's5',  type: 'shot',   at: d(4, 8, 0) },
      { id: 'c2',  type: 'cafe',   at: d(4, 16, 20), place: 'Verve',  priceUsd: 5.50 },
      { id: 's6',  type: 'shot',   at: d(3, 7, 50) },
      { id: 's7',  type: 'shot',   at: d(2, 8, 10) },
      { id: 's8',  type: 'shot',   at: d(2, 15, 0) },
      { id: 'c3',  type: 'cafe',   at: d(1, 10, 30), place: '@ work', priceUsd: 3.75 },
      { id: 's9',  type: 'shot',   at: d(1, 7, 25) },
      { id: 's10', type: 'shot',   at: d(0, 7, 40) },
    ],
  }
}

/* ------------------------------------------------------------------ */
/* Store                                                                 */
/* ------------------------------------------------------------------ */

function useStore() {
  const [state, setState] = useState<AppState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) return JSON.parse(raw) as AppState
    } catch {}
    return seedData()
  })

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) } catch {}
  }, [state])

  const addEvent = useCallback((ev: Omit<CoffeeEvent, 'id'>) => {
    setState(s => ({
      ...s,
      events: [{ ...ev, id: Math.random().toString(36).slice(2) } as CoffeeEvent, ...s.events],
    }))
  }, [])

  return { state, addEvent }
}

/* ------------------------------------------------------------------ */
/* Derived state                                                         */
/* ------------------------------------------------------------------ */

const startOfToday  = (): number => { const d = new Date(); d.setHours(0,0,0,0); return d.getTime() }
const startOfWeek   = (): number => { const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()-6);  return d.getTime() }
const startOfMonth  = (): number => { const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()-29); return d.getTime() }

function useDerived(events: CoffeeEvent[]): DerivedState {
  return useMemo(() => {
    const sorted = [...events].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    const lastRefill = sorted.find(e => e.type === 'refill')
    const shotsSinceRefill = lastRefill
      ? sorted.filter(e => e.type === 'shot' && new Date(e.at) >= new Date(lastRefill.at)).length
      : sorted.filter(e => e.type === 'shot').length
    const consumedKg   = shotsSinceRefill * SHOT_KG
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
      days.push({ label: d.toLocaleDateString(undefined, { weekday: 'narrow' }), date: d, count })
    }
    return { sorted, lastRefill, shotsSinceRefill, consumedKg, bagKg, remainingKg, remainingPct, shotsToday, shotsWeek, cafeWeekSpend, cafeMonthSpend, days }
  }, [events])
}

/* ------------------------------------------------------------------ */
/* Formatters                                                            */
/* ------------------------------------------------------------------ */

function relTime(iso: string): string {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000
  if (diff < 60)    return 'just now'
  if (diff < 3600)  return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  const days = Math.floor(diff / 86400)
  if (days < 7) return `${days}d ago`
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

const fmtMoney = (n: number): string => `$${n.toFixed(2)}`
const fmtKg    = (n: number): string => `${n.toFixed(2)} kg`
const fmtDate  = (iso: string): string =>
  new Date(iso).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })

/* ------------------------------------------------------------------ */
/* Icons                                                                 */
/* ------------------------------------------------------------------ */

const Cup = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 9h12v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V9z"/>
    <path d="M16 11h2.5a2.5 2.5 0 0 1 0 5H16"/>
    <path d="M3 21h14"/>
  </svg>
)

const Bag = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 8h12l-1 12H7L6 8z"/>
    <path d="M9 8V6a3 3 0 0 1 6 0v2"/>
    <path d="M9.5 13h5"/>
  </svg>
)

const Coin = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="8"/>
    <path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"/>
  </svg>
)

const Bars = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 20V10M12 20V4M19 20v-7"/>
  </svg>
)

const Plus = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M12 5v14M5 12h14"/>
  </svg>
)

const Close = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M6 6l12 12M18 6 6 18"/>
  </svg>
)

const Back = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 6l-6 6 6 6"/>
  </svg>
)

const Check = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12.5 10 17 19 7"/>
  </svg>
)

const Briefcase = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="7" width="18" height="13" rx="2"/>
    <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>
    <path d="M3 12h18"/>
  </svg>
)

const Pin = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 21s7-6 7-12a7 7 0 1 0-14 0c0 6 7 12 7 12z"/>
    <circle cx="12" cy="9" r="2.5"/>
  </svg>
)

/* ------------------------------------------------------------------ */
/* Bag gauge                                                             */
/* ------------------------------------------------------------------ */

function BagGauge({ pct, remainingKg, bagKg, shotsLeft }: {
  pct: number; remainingKg: number; bagKg: number; shotsLeft: number
}) {
  const R = 64
  const C = 2 * Math.PI * R
  const offset = C * (1 - pct)
  const lowFuel = pct < 0.2
  return (
    <div className="relative grid place-items-center">
      <svg viewBox="0 0 160 160" width="180" height="180" className="-rotate-90">
        <circle cx="80" cy="80" r={R} stroke="#E5D9C2" strokeWidth="10" fill="none"/>
        <circle
          cx="80" cy="80" r={R}
          stroke={lowFuel ? '#A8412E' : '#2A1B12'}
          strokeWidth="10"
          strokeLinecap="round"
          fill="none"
          strokeDasharray={C}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset .8s cubic-bezier(.2,.8,.2,1)' }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <div className="text-[10px] uppercase tracking-[0.18em] text-mute">bag remaining</div>
          <div className="font-serif-it text-[44px] leading-none text-espresso tabular-nums mt-1">{remainingKg.toFixed(2)}</div>
          <div className="text-[11px] text-mute mt-1 tabular-nums">of {bagKg.toFixed(2)} kg · ~{shotsLeft} shots</div>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Toast                                                                 */
/* ------------------------------------------------------------------ */

interface ToastState { msg: string; kind: 'success' | 'error' }

const ToastCtx = createContext<ToastFn | null>(null)

function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const push = useCallback<ToastFn>((msg, opts = {}) => {
    setToast({ msg, kind: opts.kind ?? 'success' })
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setToast(null), opts.duration ?? 2400)
  }, [])

  return (
    <ToastCtx.Provider value={push}>
      {children}
      {toast && (
        <div className="pointer-events-none absolute top-3 inset-x-0 flex justify-center z-[60] animate-toast">
          <div className={`pointer-events-auto flex items-center gap-2 rounded-full px-4 py-2 text-sm shadow-card
            ${toast.kind === 'success' ? 'bg-espresso text-cream' : 'bg-ruby text-cream'}`}>
            {toast.kind === 'success' && <Check className="w-4 h-4"/>}
            <span>{toast.msg}</span>
          </div>
        </div>
      )}
    </ToastCtx.Provider>
  )
}

const useToast = (): ToastFn => {
  const ctx = useContext(ToastCtx)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}

/* ------------------------------------------------------------------ */
/* Bottom sheet                                                          */
/* ------------------------------------------------------------------ */

function Sheet({ open, onClose, title, subtitle, children }: {
  open: boolean; onClose: () => void; title: string; subtitle?: string; children: ReactNode
}) {
  if (!open) return null
  return (
    <div className="absolute inset-0 z-50">
      <div className="absolute inset-0 bg-espresso/40 backdrop-blur-[2px] animate-fade" onClick={onClose}/>
      <div className="absolute inset-x-0 bottom-0 bg-cream rounded-t-[28px] shadow-sheet animate-sheet max-h-[88%] overflow-hidden flex flex-col">
        <div className="pt-2 pb-1 grid place-items-center">
          <div className="h-1.5 w-10 rounded-full bg-crust"/>
        </div>
        <div className="px-6 pt-2 pb-3 flex items-start justify-between">
          <div>
            <div className="font-serif-it text-[28px] leading-none text-espresso">{title}</div>
            {subtitle && <div className="text-[12px] text-mute mt-1.5">{subtitle}</div>}
          </div>
          <button onClick={onClose} className="-mr-1 h-9 w-9 grid place-items-center rounded-full text-ink2 hover:bg-parch active:bg-crust">
            <Close className="w-4 h-4"/>
          </button>
        </div>
        <div className="px-6 pb-8 pt-2 overflow-y-auto no-scrollbar">{children}</div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Form controls                                                         */
/* ------------------------------------------------------------------ */

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <div className="text-[11px] uppercase tracking-[0.16em] text-mute mb-1.5">{label}</div>
      {children}
      {hint && <div className="text-[11px] text-mute mt-1.5">{hint}</div>}
    </label>
  )
}

const inputCx = 'w-full rounded-2xl border border-crust bg-white/70 px-4 py-3 text-[16px] text-ink placeholder:text-mute/70 focus:outline-none focus:border-espresso focus:ring-2 focus:ring-espresso/15 transition'

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between rounded-2xl bg-white/70 border border-crust px-4 py-3">
      <span className="text-[15px] text-ink">{label}</span>
      <span className={`relative h-6 w-10 rounded-full transition ${checked ? 'bg-espresso' : 'bg-crust'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-cream shadow transition-all ${checked ? 'left-[18px]' : 'left-0.5'}`}/>
      </span>
    </button>
  )
}

interface SegmentedOption { value: string; label: string; icon?: ReactNode }

function Segmented({ options, value, onChange }: { options: SegmentedOption[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex gap-1.5 rounded-2xl bg-parch p-1.5">
      {options.map(o => (
        <button key={o.value} onClick={() => onChange(o.value)}
          className={`flex-1 flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-[14px] transition
            ${value === o.value ? 'bg-cream text-espresso shadow-card' : 'text-mute hover:text-ink2'}`}>
          {o.icon}{o.label}
        </button>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Modals                                                                */
/* ------------------------------------------------------------------ */

function RefillModal({ open, onClose, onSave, lastRefill }: {
  open: boolean; onClose: () => void
  onSave: (ev: Omit<CoffeeEvent, 'id'>) => void
  lastRefill: CoffeeEvent | undefined
}) {
  const [date, setDate]     = useState(today())
  const [bought, setBought] = useState(true)
  const [amount, setAmount] = useState('1.00')
  const [price, setPrice]   = useState('28.00')
  const [brand, setBrand]   = useState('')

  useEffect(() => {
    if (open) { setDate(today()); setBought(true); setAmount('1.00'); setPrice('28.00'); setBrand('') }
  }, [open])

  const submit = () => {
    const ev: Omit<CoffeeEvent, 'id'> = {
      type: 'refill',
      at: new Date(date + 'T' + new Date().toTimeString().slice(0, 8)).toISOString(),
    }
    if (bought) {
      ev.amountKg = parseFloat(amount) || 0
      ev.priceUsd = parseFloat(price) || 0
      if (brand.trim()) ev.brand = brand.trim()
    }
    onSave(ev)
  }

  const clear = () => { setDate(today()); setBought(false); setAmount(''); setPrice(''); setBrand('') }

  const subtitle = lastRefill
    ? `last refill · ${fmtDate(lastRefill.at)} · ${lastRefill.amountKg ? fmtKg(lastRefill.amountKg) : '—'}`
    : 'first refill — welcome'

  return (
    <Sheet open={open} onClose={onClose} title="coffee refill" subtitle={subtitle}>
      <div className="space-y-4">
        <Field label="date filled">
          <input type="date" className={inputCx + ' tabular-nums'} value={date} onChange={e => setDate(e.target.value)}/>
        </Field>

        <Toggle checked={bought} onChange={setBought} label="I bought new coffee"/>

        {bought && (
          <div className="space-y-4 animate-fade">
            <div className="grid grid-cols-2 gap-3">
              <Field label="amount">
                <div className="relative">
                  <input type="number" inputMode="decimal" step="0.05" min="0" value={amount}
                    onChange={e => setAmount(e.target.value)}
                    className={inputCx + ' tabular-nums pr-10'} placeholder="1.00"/>
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-mute text-[13px] font-mono">kg</span>
                </div>
              </Field>
              <Field label="price">
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-mute text-[15px]">$</span>
                  <input type="number" inputMode="decimal" step="0.01" min="0" value={price}
                    onChange={e => setPrice(e.target.value)}
                    className={inputCx + ' tabular-nums pl-8'} placeholder="0.00"/>
                </div>
              </Field>
            </div>
            <Field label="brand / origin (optional)">
              <input value={brand} onChange={e => setBrand(e.target.value)} className={inputCx} placeholder="e.g. Stumptown Hair Bender"/>
            </Field>
          </div>
        )}

        <div className="grid grid-cols-[1fr_auto] gap-2.5 pt-2">
          <button onClick={submit}
            className="rounded-2xl bg-espresso text-cream py-3.5 text-[15px] font-medium hover:bg-ink2 active:scale-[.99] transition">
            confirm
          </button>
          <button onClick={clear}
            className="rounded-2xl border border-crust bg-white/40 px-6 py-3.5 text-[15px] text-ink2 hover:bg-white">
            clear
          </button>
        </div>
      </div>
    </Sheet>
  )
}

function CafeModal({ open, onClose, onSave }: {
  open: boolean; onClose: () => void
  onSave: (ev: Omit<CoffeeEvent, 'id'>) => void
}) {
  const [place, setPlace]             = useState('@ work')
  const [customPlace, setCustomPlace] = useState('')
  const [price, setPrice]             = useState('')

  useEffect(() => {
    if (open) { setPlace('@ work'); setCustomPlace(''); setPrice('') }
  }, [open])

  const submit = () => {
    const finalPlace = place === 'other' ? (customPlace.trim() || 'other') : place
    onSave({ type: 'cafe', at: nowIso(), place: finalPlace, priceUsd: parseFloat(price) || 0 })
  }

  const recent = ['Verve', 'Blue Bottle', 'Sightglass']

  return (
    <Sheet open={open} onClose={onClose} title="espresso $" subtitle="logging a coffee you bought out">
      <div className="space-y-4">
        <Field label="where">
          <Segmented
            value={place}
            onChange={setPlace}
            options={[
              { value: '@ work', label: '@ work', icon: <Briefcase className="w-4 h-4"/> },
              { value: 'other',  label: 'other',  icon: <Pin className="w-4 h-4"/> },
            ]}
          />
        </Field>

        {place === 'other' && (
          <div className="animate-fade space-y-2">
            <input value={customPlace} onChange={e => setCustomPlace(e.target.value)}
              className={inputCx} placeholder="café name" autoFocus/>
            <div className="flex flex-wrap gap-1.5">
              {recent.map(r => (
                <button key={r} onClick={() => setCustomPlace(r)}
                  className="rounded-full bg-parch px-3 py-1.5 text-[12px] text-ink2 hover:bg-crust">
                  {r}
                </button>
              ))}
            </div>
          </div>
        )}

        <Field label="price">
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-mute text-[18px]">$</span>
            <input type="number" inputMode="decimal" step="0.25" min="0" value={price}
              onChange={e => setPrice(e.target.value)}
              className={inputCx + ' tabular-nums pl-8 text-[20px] py-4'} placeholder="0.00"
              autoFocus={place !== 'other'}/>
          </div>
        </Field>

        <div className="grid grid-cols-[1fr_auto] gap-2.5 pt-2">
          <button onClick={submit} disabled={!price}
            className="rounded-2xl bg-espresso text-cream py-3.5 text-[15px] font-medium hover:bg-ink2 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[.99] transition">
            save
          </button>
          <button onClick={onClose}
            className="rounded-2xl border border-crust bg-white/40 px-6 py-3.5 text-[15px] text-ink2 hover:bg-white">
            cancel
          </button>
        </div>
      </div>
    </Sheet>
  )
}

/* ------------------------------------------------------------------ */
/* Activity row                                                          */
/* ------------------------------------------------------------------ */

function ActivityRow({ ev }: { ev: CoffeeEvent }) {
  let icon: ReactNode, title: string, right: ReactNode

  if (ev.type === 'shot') {
    icon  = <Cup className="w-4 h-4"/>
    title = 'espresso @ home'
    right = <span className="text-mute text-[12px]">{relTime(ev.at)}</span>
  } else if (ev.type === 'cafe') {
    icon  = <Coin className="w-4 h-4"/>
    title = ev.place ?? 'café'
    right = <span className="text-ink2 text-[13px] tabular-nums font-mono">{fmtMoney(ev.priceUsd ?? 0)}</span>
  } else {
    icon  = <Bag className="w-4 h-4"/>
    title = ev.amountKg ? `refill · ${fmtKg(ev.amountKg)}` : 'refill (level top-off)'
    right = <span className="text-ink2 text-[13px] tabular-nums font-mono">{ev.priceUsd ? fmtMoney(ev.priceUsd) : '—'}</span>
  }

  return (
    <div className="flex items-center gap-3 py-2.5">
      <div className="h-8 w-8 rounded-full bg-parch grid place-items-center text-ink2">{icon}</div>
      <div className="flex-1 min-w-0">
        <div className="text-[14px] text-ink truncate">{title}</div>
        <div className="text-[11px] text-mute">{relTime(ev.at)} · {new Date(ev.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</div>
      </div>
      {right}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Home screen                                                           */
/* ------------------------------------------------------------------ */

function Home({ derived, onAction, onShot, onStats, lastShotKey }: {
  derived: DerivedState
  onAction: (action: 'refill' | 'cafe') => void
  onShot: () => void
  onStats: () => void
  lastShotKey: number
}) {
  const { remainingKg, bagKg, remainingPct, shotsToday, lastRefill, sorted } = derived
  const shotsLeft = Math.floor(remainingKg / SHOT_KG)
  const recent = sorted.slice(0, 4)

  return (
    <div className="h-full flex flex-col">
      {/* header */}
      <div className="px-6 pt-5 pb-3 flex items-center justify-between">
        <div>
          <div className="text-[11px] uppercase tracking-[0.18em] text-mute">
            {new Date().toLocaleDateString(undefined, { weekday: 'long' })}
          </div>
          <div className="font-serif-it text-[26px] text-espresso leading-tight">good morning</div>
        </div>
        <div className="text-right">
          <div className="font-mono text-[11px] text-mute uppercase tracking-wider">today</div>
          <div className="font-mono text-[15px] text-ink2 tabular-nums">
            {new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          </div>
        </div>
      </div>

      {/* hero card */}
      <div className="mx-5 rounded-[28px] bg-cream border border-crust shadow-card px-5 pt-5 pb-4 relative overflow-hidden">
        <div className="absolute top-4 right-4 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-mute">
          {lastRefill
            ? <><span>refilled</span><span className="font-mono tabular-nums text-ink2">{relTime(lastRefill.at)}</span></>
            : 'no refill yet'}
        </div>
        <div className="flex items-center gap-4">
          <BagGauge pct={remainingPct} remainingKg={remainingKg} bagKg={bagKg} shotsLeft={shotsLeft}/>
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
      </div>

      {/* primary CTA */}
      <div className="px-5 pt-4">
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
            <div className="text-[12px] text-cream/60 mt-1.5">tap to log a shot · {SHOT_KG * 1000}g per pull</div>
          </div>
          <Plus className="w-5 h-5 text-cream/70 group-active:rotate-90 transition"/>
        </button>
      </div>

      {/* secondary CTAs */}
      <div className="px-5 pt-3 grid grid-cols-2 gap-3">
        <button onClick={() => onAction('refill')}
          className="rounded-[20px] bg-cream border border-crust shadow-card px-4 py-4 text-left hover:bg-white transition">
          <Bag className="w-5 h-5 text-caramel"/>
          <div className="font-serif-it text-[20px] text-espresso leading-none mt-2">coffee refill</div>
          <div className="text-[11px] text-mute mt-1">top up the hopper</div>
        </button>
        <button onClick={() => onAction('cafe')}
          className="rounded-[20px] bg-cream border border-crust shadow-card px-4 py-4 text-left hover:bg-white transition">
          <Coin className="w-5 h-5 text-caramel"/>
          <div className="font-serif-it text-[20px] text-espresso leading-none mt-2">espresso $</div>
          <div className="text-[11px] text-mute mt-1">a coffee bought out</div>
        </button>
      </div>

      {/* recent / stats teaser */}
      <div className="px-5 pt-5 pb-5 flex-1 min-h-0 flex flex-col">
        <div className="flex items-end justify-between">
          <div className="text-[11px] uppercase tracking-[0.18em] text-mute">recent</div>
          <button onClick={onStats} className="flex items-center gap-1.5 text-[12px] text-ink2 hover:text-espresso">
            <Bars className="w-3.5 h-3.5"/>
            statistics
          </button>
        </div>
        <div className="mt-1 divide-y divide-crust/70">
          {recent.length === 0 && (
            <div className="py-4 text-[13px] text-mute">no activity yet — pull your first shot.</div>
          )}
          {recent.map(e => <ActivityRow key={e.id} ev={e}/>)}
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Statistics screen                                                     */
/* ------------------------------------------------------------------ */

function StatCard({ label, value, sub, accent }: {
  label: string; value: string | number; sub?: string; accent?: string
}) {
  return (
    <div className="rounded-2xl bg-cream border border-crust px-4 py-3.5">
      <div className="text-[10px] uppercase tracking-[0.18em] text-mute">{label}</div>
      <div className={`font-serif-it text-[34px] leading-none mt-1 tabular-nums ${accent ?? 'text-espresso'}`}>{value}</div>
      {sub && <div className="text-[11px] text-mute mt-1">{sub}</div>}
    </div>
  )
}

function Statistics({ derived, onBack }: { derived: DerivedState; onBack: () => void }) {
  const { shotsToday, shotsWeek, cafeWeekSpend, cafeMonthSpend, consumedKg, days, sorted } = derived
  const max         = Math.max(1, ...days.map(d => d.count))
  const totalShots  = sorted.filter(e => e.type === 'shot').length
  const totalCafe   = sorted.filter(e => e.type === 'cafe').reduce((a, e) => a + (e.priceUsd ?? 0), 0)
  const totalRefill = sorted.filter(e => e.type === 'refill').reduce((a, e) => a + (e.priceUsd ?? 0), 0)
  const avgPerDay   = (shotsWeek / 7).toFixed(1)

  return (
    <div className="h-full flex flex-col animate-screen">
      <div className="px-6 pt-5 pb-3 flex items-center gap-3">
        <button onClick={onBack} className="h-9 w-9 grid place-items-center rounded-full hover:bg-parch -ml-2">
          <Back className="w-5 h-5 text-ink2"/>
        </button>
        <div>
          <div className="text-[11px] uppercase tracking-[0.18em] text-mute">statistics</div>
          <div className="font-serif-it text-[26px] text-espresso leading-tight">your habit</div>
        </div>
      </div>

      <div className="px-5 pb-6 overflow-y-auto no-scrollbar flex-1 min-h-0">
        {/* week chart */}
        <div className="rounded-[24px] bg-cream border border-crust shadow-card p-5">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-[11px] uppercase tracking-[0.18em] text-mute">last 7 days</div>
              <div className="font-serif-it text-[40px] leading-none text-espresso tabular-nums mt-1">{shotsWeek}</div>
              <div className="text-[12px] text-mute mt-0.5">
                shots · avg <span className="tabular-nums font-mono">{avgPerDay}</span>/day
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-[0.18em] text-mute">cafe spend</div>
              <div className="font-serif-it text-[28px] leading-none text-caramel tabular-nums mt-1">{fmtMoney(cafeWeekSpend)}</div>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-7 gap-2 items-end h-28">
            {days.map((d, i) => {
              const h = (d.count / max) * 100
              const isToday = i === days.length - 1
              return (
                <div key={i} className="flex flex-col items-center gap-1.5 h-full">
                  <div className="flex-1 w-full flex items-end">
                    <div
                      className={`w-full rounded-md ${isToday ? 'bg-espresso' : 'bg-caramel/70'}`}
                      style={{ height: `${h}%`, minHeight: d.count > 0 ? '4px' : '0px' }}
                    />
                  </div>
                  <div className={`text-[10px] font-mono tabular-nums ${isToday ? 'text-espresso' : 'text-mute'}`}>
                    {d.count || '·'}
                  </div>
                  <div className={`text-[10px] uppercase ${isToday ? 'text-espresso font-medium' : 'text-mute'}`}>
                    {d.label}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* stat grid */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <StatCard label="today"         value={shotsToday}            sub="shots pulled"/>
          <StatCard label="this month"    value={fmtMoney(cafeMonthSpend)} sub="at cafés"  accent="text-caramel"/>
          <StatCard label="all-time shots" value={totalShots}            sub={`≈ ${fmtKg(consumedKg)} since refill`}/>
          <StatCard label="cafe total"    value={fmtMoney(totalCafe)}   sub="all-time"    accent="text-caramel"/>
        </div>

        {/* home vs out */}
        <div className="mt-4 rounded-[20px] bg-parch border border-crust px-4 py-4">
          <div className="text-[11px] uppercase tracking-[0.18em] text-mute">home vs out</div>
          <div className="mt-2 flex items-baseline gap-2">
            <div className="font-serif-it text-[28px] text-espresso tabular-nums">{fmtMoney(totalCafe)}</div>
            <div className="text-mute text-[13px]">out</div>
            <div className="text-mute">·</div>
            <div className="font-serif-it text-[28px] text-espresso tabular-nums">{fmtMoney(totalRefill)}</div>
            <div className="text-mute text-[13px]">on beans</div>
          </div>
          <div className="text-[11px] text-mute mt-1.5">
            {totalCafe > totalRefill
              ? `you'd save ${fmtMoney(totalCafe - totalRefill)} pulling more at home.`
              : `home brewing is paying off — keep going.`}
          </div>
        </div>

        {/* all activity */}
        <div className="mt-5">
          <div className="text-[11px] uppercase tracking-[0.18em] text-mute mb-1">all activity</div>
          <div className="divide-y divide-crust/70">
            {sorted.slice(0, 20).map(e => <ActivityRow key={e.id} ev={e}/>)}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* App                                                                   */
/* ------------------------------------------------------------------ */

function App() {
  const { state, addEvent } = useStore()
  const derived = useDerived(state.events)
  const [screen, setScreen]         = useState<'home' | 'stats'>('home')
  const [sheet, setSheet]           = useState<'refill' | 'cafe' | null>(null)
  const [lastShotKey, setLastShotKey] = useState(0)
  const toast = useToast()

  const pullShot = () => {
    addEvent({ type: 'shot', at: nowIso() })
    setLastShotKey(k => k + 1)
    toast('shot logged · enjoy ☕')
  }

  const saveRefill = (ev: Omit<CoffeeEvent, 'id'>) => {
    addEvent(ev)
    setSheet(null)
    toast(ev.amountKg ? `refilled · ${fmtKg(ev.amountKg)}` : 'refill logged')
  }

  const saveCafe = (ev: Omit<CoffeeEvent, 'id'>) => {
    addEvent(ev)
    setSheet(null)
    toast(`${ev.place} · ${fmtMoney(ev.priceUsd ?? 0)}`)
  }

  return (
    <>
      {screen === 'home' && (
        <Home
          derived={derived}
          onAction={setSheet}
          onShot={pullShot}
          onStats={() => setScreen('stats')}
          lastShotKey={lastShotKey}
        />
      )}
      {screen === 'stats' && (
        <Statistics derived={derived} onBack={() => setScreen('home')}/>
      )}
      <RefillModal open={sheet === 'refill'} onClose={() => setSheet(null)} onSave={saveRefill} lastRefill={derived.lastRefill}/>
      <CafeModal   open={sheet === 'cafe'}   onClose={() => setSheet(null)} onSave={saveCafe}/>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Frame — default export                                               */
/* ------------------------------------------------------------------ */

export default function CoffeeTracker() {
  return (
    <div className="min-h-screen w-full grid place-items-center bg-[#1c130d] p-0 md:p-8">
      <div className="relative bg-parch text-ink w-full md:w-[420px] h-[100dvh] md:h-[880px] md:rounded-[44px] overflow-hidden md:shadow-bezel md:border md:border-black/10">
        <ToastProvider>
          <App/>
        </ToastProvider>
      </div>
    </div>
  )
}
