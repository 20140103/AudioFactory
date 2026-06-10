/**
 * Logout Button Component
 * Button to sign out the current user
 */

"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/context/auth-context"

export function LogoutButton() {
  const router = useRouter()
  const { signOut } = useAuth()
  const [loading, setLoading] = React.useState(false)

  const handleLogout = async () => {
    setLoading(true)
    try {
      await signOut()
      router.push("/")
      router.refresh()
    } catch (error) {
      console.error("Logout error:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      variant="secondary"
      onClick={handleLogout}
      disabled={loading}
      isLoading={loading}
    >
      {loading ? "退出中..." : "退出"}
    </Button>
  )
}
