'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useEvents } from '../_lib/use-events'
import { useDerived } from '../_lib/use-derived'
import { useToast } from './toast'
import { Home } from './home'
import { RefillModal } from './refill-modal'
import { CafeModal } from './cafe-modal'
import { nowIso, fmtKg, fmtMoney } from '../_lib/formatters'
import type { CoffeeEvent } from '../_lib/types'

export default function HomeView() {
  const router = useRouter()
  const { events, addEvent } = useEvents()
  const derived = useDerived(events)
  const [sheet, setSheet]             = useState<'refill' | 'cafe' | null>(null)
  const [lastShotKey, setLastShotKey] = useState(0)
  const toast = useToast()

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
    toast(`${ev.place} · ${fmtMoney(ev.priceUsd ?? 0)}`)
  }

  return (
    <>
      <Home
        derived={derived}
        onAction={setSheet}
        onShot={pullShot}
        onStats={() => router.push('/statistics')}
        lastShotKey={lastShotKey}
      />
      <RefillModal
        open={sheet === 'refill'}
        onClose={() => setSheet(null)}
        onSave={saveRefill}
        lastRefill={derived.lastRefill}
      />
      <CafeModal
        open={sheet === 'cafe'}
        onClose={() => setSheet(null)}
        onSave={saveCafe}
      />
    </>
  )
}
