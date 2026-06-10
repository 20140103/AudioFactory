/**
 * Authentication Context
 * Provides authentication state and methods throughout the app
 */

"use client"

import * as React from "react"
import { createClient } from "@/lib/supabase/client"
import type { User } from "@supabase/supabase-js"
import { isDevTestMode } from "@/lib/api/test-mode"

interface AuthContextValue {
  user: User | null
  loading: boolean
  signUp: (email: string, password: string) => Promise<{ error: Error | null }>
  signIn: (email: string, password: string, rememberMe?: boolean) => Promise<{ error: Error | null }>
  signOut: () => Promise<void>
  refreshSession: () => Promise<void>
  mockSignIn: (email?: string) => void // Mock login for development
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [supabase, setSupabase] = React.useState<ReturnType<typeof createClient> | null>(null)

  // Initialize Supabase client only on client side
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      // Dev-only: auto-login with mock user when Supabase is not configured
      if (isDevTestMode()) {
        const mockUser = {
          id: "test-user-id",
          email: "test@example.com",
          email_confirmed_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          app_metadata: {},
          user_metadata: {},
          aud: "authenticated",
          confirmation_sent_at: undefined,
          recovery_sent_at: undefined,
          last_sign_in_at: new Date().toISOString(),
          role: "authenticated",
          phone: undefined,
          confirmed_at: new Date().toISOString(),
          phone_confirmed_at: undefined,
          invited_at: undefined,
          action_link: undefined,
        } as User
        setUser(mockUser)
        setLoading(false)
        return
      }

      try {
        const client = createClient()
        setSupabase(client)

        // Get initial session
        client.auth.getSession().then(({ data: { session }, error }) => {
          if (error) {
            console.warn("Failed to get session:", error.message)
          }
          setUser(session?.user ?? null)
          setLoading(false)
        }).catch((error) => {
          console.warn("Error getting session:", error)
          setLoading(false)
        })

        // Listen for auth changes
        const {
          data: { subscription },
        } = client.auth.onAuthStateChange((_event, session) => {
          setUser(session?.user ?? null)
          setLoading(false)
        })

        return () => subscription.unsubscribe()
      } catch (error) {
        console.warn("Failed to initialize Supabase client:", error)
        setLoading(false)
      }
    } else {
      setLoading(false)
    }
  }, [])

  const signUp = React.useCallback(async (email: string, password: string) => {
    if (!supabase) {
      return { error: new Error("Supabase client not initialized") }
    }
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
      })

      if (error) {
        return { error }
      }

      // User profile will be created automatically via database trigger
      return { error: null }
    } catch (error) {
      return { error: error instanceof Error ? error : new Error(String(error)) }
    }
  }, [supabase])

  const signIn = React.useCallback(async (email: string, password: string, rememberMe = false) => {
    if (!supabase) {
      return { error: new Error("Supabase client not initialized") }
    }
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        return { error }
      }

      // Session persistence is handled by Supabase
      // "Remember me" can be implemented via session duration settings
      return { error: null }
    } catch (error) {
      return { error: error instanceof Error ? error : new Error(String(error)) }
    }
  }, [supabase])

  const signOut = React.useCallback(async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    setUser(null)
  }, [supabase])

  const refreshSession = React.useCallback(async () => {
    if (!supabase) return
    const { data: { session } } = await supabase.auth.refreshSession()
    setUser(session?.user ?? null)
  }, [supabase])

  // Mock login for development/testing only
  const mockSignIn = React.useCallback((email = "demo@audiofactory.com") => {
    if (process.env.NODE_ENV !== "development") return
    const mockUser = {
      id: "mock-user-id-" + Date.now(),
      email: email,
      email_confirmed_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      app_metadata: {},
      user_metadata: {},
      aud: "authenticated",
      confirmation_sent_at: undefined,
      recovery_sent_at: undefined,
      last_sign_in_at: new Date().toISOString(),
      role: "authenticated",
      phone: undefined,
      confirmed_at: new Date().toISOString(),
      phone_confirmed_at: undefined,
      invited_at: undefined,
      action_link: undefined,
    } as User

    setUser(mockUser)
    // Store mock user in localStorage for persistence
    if (typeof window !== "undefined") {
      localStorage.setItem("mock_user", JSON.stringify(mockUser))
    }
  }, [])

  // Restore mock user from localStorage on mount (development only)
  React.useEffect(() => {
    if (process.env.NODE_ENV !== "development") return
    if (typeof window !== "undefined" && !user && !loading) {
      const storedMockUser = localStorage.getItem("mock_user")
      if (storedMockUser) {
        try {
          const mockUser = JSON.parse(storedMockUser) as User
          setUser(mockUser)
        } catch (e) {
          // Ignore parse errors
        }
      }
    }
  }, [user, loading])

  // Clear mock user on sign out
  const handleSignOut = React.useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut()
    }
    setUser(null)
    if (typeof window !== "undefined") {
      localStorage.removeItem("mock_user")
    }
  }, [supabase])

  const value: AuthContextValue = {
    user,
    loading,
    signUp,
    signIn,
    signOut: handleSignOut,
    refreshSession,
    mockSignIn,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = React.useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
