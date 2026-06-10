/**
 * Onboarding Link Component
 * Link to access onboarding tutorial later
 */

"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Sparkles } from "lucide-react"

interface OnboardingLinkProps {
  variant?: "default" | "outline" | "ghost" | "link"
  className?: string
}

export function OnboardingLink({ variant = "outline", className }: OnboardingLinkProps) {
  return (
    <Link href="/onboarding">
      <Button variant={variant} className={className}>
        <Sparkles className="mr-2 h-4 w-4" />
        查看教程
      </Button>
    </Link>
  )
}
