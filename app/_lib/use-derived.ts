'use client'

import { useMemo } from 'react'
import { computeDerived } from './statistics'
import type { CoffeeEvent, DerivedState } from './types'

export function useDerived(events: CoffeeEvent[]): DerivedState {
  return useMemo(() => computeDerived(events), [events])
}
