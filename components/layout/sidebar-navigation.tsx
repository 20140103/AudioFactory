/**
 * Sidebar Navigation Component
 * Main navigation sidebar with project switcher and quota display
 * Based on UX Design Specification - Direction 3: Sidebar Navigation Type
 */

"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Mic, FolderOpen, FileAudio, FileText, Settings, Zap } from "lucide-react"
import { ProjectSwitcher } from "@/components/layout/project-switcher"
import { QuotaDisplay } from "@/components/layout/quota-display"
import { GitHubNavLink } from "@/components/layout/github-nav-link"
import { useAuth } from "@/lib/context/auth-context"

interface NavItem {
  label: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  requiresAuth?: boolean
}

const navItems: NavItem[] = [
  { label: "仪表盘", href: "/dashboard", icon: FolderOpen, requiresAuth: true },
  { label: "音频库", href: "/library", icon: FileAudio, requiresAuth: true },
  { label: "批量生成", href: "/batch-generate", icon: Zap, requiresAuth: true },
  { label: "模板", href: "/templates", icon: FileText, requiresAuth: true },
  { label: "设置", href: "/settings", icon: Settings, requiresAuth: true },
]

export function SidebarNavigation() {
  const pathname = usePathname()
  const { user } = useAuth()

  // Filter nav items based on auth status
  const visibleNavItems = navItems.filter(
    (item) => !item.requiresAuth || user
  )

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 border-r bg-gray-50 dark:bg-gray-900 flex flex-col z-40 hidden lg:flex">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 px-6 py-4 border-b hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
        <Mic className="h-6 w-6 text-primary" />
        <span className="text-xl font-bold">AudioFactory</span>
      </Link>

      {/* Project Switcher */}
      {user && (
        <div className="px-4 py-3 border-b">
          <ProjectSwitcher />
        </div>
      )}

      {/* Navigation Menu */}
      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        {visibleNavItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href ||
            (item.href !== "/" && pathname?.startsWith(item.href))

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-gradient-to-r from-purple-100 to-cyan-100 text-purple-700 dark:from-purple-900 dark:to-cyan-900 dark:text-purple-200"
                  : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              )}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* GitHub + Quota */}
      <div className="px-4 py-4 border-t space-y-3">
        <div className="flex items-center gap-2 px-1">
          <GitHubNavLink />
          <span className="text-sm text-muted-foreground">GitHub</span>
        </div>
        {user && <QuotaDisplay />}
      </div>
    </aside>
  )
}
