import axios from 'axios'
import type { AxiosError } from 'axios'
import type { ApiErrorResponse } from '../types'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = window.localStorage.getItem('festflow.session')
  if (token) {
    try {
      const session = JSON.parse(token) as { token?: string }
      if (session.token) config.headers.Authorization = `Bearer ${session.token}`
    } catch {
      window.localStorage.removeItem('festflow.session')
    }
  }
  return config
})

export function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const axiosError = error as AxiosError<ApiErrorResponse>
    if (axiosError.response?.data?.message) return axiosError.response.data.message
    if (axiosError.code === 'ERR_NETWORK') {
      return 'Unable to reach the server. Check that the API is running and try again.'
    }
  }

  if (error instanceof Error && error.message) return error.message
  return fallback
}
