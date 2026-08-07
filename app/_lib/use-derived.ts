'use client'

import { useMemo } from 'react'
import { computeDerived } from './statistics'
import type { CoffeeEvent, DerivedState } from './types'

export function useDerived(events: CoffeeEvent[], shotG?: number, hopperG?: number): DerivedState {
  return useMemo(() => computeDerived(events, shotG, hopperG), [events, shotG, hopperG])
}
