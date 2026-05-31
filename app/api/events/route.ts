import { mockStore } from '../../_data/mock-store'
import type { NextRequest } from 'next/server'
import type { CoffeeEvent } from '../../_lib/types'

export async function GET() {
  return Response.json(mockStore.getEvents())
}

export async function POST(request: NextRequest) {
  const body: Omit<CoffeeEvent, 'id'> = await request.json()
  const event = mockStore.addEvent(body)
  return Response.json(event, { status: 201 })
}
