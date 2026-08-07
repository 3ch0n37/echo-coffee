import { desc, eq } from "drizzle-orm"
import db from "./index"
import { coffeeEvents, type CoffeeEvent as Row, type NewCoffeeEvent } from "./schema"
import type { CoffeeEvent } from "../../../_lib/types"

// The database speaks slightly different types than the app's CoffeeEvent:
// `at` is a Date (vs. ISO string), `price` is a numeric stored as a string
// under a differently-named column (vs. `priceUsd: number`), and absent
// values are null (vs. undefined). All of that impedance is bridged here so
// routes and the client only ever deal in the app's CoffeeEvent shape.

function toClient(row: Row): CoffeeEvent {
  return {
    id: row.id,
    type: row.type,
    at: row.at.toISOString(),
    amountG: row.amountG ?? undefined,
    priceUsd: row.price != null ? Number(row.price) : undefined,
    brand: row.brand ?? undefined,
    place: row.place ?? undefined,
  }
}

// amount_g is an integer column; round at the boundary so a stray fractional
// gram from a client is a no-op rather than a insert-time error.
const toGrams = (g: number | null | undefined): number | null =>
  g != null ? Math.round(g) : null

function toInsert(input: Omit<CoffeeEvent, "id">): NewCoffeeEvent {
  return {
    type: input.type,
    at: new Date(input.at),
    amountG: toGrams(input.amountG),
    price: input.priceUsd != null ? String(input.priceUsd) : null,
    brand: input.brand ?? null,
    place: input.place ?? null,
  }
}

export async function listEvents(): Promise<CoffeeEvent[]> {
  const rows = await db.select().from(coffeeEvents).orderBy(desc(coffeeEvents.at))
  return rows.map(toClient)
}

export async function getEvent(id: string): Promise<CoffeeEvent | null> {
  const [row] = await db.select().from(coffeeEvents).where(eq(coffeeEvents.id, id)).limit(1)
  return row ? toClient(row) : null
}

export async function createEvent(input: Omit<CoffeeEvent, "id">): Promise<CoffeeEvent> {
  const [row] = await db.insert(coffeeEvents).values(toInsert(input)).returning()
  return toClient(row)
}

export async function updateEvent(
  id: string,
  patch: Partial<Omit<CoffeeEvent, "id">>,
): Promise<CoffeeEvent | null> {
  const set: Partial<NewCoffeeEvent> = {}
  if (patch.type !== undefined)     set.type = patch.type
  if (patch.at !== undefined)       set.at = new Date(patch.at)
  if (patch.amountG !== undefined)  set.amountG = toGrams(patch.amountG)
  if (patch.priceUsd !== undefined) set.price = patch.priceUsd != null ? String(patch.priceUsd) : null
  if (patch.brand !== undefined)    set.brand = patch.brand ?? null
  if (patch.place !== undefined)    set.place = patch.place ?? null

  if (Object.keys(set).length === 0) return getEvent(id)

  const [row] = await db.update(coffeeEvents).set(set).where(eq(coffeeEvents.id, id)).returning()
  return row ? toClient(row) : null
}
