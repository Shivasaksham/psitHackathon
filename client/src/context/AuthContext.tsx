import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { authService } from '../services/auth'
import type { AuthResponse, User } from '../types'

interface Session {
  token: string
  user: User
}

interface AuthContextValue {
  user: User | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
}

const SESSION_KEY = 'festflow.session'
const AuthContext = createContext<AuthContextValue | null>(null)

function isSession(value: unknown): value is Session {
  if (!value || typeof value !== 'object') return false
  const session = value as Partial<Session>
  return Boolean(session.token && session.user?.id && session.user?.role)
}

function readSession(): Session | null {
  const stored = window.localStorage.getItem(SESSION_KEY)
  if (!stored) return null
  try {
    const session: unknown = JSON.parse(stored)
    if (isSession(session)) return session
  } catch {
    window.localStorage.removeItem(SESSION_KEY)
    return null
  }
  window.localStorage.removeItem(SESSION_KEY)
  return null
}

function saveSession(response: AuthResponse): Session {
  const session = { token: response.token, user: response.user }
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return session
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(readSession)

  const value = useMemo<AuthContextValue>(() => ({
    user: session?.user ?? null,
    isAuthenticated: Boolean(session?.token),
    async login(email, password) {
      setSession(saveSession(await authService.login({ email, password })))
    },
    async register(name, email, password) {
      setSession(saveSession(await authService.register({ name, email, password })))
    },
    logout() {
      window.localStorage.removeItem(SESSION_KEY)
      setSession(null)
    },
  }), [session])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used within AuthProvider')
  return value
}
