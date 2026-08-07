'use client'

import { useRouter } from 'next/navigation'
import { useEvents } from '../_lib/use-events'
import { useDerived } from '../_lib/use-derived'
import { useShotG, useHopperG } from './settings'
import { Statistics } from './statistics'

export default function StatisticsView() {
  const router = useRouter()
  const { events } = useEvents()
  const derived = useDerived(events, useShotG(), useHopperG())

  return <Statistics derived={derived} onBack={() => router.back()}/>
}
