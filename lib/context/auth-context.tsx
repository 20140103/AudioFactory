/**
 * Authentication Context — session via HTTP-only cookies + API routes
 */

"use client"

import * as React from "react"
import type { AuthUser } from "@/lib/auth/types"
import { isDevTestMode } from "@/lib/api/test-mode"
import { parseApiData } from "@/lib/api/fetch-client"

interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  signUp: (email: string, password: string) => Promise<{ error: Error | null }>
  signIn: (email: string, password: string, rememberMe?: boolean) => Promise<{ error: Error | null }>
  signOut: () => Promise<void>
  refreshSession: () => Promise<void>
  mockSignIn: (email?: string) => void
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined)

async function fetchSession(): Promise<AuthUser | null> {
  const res = await fetch("/api/auth/session", { credentials: "include" })
  if (!res.ok) return null
  const data = await parseApiData<{ user: AuthUser | null }>(res)
  return data.user
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    if (typeof window === "undefined") {
      setLoading(false)
      return
    }

    if (isDevTestMode()) {
      setUser({
        id: "test-user-id",
        email: "test@example.com",
        createdAt: new Date().toISOString(),
      })
      setLoading(false)
      return
    }

    fetchSession()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  const signUp = React.useCallback(async (email: string, password: string) => {
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      })
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as {
          error?: { message?: string }
        }
        return { error: new Error(body.error?.message ?? "Registration failed") }
      }
      await refreshSessionInternal(setUser)
      return { error: null }
    } catch (error) {
      return { error: error instanceof Error ? error : new Error(String(error)) }
    }
  }, [])

  const signIn = React.useCallback(async (email: string, password: string, rememberMe = false) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password, rememberMe }),
      })
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as {
          error?: { message?: string }
        }
        return { error: new Error(body.error?.message ?? "Login failed") }
      }
      await refreshSessionInternal(setUser)
      return { error: null }
    } catch (error) {
      return { error: error instanceof Error ? error : new Error(String(error)) }
    }
  }, [])

  const signOut = React.useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" })
    setUser(null)
    if (typeof window !== "undefined") {
      localStorage.removeItem("mock_user")
    }
  }, [])

  const refreshSession = React.useCallback(async () => {
    const sessionUser = await fetchSession()
    setUser(sessionUser)
  }, [])

  const mockSignIn = React.useCallback((email = "demo@audiofactory.com") => {
    if (process.env.NODE_ENV !== "development") return
    const mockUser: AuthUser = {
      id: "mock-user-id-" + Date.now(),
      email,
      createdAt: new Date().toISOString(),
    }
    setUser(mockUser)
    if (typeof window !== "undefined") {
      localStorage.setItem("mock_user", JSON.stringify(mockUser))
    }
  }, [])

  const value: AuthContextValue = {
    user,
    loading,
    signUp,
    signIn,
    signOut,
    refreshSession,
    mockSignIn,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

async function refreshSessionInternal(setUser: (u: AuthUser | null) => void) {
  const sessionUser = await fetchSession()
  setUser(sessionUser)
}

export function useAuth() {
  const context = React.useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
