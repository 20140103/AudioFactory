/**
 * Reset Password Page
 * Handles password reset with token from email link
 */

"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert } from "@/components/ui/alert"
import Link from "next/link"

export default function ResetPasswordPage() {
  const router = useRouter()
  const [password, setPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [success, setSuccess] = React.useState(false)
  const [token, setToken] = React.useState<string | null>(null)

  // Get token from URL hash (Supabase sends it in the hash)
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const hash = window.location.hash
      const params = new URLSearchParams(hash.substring(1))
      const urlParams = new URLSearchParams(window.location.search)
      const tokenFromHash = params.get("access_token")
      const tokenFromQuery = urlParams.get("token")
      setToken(tokenFromHash || tokenFromQuery)

      if (!tokenFromHash && !tokenFromQuery) {
        setError("缺少重置令牌，请从邮件中的链接访问此页面")
      }
    }
  }, [])


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (password !== confirmPassword) {
      setError("密码不匹配")
      return
    }

    if (password.length < 8) {
      setError("密码必须至少8个字符")
      return
    }

    if (!token) {
      setError("缺少重置令牌")
      return
    }

    setLoading(true)

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error?.message || "密码重置失败")
        setLoading(false)
        return
      }

      setSuccess(true)
      setLoading(false)

      // Redirect to login after 2 seconds
      setTimeout(() => {
        router.push("/login")
      }, 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "密码重置失败")
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="container flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>密码重置成功</CardTitle>
            <CardDescription>您的密码已成功重置</CardDescription>
          </CardHeader>
          <CardContent>
            <Alert variant="success">
              密码已重置，正在跳转到登录页面...
            </Alert>
          </CardContent>
          <CardFooter>
            <Link href="/login" className="w-full">
              <Button className="w-full">前往登录</Button>
            </Link>
          </CardFooter>
        </Card>
      </div>
    )
  }

  return (
    <div className="container flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>重置密码</CardTitle>
          <CardDescription>请输入您的新密码</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {error && (
              <Alert variant="error" role="alert">
                {error}
              </Alert>
            )}
            <div className="space-y-2">
              <Label htmlFor="password">新密码</Label>
              <Input
                id="password"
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
              <Label htmlFor="confirmPassword">确认新密码</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="再次输入新密码"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                aria-invalid={error ? "true" : "false"}
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <Button type="submit" className="w-full" disabled={loading || !token} isLoading={loading}>
              {loading ? "重置中..." : "重置密码"}
            </Button>
            <div className="text-sm text-center">
              <Link href="/login" className="text-primary hover:underline">
                返回登录
              </Link>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
