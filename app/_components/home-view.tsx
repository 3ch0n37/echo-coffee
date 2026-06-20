'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useEvents } from '../_lib/use-events'
import { useDerived } from '../_lib/use-derived'
import { useToast } from './toast'
import { useFormat, useShotKg } from './settings'
import { Home } from './home'
import { RefillModal } from './refill-modal'
import { CafeModal } from './cafe-modal'
import { SettingsModal } from './settings-modal'
import { nowIso, fmtKg } from '../_lib/formatters'
import type { CoffeeEvent } from '../_lib/types'

export default function HomeView() {
  const router = useRouter()
  const { events, addEvent } = useEvents()
  const derived = useDerived(events, useShotKg())
  const [sheet, setSheet]             = useState<'refill' | 'cafe' | 'settings' | null>(null)
  const [lastShotKey, setLastShotKey] = useState(0)
  const toast = useToast()
  const fmt = useFormat()

  const pullShot = async () => {
    await addEvent({ type: 'shot', at: nowIso() })
    setLastShotKey(k => k + 1)
    toast('shot logged · enjoy ☕')
  }

  const saveRefill = async (ev: Omit<CoffeeEvent, 'id'>) => {
    await addEvent(ev)
    setSheet(null)
    toast(ev.amountKg ? `refilled · ${fmtKg(ev.amountKg)}` : 'refill logged')
  }

  const saveCafe = async (ev: Omit<CoffeeEvent, 'id'>) => {
    await addEvent(ev)
    setSheet(null)
    toast(`${ev.place} · ${fmt.money(ev.priceUsd ?? 0)}`)
  }

  return (
    <>
      <Home
        derived={derived}
        onAction={setSheet}
        onShot={pullShot}
        onStats={() => router.push('/statistics')}
        onSettings={() => setSheet('settings')}
        lastShotKey={lastShotKey}
      />
      <RefillModal
        key={`refill-${sheet === 'refill'}`}
        open={sheet === 'refill'}
        onClose={() => setSheet(null)}
        onSave={saveRefill}
        lastRefill={derived.lastRefill}
      />
      <CafeModal
        key={`cafe-${sheet === 'cafe'}`}
        open={sheet === 'cafe'}
        onClose={() => setSheet(null)}
        onSave={saveCafe}
      />
      <SettingsModal
        open={sheet === 'settings'}
        onClose={() => setSheet(null)}
      />
    </>
  )
}
