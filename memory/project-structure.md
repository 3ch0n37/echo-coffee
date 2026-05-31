---
name: project-structure
description: Echo Coffee app structure after refactor — Next.js 16 app router, pages, API routes, component split
metadata:
  type: project
---

Refactored from a monolith `app/components/coffee-tracker.tsx` into proper Next.js 16 structure.

**Why:** User wanted Next.js best practices — separate pages, split components, mock API.

**How to apply:** Use this structure as the baseline; new features go in the appropriate layer.

## Route structure
- `/` → `app/page.tsx` (Server Component) → `HomeView` client component
- `/statistics` → `app/statistics/page.tsx` (Server Component) → `StatisticsView` client component
- `GET/POST /api/events` → `app/api/events/route.ts`
- `GET/PUT /api/events/[id]` → `app/api/events/[id]/route.ts`
- `GET /api/statistics` → `app/api/statistics/route.ts`

## App structure
```
app/
  layout.tsx              — root layout: fonts, phone frame chrome, ClientProviders
  page.tsx                — home page (Server Component)
  statistics/page.tsx     — statistics page (Server Component)
  api/events/route.ts     — GET all events, POST new event
  api/events/[id]/route.ts — GET single, PUT update
  api/statistics/route.ts — GET computed stats
  _lib/
    types.ts              — CoffeeEvent, DerivedState, DayData, ToastFn
    constants.ts          — SHOT_KG
    formatters.ts         — relTime, fmtMoney, fmtKg, fmtDate, today, nowIso
    statistics.ts         — computeDerived() pure function (used by API + useDerived)
    use-derived.ts        — useDerived hook (wraps computeDerived in useMemo)
    use-events.ts         — useEvents hook (fetches/mutates via /api/events)
  _icons/index.tsx        — Cup, Bag, Coin, Bars, Plus, Close, Back, Check, Briefcase, Pin
  _data/
    seed.ts               — seedData() factory
    mock-store.ts         — server-side in-memory singleton (survives HMR via globalThis)
  _components/
    client-providers.tsx  — ClientProviders wrapping ToastProvider
    toast.tsx             — ToastProvider + useToast hook
    bag-gauge.tsx         — SVG ring gauge for bag fill level
    activity-row.tsx      — single event row (shot/refill/café)
    stat-card.tsx         — stat tile (label + big number + sub)
    sheet.tsx             — bottom sheet with backdrop
    field.tsx             — Field label wrapper + inputCx constant
    toggle.tsx            — on/off toggle button
    segmented.tsx         — segmented control (tabs)
    refill-modal.tsx      — RefillModal (sheet + form)
    cafe-modal.tsx        — CafeModal (sheet + form)
    home.tsx              — Home presentational component
    statistics.tsx        — Statistics presentational component
    home-view.tsx         — HomeView: data fetching + navigation container
    statistics-view.tsx   — StatisticsView: data fetching + navigation container
```

## Data flow
- Client components call `useEvents()` which fetches `GET /api/events` on mount and POSTs on mutation
- `useDerived(events)` computes all stats client-side from the event list
- Mock store is a globalThis-pinned in-memory array seeded with 14 events across 8 days
