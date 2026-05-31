'use client'

import { useState, useEffect, useCallback } from 'react'
import type { CoffeeEvent } from './types'

export function useEvents() {
  const [events, setEvents] = useState<CoffeeEvent[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/events')
      .then(r => r.json())
      .then((data: CoffeeEvent[]) => {
        setEvents(data)
        setLoading(false)
      })
  }, [])

  const addEvent = useCallback(async (ev: Omit<CoffeeEvent, 'id'>) => {
    const res = await fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ev),
    })
    const newEvent: CoffeeEvent = await res.json()
    setEvents(prev => [newEvent, ...prev])
    return newEvent
  }, [])

  return { events, loading, addEvent }
}
