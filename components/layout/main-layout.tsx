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
import { cn } from "@/lib/utils"

interface MainLayoutProps {
  children: React.ReactNode
  showHeader?: boolean
}

export function MainLayout({ children, showHeader = false }: MainLayoutProps) {
  return (
    <div className="flex min-h-screen">
      {/* Desktop Sidebar Navigation - Fixed on left */}
      <SidebarNavigation />

      {/* Mobile Sidebar */}
      <MobileSidebar />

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
