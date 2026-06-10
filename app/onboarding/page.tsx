/**
 * Onboarding Page
 * Welcome tutorial for new users
 */

"use client"

import { Suspense } from "react"
import { WelcomeTutorial } from "@/components/onboarding/welcome-tutorial"
import { useAuth } from "@/lib/context/auth-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

function OnboardingContent() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      // Redirect to login if not authenticated
      router.push("/login?redirect=/onboarding")
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="container flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">加载中...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return <WelcomeTutorial />
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={
      <div className="container flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">加载中...</p>
        </div>
      </div>
    }>
      <OnboardingContent />
    </Suspense>
  )
}
