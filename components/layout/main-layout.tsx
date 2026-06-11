/**
 * Main Layout Component
 * Provides sidebar navigation layout for authenticated pages
 * Based on UX Design Specification - Direction 3: Sidebar Navigation Type
 */

"use client"

import * as React from "react"
import { SidebarNavigation } from "./sidebar-navigation"
import { MobileSidebar } from "./mobile-sidebar"
import { Header } from "./header"
import { GitHubNavLink } from "./github-nav-link"
import { cn } from "@/lib/utils"
import { useAuth } from "@/lib/context/auth-context"

interface MainLayoutProps {
  children: React.ReactNode
  showHeader?: boolean
}

export function MainLayout({ children, showHeader = false }: MainLayoutProps) {
  const { user } = useAuth()

  return (
    <div className="flex min-h-screen">
      {/* Desktop Sidebar Navigation - Fixed on left */}
      <SidebarNavigation />

      {/* Mobile Sidebar */}
      <MobileSidebar />

      {user && (
        <div className="lg:hidden fixed top-4 right-4 z-50">
          <GitHubNavLink className="border bg-background shadow-sm" />
        </div>
      )}

      {/* Main Content Area */}
      <div className={cn("flex-1", "lg:ml-64")}>
        {/* Optional Header for public pages */}
        {showHeader && <Header />}

        {/* Page Content */}
        <main className="flex-1">
          {children}
        </main>
      </div>
    </div>
  )
}
