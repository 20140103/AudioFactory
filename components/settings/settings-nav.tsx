"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Settings, Cpu } from "lucide-react"

const tabs = [
  { href: "/settings", label: "通用设置", icon: Settings, exact: true },
  { href: "/settings/tts", label: "TTS 平台", icon: Cpu, exact: false },
]

export function SettingsNav() {
  const pathname = usePathname()

  return (
    <nav className="flex gap-2 border-b pb-2 overflow-x-auto">
      {tabs.map((tab) => {
        const Icon = tab.icon
        const isActive = tab.exact
          ? pathname === tab.href
          : pathname === tab.href || pathname?.startsWith(`${tab.href}/`)

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors",
              isActive
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="h-4 w-4" />
            {tab.label}
          </Link>
        )
      })}
    </nav>
  )
}
