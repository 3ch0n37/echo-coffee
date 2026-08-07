'use client'

import { useSyncExternalStore, useMemo } from 'react'
import { fmtMoney, fmtTime } from '../_lib/formatters'
import { DEFAULT_SETTINGS, SETTINGS_KEY, type Settings } from '../_lib/settings'

// Settings live in a tiny module-level store rather than React state so they can
// be read from localStorage without a setState-in-effect, and shared globally
// without a provider. useSyncExternalStore renders DEFAULT_SETTINGS on the server
// and during hydration (getServerSnapshot), then swaps in the persisted value —
// no hydration mismatch.
let cache: Settings | null = null
const listeners = new Set<() => void>()

function read(): Settings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY)
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) as Partial<Settings> }
  } catch {}
  return DEFAULT_SETTINGS
}

function getSnapshot(): Settings {
  if (cache === null) cache = read()
  return cache
}

function getServerSnapshot(): Settings {
  return DEFAULT_SETTINGS
}

function subscribe(cb: () => void): () => void {
  listeners.add(cb)
  return () => { listeners.delete(cb) }
}

export function updateSettings(patch: Partial<Settings>): void {
  cache = { ...getSnapshot(), ...patch }
  try { window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(cache)) } catch {}
  listeners.forEach(l => l())
}

export function useSettings(): { settings: Settings; update: (patch: Partial<Settings>) => void } {
  const settings = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  return { settings, update: updateSettings }
}

/** Formatters bound to the current settings. */
export function useFormat() {
  const { settings } = useSettings()
  return useMemo(() => ({
    money: (n: number) => fmtMoney(n, settings.currency),
    time:  (iso: string) => fmtTime(iso, settings.timeFormat),
  }), [settings])
}

/** Espresso shot size in whole grams. */
export function useShotG(): number {
  return Math.round(useSettings().settings.shotGrams)
}

/** Hopper capacity in whole grams. */
export function useHopperG(): number {
  return Math.round(useSettings().settings.hopperGrams)
}
