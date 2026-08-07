'use client'

import { Back } from '../_icons'
import { ActivityRow } from './activity-row'
import { StatCard } from './stat-card'
import { useFormat } from './settings'
import { fmtWeight } from '../_lib/formatters'
import type { DerivedState } from '../_lib/types'

interface StatisticsProps {
  derived: DerivedState
  onBack: () => void
}

export function Statistics({ derived, onBack }: StatisticsProps) {
  const { shotsToday, shotsWeek, cafeWeekSpend, cafeMonthSpend, totalConsumedG, days, sorted } = derived
  const fmtMoney = useFormat().money
  const max        = Math.max(1, ...days.map(d => d.count))
  const totalShots = sorted.filter(e => e.type === 'shot').length
  const totalCafe  = sorted.filter(e => e.type === 'cafe').reduce((a, e) => a + (e.priceUsd ?? 0), 0)
  const totalBeans = sorted.filter(e => e.type === 'purchase').reduce((a, e) => a + (e.priceUsd ?? 0), 0)
  const avgPerDay  = (shotsWeek / 7).toFixed(1)

  return (
    <div className="min-h-dvh flex flex-col animate-screen lg:items-center">
      <div className="w-full lg:max-w-6xl flex flex-col flex-1">
        <div className="px-6 pt-5 pb-3 lg:px-8 lg:pt-10 flex items-center gap-3">
          <button onClick={onBack} className="h-9 w-9 grid place-items-center rounded-full hover:bg-parch -ml-2">
            <Back className="w-5 h-5 text-ink2"/>
          </button>
          <div>
            <div className="text-[11px] uppercase tracking-[0.18em] text-mute">statistics</div>
            <div className="font-serif-it text-[26px] lg:text-[32px] text-espresso leading-tight">your habit</div>
          </div>
        </div>

        <div className="px-5 pb-10 lg:px-8 flex-1 min-h-0 lg:grid lg:grid-cols-[1fr_360px] lg:gap-6 lg:items-start">
          <div>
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

            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard label="today"          value={shotsToday}               sub="shots pulled"/>
              <StatCard label="this month"     value={fmtMoney(cafeMonthSpend)} sub="at cafés"   accent="text-caramel"/>
              <StatCard label="all-time shots" value={totalShots}               sub={`≈ ${fmtWeight(totalConsumedG)} of beans`}/>
              <StatCard label="cafe total"     value={fmtMoney(totalCafe)}      sub="all-time"   accent="text-caramel"/>
            </div>

            <div className="mt-4 rounded-[20px] bg-parch border border-crust px-4 py-4">
              <div className="text-[11px] uppercase tracking-[0.18em] text-mute">home vs out</div>
              <div className="mt-2 flex items-baseline gap-2">
                <div className="font-serif-it text-[28px] text-espresso tabular-nums">{fmtMoney(totalCafe)}</div>
                <div className="text-mute text-[13px]">out</div>
                <div className="text-mute">·</div>
                <div className="font-serif-it text-[28px] text-espresso tabular-nums">{fmtMoney(totalBeans)}</div>
                <div className="text-mute text-[13px]">on beans</div>
              </div>
              <div className="text-[11px] text-mute mt-1.5">
                {totalCafe > totalBeans
                  ? `you'd save ${fmtMoney(totalCafe - totalBeans)} pulling more at home.`
                  : `home brewing is paying off — keep going.`}
              </div>
            </div>
          </div>

          <div className="mt-5 lg:mt-0">
            <div className="text-[11px] uppercase tracking-[0.18em] text-mute mb-1">all activity</div>
            <div className="divide-y divide-crust/70 lg:bg-cream lg:border lg:border-crust lg:shadow-card lg:rounded-[20px] lg:px-5">
              {sorted.slice(0, 20).map(e => <ActivityRow key={e.id} ev={e}/>)}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
