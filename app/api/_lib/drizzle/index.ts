import "dotenv/config";
import { drizzle } from "drizzle-orm/neon-http";

type Db = ReturnType<typeof drizzle>;

// Initialize lazily: reading DATABASE_URL (and constructing the Neon client)
// at module load would crash `next build`, which evaluates this module while
// collecting page data — long before any request, and without runtime env.
// The proxy defers construction to the first actual query.
let instance: Db | undefined;

function getDb(): Db {
  if (!instance) {
    instance = drizzle(process.env.DATABASE_URL!);
  }
  return instance;
}

const db = new Proxy({} as Db, {
  get(_target, prop, receiver) {
    return Reflect.get(getDb(), prop, receiver);
  },
});

export default db;
