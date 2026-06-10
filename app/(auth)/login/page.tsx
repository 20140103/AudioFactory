/**
 * Login Page
 */

"use client"

import { Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { LoginForm } from "@/components/auth/login-form"

function LoginFormWrapper() {
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get("redirect") || undefined

  return <LoginForm redirectTo={redirectTo} />
}

export default function LoginPage() {
  return (
    <div className="container flex min-h-screen items-center justify-center p-4">
      <Suspense fallback={<div>加载中...</div>}>
        <LoginFormWrapper />
      </Suspense>
    </div>
  )
}
