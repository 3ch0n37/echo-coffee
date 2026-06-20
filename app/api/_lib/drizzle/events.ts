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
    amountKg: row.amountKg ?? undefined,
    priceUsd: row.price != null ? Number(row.price) : undefined,
    brand: row.brand ?? undefined,
    place: row.place ?? undefined,
  }
}

function toInsert(input: Omit<CoffeeEvent, "id">): NewCoffeeEvent {
  return {
    type: input.type,
    at: new Date(input.at),
    amountKg: input.amountKg ?? null,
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
  if (patch.amountKg !== undefined) set.amountKg = patch.amountKg ?? null
  if (patch.priceUsd !== undefined) set.price = patch.priceUsd != null ? String(patch.priceUsd) : null
  if (patch.brand !== undefined)    set.brand = patch.brand ?? null
  if (patch.place !== undefined)    set.place = patch.place ?? null

  if (Object.keys(set).length === 0) return getEvent(id)

  const [row] = await db.update(coffeeEvents).set(set).where(eq(coffeeEvents.id, id)).returning()
  return row ? toClient(row) : null
}
