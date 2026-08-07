'use client'

import { Cup, Bag, Coin, Hopper } from '../_icons'
import { useFormat } from './settings'
import { relTime, fmtWeight, fmtG } from '../_lib/formatters'
import type { CoffeeEvent } from '../_lib/types'

export function ActivityRow({ ev }: { ev: CoffeeEvent }) {
  const fmt = useFormat()
  let icon: React.ReactNode, title: string, right: React.ReactNode

  if (ev.type === 'shot') {
    icon  = <Cup className="w-4 h-4"/>
    title = 'espresso @ home'
    right = <span className="text-mute text-[12px]">{relTime(ev.at)}</span>
  } else if (ev.type === 'cafe') {
    icon  = <Coin className="w-4 h-4"/>
    title = ev.place ?? 'café'
    right = <span className="text-ink2 text-[13px] tabular-nums font-mono">{fmt.money(ev.priceUsd ?? 0)}</span>
  } else if (ev.type === 'purchase') {
    icon  = <Bag className="w-4 h-4"/>
    title = `bought · ${ev.amountG != null ? fmtWeight(ev.amountG) : '—'}${ev.brand ? ` · ${ev.brand}` : ''}`
    right = <span className="text-ink2 text-[13px] tabular-nums font-mono">{ev.priceUsd ? fmt.money(ev.priceUsd) : '—'}</span>
  } else {
    icon  = <Hopper className="w-4 h-4"/>
    title = ev.amountG != null ? `hopper refill · ${fmtG(ev.amountG)}` : 'hopper refill'
    right = <span className="text-mute text-[12px]">storage → hopper</span>
  }

  return (
    <div className="flex items-center gap-3 py-2.5">
      <div className="h-8 w-8 rounded-full bg-parch grid place-items-center text-ink2">{icon}</div>
      <div className="flex-1 min-w-0">
        <div className="text-[14px] text-ink truncate">{title}</div>
        <div className="text-[11px] text-mute">{relTime(ev.at)} · {fmt.time(ev.at)}</div>
      </div>
      {right}
    </div>
  )
}
