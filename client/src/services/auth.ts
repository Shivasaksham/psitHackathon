import { api } from './api'
import type { AuthResponse } from '../types'

export const authService = {
  async register(input: { name: string; email: string; password: string }) {
    const response = await api.post<AuthResponse>('/auth/register', input)
    return response.data
  },
  async login(input: { email: string; password: string }) {
    const response = await api.post<AuthResponse>('/auth/login', input)
    return response.data
  },
}
