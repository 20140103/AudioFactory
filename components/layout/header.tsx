/**
 * Header Component
 * Main navigation header with authentication state
 */

"use client"

import * as React from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/context/auth-context"
import { LogoutButton } from "@/components/auth/logout-button"
import { LoginDialog } from "@/components/auth/login-dialog"
import { SignUpDialog } from "@/components/auth/signup-dialog"
import { Mic, User } from "lucide-react"
import { GitHubNavLink } from "@/components/layout/github-nav-link"

export function Header() {
  const { user, loading } = useAuth()
  const [loginOpen, setLoginOpen] = React.useState(false)
  const [signupOpen, setSignupOpen] = React.useState(false)

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center space-x-6">
            <Link href="/" className="flex items-center space-x-2">
              <Mic className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold">AudioFactory</span>
            </Link>
            <nav className="hidden md:flex items-center space-x-4">
              <Link
                href="/"
                className="text-sm font-medium transition-colors hover:text-primary"
              >
                首页
              </Link>
              {user && (
                <>
                  <Link
                    href="/dashboard"
                    className="text-sm font-medium transition-colors hover:text-primary"
                  >
                    仪表板
                  </Link>
                  <Link
                    href="/library"
                    className="text-sm font-medium transition-colors hover:text-primary"
                  >
                    音频库
                  </Link>
                </>
              )}
              <Link
                href="/generate"
                className="text-sm font-medium transition-colors hover:text-primary"
              >
                生成音频
              </Link>
            </nav>
          </div>
          <div className="flex items-center space-x-4">
            {loading ? (
              <div className="h-9 w-20 animate-pulse rounded-md bg-muted" />
            ) : user ? (
              <>
                <Link href="/dashboard">
                  <Button variant="ghost" className="hidden sm:inline-flex">
                    仪表板
                  </Button>
                </Link>
                <Link href="/generate">
                  <Button variant="default">生成音频</Button>
                </Link>
                <div className="hidden sm:flex items-center space-x-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">{user.email}</span>
                </div>
                <LogoutButton />
              </>
            ) : (
              <>
                <Button variant="ghost" onClick={() => setLoginOpen(true)}>
                  登录
                </Button>
                <Button onClick={() => setSignupOpen(true)}>注册</Button>
              </>
            )}
            <GitHubNavLink />
          </div>
        </div>
      </header>
      <LoginDialog
        open={loginOpen}
        onOpenChange={setLoginOpen}
        onSwitchToSignup={() => setSignupOpen(true)}
      />
      <SignUpDialog
        open={signupOpen}
        onOpenChange={setSignupOpen}
        onSwitchToLogin={() => setLoginOpen(true)}
      />
    </>
  )
}
