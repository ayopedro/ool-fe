import { createContext, useContext, useState, type ReactNode } from 'react'

export type Role = 'member' | 'admin'
export interface User {
  name: string
  email: string
  role: Role
}

interface AuthValue {
  user: User | null
  login: (email: string, password: string, role: Role) => string | null
  logout: () => void
}

const KEY = 'ool-user'
const AuthContext = createContext<AuthValue | null>(null)

// Mock auth for the front-end prototype only. Replace with a real API.
const DEMO: Record<Role, { email: string; password: string; name: string }> = {
  member: { email: 'member@ool.test', password: 'member123', name: 'Grace Adeyemi' },
  admin: { email: 'admin@ool.test', password: 'admin123', name: 'Pastor Admin' },
}
export const demoCredentials = DEMO

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? 'null')
    } catch {
      return null
    }
  })

  const login: AuthValue['login'] = (email, password, role) => {
    const d = DEMO[role]
    if (email.trim().toLowerCase() !== d.email || password !== d.password) {
      return 'Incorrect email or password.'
    }
    const u = { name: d.name, email: d.email, role }
    localStorage.setItem(KEY, JSON.stringify(u))
    setUser(u)
    return null
  }

  const logout = () => {
    localStorage.removeItem(KEY)
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
