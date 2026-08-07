import { listEvents } from '../_lib/drizzle/events'
import { computeDerived } from '../../_lib/statistics'

export async function GET() {
  const events = await listEvents()
  // Server-side stats use the default shot and hopper sizes; the client
  // recomputes with the user's configured sizes via useDerived.
  return Response.json(computeDerived(events))
}
