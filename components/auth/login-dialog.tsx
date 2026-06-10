/**
 * Login Dialog Component
 * Login form in a dialog/modal
 */

"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Alert } from "@/components/ui/alert"
import { useAuth } from "@/lib/context/auth-context"
import Link from "next/link"

interface LoginDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  redirectTo?: string
  onSwitchToSignup?: () => void
}

export function LoginDialog({ open, onOpenChange, redirectTo, onSwitchToSignup }: LoginDialogProps) {
  const router = useRouter()
  const { signIn, mockSignIn } = useAuth()
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [rememberMe, setRememberMe] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(false)
  const isDevelopment = process.env.NODE_ENV === "development"

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const { error: signInError } = await signIn(email, password, rememberMe)

      if (signInError) {
        if (signInError.message.includes("Invalid login credentials")) {
          setError("邮箱或密码错误")
        } else {
          setError(signInError.message)
        }
        setLoading(false)
        return
      }

      // Close dialog and redirect
      onOpenChange(false)
      const redirect = redirectTo || "/generate"
      router.push(redirect)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "登录失败")
      setLoading(false)
    }
  }

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      // Reset form when closing
      setEmail("")
      setPassword("")
      setError(null)
    }
    onOpenChange(newOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>登录</DialogTitle>
          <DialogDescription>
            登录以访问您的账户和保存的音频文件
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            {error && (
              <Alert variant="error" role="alert">
                {error}
              </Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="dialog-email">邮箱</Label>
              <Input
                id="dialog-email"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                aria-invalid={error ? "true" : "false"}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dialog-password">密码</Label>
              <Input
                id="dialog-password"
                type="password"
                placeholder="输入您的密码"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                aria-invalid={error ? "true" : "false"}
              />
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="dialog-rememberMe"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300"
              />
              <Label htmlFor="dialog-rememberMe" className="text-sm font-normal cursor-pointer">
                记住我
              </Label>
            </div>
          </div>
          <DialogFooter className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              className="w-full sm:w-auto"
            >
              取消
            </Button>
            <Button type="submit" disabled={loading} isLoading={loading} className="w-full sm:w-auto">
              {loading ? "登录中..." : "登录"}
            </Button>
          </DialogFooter>
          {isDevelopment && (
            <div className="pt-2 border-t">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="w-full text-xs"
                onClick={() => {
                  mockSignIn("demo@audiofactory.com")
                  onOpenChange(false)
                  const redirect = redirectTo || "/dashboard"
                  router.push(redirect)
                  router.refresh()
                }}
              >
                🧪 模拟登录（开发模式）
              </Button>
            </div>
          )}
        </form>
        <div className="text-sm text-center space-y-2 pt-2 border-t">
          <div>
            <Link
              href="/forgot-password"
              className="text-primary hover:underline"
              onClick={() => handleOpenChange(false)}
            >
              忘记密码？
            </Link>
          </div>
          <div className="text-muted-foreground">
            还没有账户？{" "}
            {onSwitchToSignup ? (
              <button
                type="button"
                className="text-primary hover:underline"
                onClick={() => {
                  handleOpenChange(false)
                  onSwitchToSignup()
                }}
              >
                注册
              </button>
            ) : (
              <Link
                href="/register"
                className="text-primary hover:underline"
                onClick={() => handleOpenChange(false)}
              >
                注册
              </Link>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
