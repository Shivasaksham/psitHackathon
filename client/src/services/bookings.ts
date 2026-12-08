import { api } from './api'
import type { BookingInitiation, BookingItem } from '../types'

export const bookingsService = {
  async create(eventId: string, numberOfTickets: number) {
    const response = await api.post<BookingInitiation>('/bookings', { eventId, numberOfTickets })
    return response.data
  },
  async mine() {
    const response = await api.get<{ success: true; count: number; bookings: BookingItem[] }>('/bookings/mine')
    return response.data.bookings
  },
}
