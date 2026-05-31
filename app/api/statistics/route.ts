import { mockStore } from '../../_data/mock-store'
import { computeDerived } from '../../_lib/statistics'

export async function GET() {
  const events = mockStore.getEvents()
  const stats = computeDerived(events)
  return Response.json(stats)
}
