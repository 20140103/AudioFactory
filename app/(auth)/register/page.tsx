/**
 * Registration Page
 */

"use client"

import { SignUpForm } from "@/components/auth/signup-form"

export default function RegisterPage() {
  return (
    <div className="container flex min-h-screen items-center justify-center p-4">
      <SignUpForm />
    </div>
  )
}
