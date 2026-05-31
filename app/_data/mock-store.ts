import { seedData } from './seed'
import type { CoffeeEvent } from '../_lib/types'

// Survive HMR in development by attaching to globalThis
const g = globalThis as typeof globalThis & { _coffeeEvents?: CoffeeEvent[] }
if (!g._coffeeEvents) {
  g._coffeeEvents = seedData().events
}

export const mockStore = {
  getEvents: (): CoffeeEvent[] => [...g._coffeeEvents!],

  addEvent: (ev: Omit<CoffeeEvent, 'id'>): CoffeeEvent => {
    const newEvent: CoffeeEvent = { ...ev, id: Math.random().toString(36).slice(2) }
    g._coffeeEvents = [newEvent, ...g._coffeeEvents!]
    return newEvent
  },

  updateEvent: (id: string, updates: Partial<Omit<CoffeeEvent, 'id'>>): CoffeeEvent | null => {
    const idx = g._coffeeEvents!.findIndex(e => e.id === id)
    if (idx === -1) return null
    const updated = { ...g._coffeeEvents![idx], ...updates }
    g._coffeeEvents = g._coffeeEvents!.map(e => e.id === id ? updated : e)
    return updated
  },
}
