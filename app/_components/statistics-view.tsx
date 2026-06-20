'use client'

import { useRouter } from 'next/navigation'
import { useEvents } from '../_lib/use-events'
import { useDerived } from '../_lib/use-derived'
import { useShotKg } from './settings'
import { Statistics } from './statistics'

export default function StatisticsView() {
  const router = useRouter()
  const { events } = useEvents()
  const derived = useDerived(events, useShotKg())

  return <Statistics derived={derived} onBack={() => router.back()}/>
}
