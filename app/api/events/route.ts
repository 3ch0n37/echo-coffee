import type { NextRequest } from 'next/server'
import type { CoffeeEvent } from '../../_lib/types'
import { listEvents, createEvent } from '../_lib/drizzle/events'

export async function GET() {
  return Response.json(await listEvents())
}

export async function POST(request: NextRequest) {
  const body: Omit<CoffeeEvent, 'id'> = await request.json()
  const event = await createEvent(body)
  return Response.json(event, { status: 201 })
}
