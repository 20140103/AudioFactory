/**
 * Settings Page
 * Account, defaults, notifications, and password management
 */

"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/lib/context/auth-context"
import { useToast } from "@/components/ui/toast-provider"
import { parseApiData, parseApiJson } from "@/lib/api/fetch-client"
import {
  GENERATION_LANGUAGES,
  GENERATION_VOICES,
  UI_LOCALES,
} from "@/lib/constants/generation-options"
import type { UserPreferences } from "@/lib/types/user-preferences"
import { DEFAULT_USER_PREFERENCES } from "@/lib/types/user-preferences"
import { Bell, KeyRound, Mic, User, BookOpen, Save } from "lucide-react"

interface SettingsData {
  email: string
  createdAt: string
  profile: {
    quota_limit: number
    quota_used: number
    onboarding_completed: boolean
    preferences: UserPreferences
  }
}

function PreferenceCheckbox({
  id,
  label,
  description,
  checked,
  onChange,
}: {
  id: string
  label: string
  description?: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label htmlFor={id} className="flex items-start gap-3 cursor-pointer">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-4 w-4 rounded border-input"
      />
      <span className="space-y-0.5">
        <span className="text-sm font-medium leading-none">{label}</span>
        {description && (
          <span className="block text-xs text-muted-foreground">{description}</span>
        )}
      </span>
    </label>
  )
}

export default function SettingsPage() {
  const { user } = useAuth()
  const router = useRouter()
  const { addToast } = useToast()
  const queryClient = useQueryClient()

  const [preferences, setPreferences] = React.useState<UserPreferences>(DEFAULT_USER_PREFERENCES)
  const [currentPassword, setCurrentPassword] = React.useState("")
  const [newPassword, setNewPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")

  const { data: settings, isLoading } = useQuery({
    queryKey: ["userSettings"],
    queryFn: async () => {
      const response = await fetch("/api/users/settings", { credentials: "include" })
      if (!response.ok) throw new Error("Failed to load settings")
      return parseApiData<SettingsData>(response)
    },
    enabled: !!user,
  })

  React.useEffect(() => {
    if (settings?.profile.preferences) {
      setPreferences(settings.profile.preferences)
    }
  }, [settings])

  const saveMutation = useMutation({
    mutationFn: async (next: UserPreferences) => {
      const response = await fetch("/api/users/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ preferences: next }),
      })
      const result = await parseApiJson<SettingsData>(response)
      if (result.status === "error") {
        throw new Error(result.error.message)
      }
      return result.data
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["userSettings"], data)
      addToast({ variant: "success", title: "设置已保存" })
    },
    onError: (error) => {
      addToast({
        variant: "error",
        title: "保存失败",
        description: error instanceof Error ? error.message : "请稍后重试",
      })
    },
  })

  const passwordMutation = useMutation({
    mutationFn: async () => {
      if (newPassword !== confirmPassword) {
        throw new Error("两次输入的新密码不一致")
      }
      const response = await fetch("/api/users/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ currentPassword, newPassword }),
      })
      const result = await parseApiJson(response)
      if (result.status === "error") {
        throw new Error(result.error.message)
      }
    },
    onSuccess: () => {
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
      addToast({ variant: "success", title: "密码已更新" })
    },
    onError: (error) => {
      addToast({
        variant: "error",
        title: "密码更新失败",
        description: error instanceof Error ? error.message : "请稍后重试",
      })
    },
  })

  const voices =
    GENERATION_VOICES[preferences.defaultGeneration.languageCode] ??
    GENERATION_VOICES["zh-CN"]

  const quotaPercent = settings
    ? Math.min(100, (settings.profile.quota_used / settings.profile.quota_limit) * 100)
    : 0

  if (!user) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle>需要登录</CardTitle>
          <CardDescription>请先登录以访问设置</CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/login">
            <Button className="w-full">前往登录</Button>
          </Link>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6 pb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="h-5 w-5" />
                账户信息
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoading ? (
                <Skeleton className="h-20 w-full" />
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm text-muted-foreground">邮箱</p>
                      <p className="font-medium">{settings?.email}</p>
                    </div>
                    <Badge variant="secondary">已注册</Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">注册时间</p>
                    <p className="text-sm">
                      {settings?.createdAt
                        ? new Date(settings.createdAt).toLocaleDateString("zh-CN")
                        : "—"}
                    </p>
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">字符配额</p>
                    <div className="flex items-center justify-between text-sm">
                      <span>
                        已用 {settings?.profile.quota_used.toLocaleString()} /{" "}
                        {settings?.profile.quota_limit.toLocaleString()} 字符
                      </span>
                      <span>{quotaPercent.toFixed(1)}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all"
                        style={{ width: `${quotaPercent}%` }}
                      />
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Default generation */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Mic className="h-5 w-5" />
                默认生成参数
              </CardTitle>
              <CardDescription>新建生成任务时的默认语言、语音与语速</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="default-language">默认语言</Label>
                  <Select
                    id="default-language"
                    value={preferences.defaultGeneration.languageCode}
                    onChange={(e) => {
                      const languageCode = e.target.value
                      const firstVoice =
                        GENERATION_VOICES[languageCode]?.[0]?.value ??
                        preferences.defaultGeneration.voiceId
                      setPreferences((prev) => ({
                        ...prev,
                        defaultGeneration: {
                          ...prev.defaultGeneration,
                          languageCode,
                          voiceId: firstVoice,
                        },
                      }))
                    }}
                  >
                    {GENERATION_LANGUAGES.map((lang) => (
                      <option key={lang.value} value={lang.value}>
                        {lang.label}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="default-voice">默认语音</Label>
                  <Select
                    id="default-voice"
                    value={preferences.defaultGeneration.voiceId}
                    onChange={(e) =>
                      setPreferences((prev) => ({
                        ...prev,
                        defaultGeneration: {
                          ...prev.defaultGeneration,
                          voiceId: e.target.value,
                        },
                      }))
                    }
                  >
                    {voices.map((voice) => (
                      <option key={voice.value} value={voice.value}>
                        {voice.label}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="default-speed">
                  默认语速 ({preferences.defaultGeneration.speed.toFixed(1)}x)
                </Label>
                <input
                  id="default-speed"
                  type="range"
                  min={0.5}
                  max={2}
                  step={0.1}
                  value={preferences.defaultGeneration.speed}
                  onChange={(e) =>
                    setPreferences((prev) => ({
                      ...prev,
                      defaultGeneration: {
                        ...prev.defaultGeneration,
                        speed: parseFloat(e.target.value),
                      },
                    }))
                  }
                  className="w-full"
                />
              </div>
            </CardContent>
          </Card>

          {/* Notifications & locale */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Bell className="h-5 w-5" />
                通知与界面
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="ui-locale">界面语言</Label>
                <Select
                  id="ui-locale"
                  value={preferences.locale}
                  onChange={(e) =>
                    setPreferences((prev) => ({
                      ...prev,
                      locale: e.target.value as UserPreferences["locale"],
                    }))
                  }
                >
                  {UI_LOCALES.map((locale) => (
                    <option key={locale.value} value={locale.value}>
                      {locale.label}
                    </option>
                  ))}
                </Select>
                <p className="text-xs text-muted-foreground">
                  完整多语言界面将在后续版本提供，偏好会先保存到您的账户。
                </p>
              </div>
              <Separator />
              <div className="space-y-4">
                <PreferenceCheckbox
                  id="notif-email"
                  label="邮件通知"
                  description="配额预警、账户安全等重要提醒"
                  checked={preferences.notifications.email}
                  onChange={(email) =>
                    setPreferences((prev) => ({
                      ...prev,
                      notifications: { ...prev.notifications, email },
                    }))
                  }
                />
                <PreferenceCheckbox
                  id="notif-inapp"
                  label="应用内通知"
                  description="在平台内显示通知消息"
                  checked={preferences.notifications.inApp}
                  onChange={(inApp) =>
                    setPreferences((prev) => ({
                      ...prev,
                      notifications: { ...prev.notifications, inApp },
                    }))
                  }
                />
                <PreferenceCheckbox
                  id="notif-quota"
                  label="配额提醒"
                  description="配额即将用尽时提醒"
                  checked={preferences.notifications.quotaAlerts}
                  onChange={(quotaAlerts) =>
                    setPreferences((prev) => ({
                      ...prev,
                      notifications: { ...prev.notifications, quotaAlerts },
                    }))
                  }
                />
                <PreferenceCheckbox
                  id="notif-complete"
                  label="生成完成通知"
                  description="批量或长文本生成完成时通知"
                  checked={preferences.notifications.generationComplete}
                  onChange={(generationComplete) =>
                    setPreferences((prev) => ({
                      ...prev,
                      notifications: { ...prev.notifications, generationComplete },
                    }))
                  }
                />
              </div>
            </CardContent>
          </Card>

          {/* Password */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <KeyRound className="h-5 w-5" />
                修改密码
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="current-password">当前密码</Label>
                <Input
                  id="current-password"
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="new-password">新密码</Label>
                  <Input
                    id="new-password"
                    type="password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">确认新密码</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>
              <Button
                variant="outline"
                disabled={
                  passwordMutation.isPending ||
                  !currentPassword ||
                  !newPassword ||
                  !confirmPassword
                }
                onClick={() => passwordMutation.mutate()}
              >
                更新密码
              </Button>
            </CardContent>
          </Card>

          {/* Onboarding */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <BookOpen className="h-5 w-5" />
                新手引导
              </CardTitle>
              <CardDescription>重新查看平台功能介绍</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" onClick={() => router.push("/onboarding")}>
                重新观看引导
              </Button>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button
              onClick={() => saveMutation.mutate(preferences)}
              disabled={saveMutation.isPending || isLoading}
            >
              <Save className="mr-2 h-4 w-4" />
              {saveMutation.isPending ? "保存中…" : "保存设置"}
            </Button>
          </div>
    </div>
  )
}
