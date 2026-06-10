/**
 * Sign Up Dialog Component
 * Registration form in a dialog/modal
 */

"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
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

interface SignUpDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSwitchToLogin?: () => void
}

export function SignUpDialog({ open, onOpenChange, onSwitchToLogin }: SignUpDialogProps) {
  const router = useRouter()
  const { signUp } = useAuth()
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    // Client-side validation
    if (password !== confirmPassword) {
      setError("密码不匹配")
      return
    }

    if (password.length < 8) {
      setError("密码必须至少8个字符")
      return
    }

    setLoading(true)

    try {
      const { error: signUpError } = await signUp(email, password)

      if (signUpError) {
        if (signUpError.message.includes("already registered")) {
          setError("邮箱已经注册")
        } else if (signUpError.message.includes("Password")) {
          setError("密码不符合要求")
        } else {
          setError(signUpError.message)
        }
        setLoading(false)
        return
      }

      // Close dialog and redirect to onboarding
      onOpenChange(false)
      router.push("/onboarding")
    } catch (err) {
      setError(err instanceof Error ? err.message : "注册失败")
      setLoading(false)
    }
  }

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      // Reset form when closing
      setEmail("")
      setPassword("")
      setConfirmPassword("")
      setError(null)
    }
    onOpenChange(newOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>创建账户</DialogTitle>
          <DialogDescription>
            注册以访问完整功能并保存您的音频文件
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
              <Label htmlFor="dialog-signup-email">邮箱</Label>
              <Input
                id="dialog-signup-email"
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
              <Label htmlFor="dialog-signup-password">密码</Label>
              <Input
                id="dialog-signup-password"
                type="password"
                placeholder="至少8个字符"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                aria-invalid={error ? "true" : "false"}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dialog-signup-confirm">确认密码</Label>
              <Input
                id="dialog-signup-confirm"
                type="password"
                placeholder="再次输入密码"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                aria-invalid={error ? "true" : "false"}
              />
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
              {loading ? "注册中..." : "注册"}
            </Button>
          </DialogFooter>
        </form>
        <div className="text-sm text-center pt-2 border-t">
          <span className="text-muted-foreground">已有账户？</span>{" "}
          {onSwitchToLogin ? (
            <button
              type="button"
              className="text-primary hover:underline"
              onClick={() => {
                handleOpenChange(false)
                onSwitchToLogin()
              }}
            >
              登录
            </button>
          ) : (
            <Link
              href="/login"
              className="text-primary hover:underline"
              onClick={() => handleOpenChange(false)}
            >
              登录
            </Link>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
