'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useEvents } from '../_lib/use-events'
import { useDerived } from '../_lib/use-derived'
import { useToast } from './toast'
import { useFormat, useShotG, useHopperG } from './settings'
import { Home } from './home'
import { RefillModal } from './refill-modal'
import { PurchaseModal } from './purchase-modal'
import { CafeModal } from './cafe-modal'
import { SettingsModal } from './settings-modal'
import { nowIso, fmtWeight, fmtG } from '../_lib/formatters'
import type { CoffeeEvent } from '../_lib/types'

export default function HomeView() {
  const router = useRouter()
  const { events, addEvent } = useEvents()
  const derived = useDerived(events, useShotG(), useHopperG())
  const [sheet, setSheet]             = useState<'refill' | 'purchase' | 'cafe' | 'settings' | null>(null)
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
    toast(ev.amountG ? `hopper refilled · ${fmtG(ev.amountG)}` : 'refill logged')
  }

  const savePurchase = async (ev: Omit<CoffeeEvent, 'id'>) => {
    await addEvent(ev)
    setSheet(null)
    toast(`${fmtWeight(ev.amountG ?? 0)} to storage`)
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
        hopperG={derived.hopperG}
        capacityG={derived.hopperCapacityG}
        storageG={derived.storageG}
      />
      <PurchaseModal
        key={`purchase-${sheet === 'purchase'}`}
        open={sheet === 'purchase'}
        onClose={() => setSheet(null)}
        onSave={savePurchase}
        lastPurchase={derived.lastPurchase}
        storageG={derived.storageG}
        capacityG={derived.hopperCapacityG}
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
