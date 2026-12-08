import { api } from './api'
import type { EventItem, EventStatus } from '../types'

export interface EventInput {
  title: string
  description: string
  category: EventItem['category']
  date: string
  venue: string
  price: number
  capacity?: number
  image: string
  status?: EventStatus
}

export const eventsService = {
  async list() {
    const response = await api.get<{ success: true; count: number; events: EventItem[] }>('/events')
    return response.data.events
  },
  async get(id: string) {
    const response = await api.get<{ success: true; event: EventItem }>(`/events/${id}`)
    return response.data.event
  },
  async create(input: EventInput) {
    const response = await api.post<{ success: true; event: EventItem }>('/events', input)
    return response.data.event
  },
  async update(id: string, input: Partial<EventInput>) {
    const response = await api.put<{ success: true; event: EventItem }>(`/events/${id}`, input)
    return response.data.event
  },
  async remove(id: string) {
    await api.delete(`/events/${id}`)
  },
}
