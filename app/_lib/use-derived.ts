'use client'

import { useMemo } from 'react'
import { computeDerived } from './statistics'
import type { CoffeeEvent, DerivedState } from './types'

export function useDerived(events: CoffeeEvent[], shotKg?: number): DerivedState {
  return useMemo(() => computeDerived(events, shotKg), [events, shotKg])
}
