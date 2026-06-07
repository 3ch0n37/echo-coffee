import { numeric, pgTable, real, text, timestamp, uuid } from "drizzle-orm/pg-core"

export const coffeeEvents = pgTable("coffee_events", {
  id: uuid().primaryKey().defaultRandom(),
  type: text({ enum: ["shot", "refill", "cafe"] }).notNull(),
  at: timestamp({ withTimezone: true }).notNull(),
  amountKg: real("amount_kg"),
  price: numeric({ precision: 10, scale: 2 }),
  brand: text(),
  place: text(),
})

export type CoffeeEvent = typeof coffeeEvents.$inferSelect
export type NewCoffeeEvent = typeof coffeeEvents.$inferInsert
