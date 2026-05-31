import { mockStore } from '../../../_data/mock-store'
import type { NextRequest } from 'next/server'
import type { CoffeeEvent } from '../../../_lib/types'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const body: Partial<Omit<CoffeeEvent, 'id'>> = await request.json()
  const event = mockStore.updateEvent(id, body)
  if (!event) return Response.json({ error: 'Not found' }, { status: 404 })
  return Response.json(event)
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const event = mockStore.getEvents().find(e => e.id === id)
  if (!event) return Response.json({ error: 'Not found' }, { status: 404 })
  return Response.json(event)
}
