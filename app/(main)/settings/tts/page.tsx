/**
 * TTS Platform Settings
 * Configure Edge / Azure / Mock providers
 */

"use client"

import * as React from "react"
import Link from "next/link"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import { useAuth } from "@/lib/context/auth-context"
import { useToast } from "@/components/ui/toast-provider"
import { parseApiData, parseApiJson } from "@/lib/api/fetch-client"
import type { TtsProviderId, TtsSettingsPublic } from "@/lib/types/tts-settings"
import { DEFAULT_TTS_SETTINGS } from "@/lib/types/tts-settings"
import { AZURE_REGIONS } from "@/lib/integrations/tts/registry"
import { cn } from "@/lib/utils"
import { CheckCircle2, AlertCircle, Loader2, Radio, Save, Zap } from "lucide-react"

interface ProviderStatus {
  id: TtsProviderId
  name: string
  description: string
  requiresApiKey: boolean
  configured: boolean
  statusMessage: string
  isActive: boolean
}

interface TtsSettingsResponse {
  settings: TtsSettingsPublic
  providers: ProviderStatus[]
}

type SavePayload = TtsSettingsPublic & {
  azure: TtsSettingsPublic["azure"] & { apiKey?: string }
}

export default function TtsSettingsPage() {
  const { user } = useAuth()
  const { addToast } = useToast()
  const queryClient = useQueryClient()
  const [settings, setSettings] = React.useState<TtsSettingsPublic>({
    ...DEFAULT_TTS_SETTINGS,
    azureApiKeyConfigured: false,
  })
  const [azureApiKeyDraft, setAzureApiKeyDraft] = React.useState("")
  const [testingProvider, setTestingProvider] = React.useState<TtsProviderId | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ["ttsSettings"],
    queryFn: async () => {
      const res = await fetch("/api/settings/tts", { credentials: "include" })
      if (!res.ok) throw new Error("Failed to load TTS settings")
      return parseApiData<TtsSettingsResponse>(res)
    },
    enabled: !!user,
  })

  React.useEffect(() => {
    if (data?.settings) {
      setSettings(data.settings)
      setAzureApiKeyDraft("")
    }
  }, [data])

  const buildSavePayload = (): SavePayload => ({
    ...settings,
    azure: {
      region: settings.azure.region,
      ...(azureApiKeyDraft.trim() ? { apiKey: azureApiKeyDraft.trim() } : {}),
    },
  })

  const isAzureConfigured = settings.azureApiKeyConfigured || !!azureApiKeyDraft.trim()

  const saveMutation = useMutation({
    mutationFn: async (payload: SavePayload) => {
      const res = await fetch("/api/settings/tts", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      })
      const result = await parseApiJson<TtsSettingsResponse>(res)
      if (result.status === "error") throw new Error(result.error.message)
      return result.data
    },
    onSuccess: (saved) => {
      queryClient.setQueryData(["ttsSettings"], saved)
      setAzureApiKeyDraft("")
      addToast({ variant: "success", title: "TTS 配置已保存" })
    },
    onError: (error) => {
      addToast({
        variant: "error",
        title: "保存失败",
        description: error instanceof Error ? error.message : "请稍后重试",
      })
    },
  })

  const testMutation = useMutation({
    mutationFn: async (provider: TtsProviderId) => {
      setTestingProvider(provider)
      const res = await fetch("/api/settings/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          provider,
          azure:
            provider === "azure"
              ? {
                  region: settings.azure.region,
                  ...(azureApiKeyDraft.trim() ? { apiKey: azureApiKeyDraft.trim() } : {}),
                }
              : undefined,
        }),
      })
      const result = await parseApiJson(res)
      if (result.status === "error") throw new Error(result.error.message)
    },
    onSuccess: () => {
      addToast({ variant: "success", title: "连接测试成功" })
    },
    onError: (error) => {
      addToast({
        variant: "error",
        title: "连接测试失败",
        description: error instanceof Error ? error.message : "请检查配置",
      })
    },
    onSettled: () => setTestingProvider(null),
  })

  if (!user) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>需要登录</CardTitle>
          <CardDescription>请先登录以配置 TTS 平台</CardDescription>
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
          <CardTitle className="flex items-center gap-2">
            <Radio className="h-5 w-5" />
            当前 TTS 平台
          </CardTitle>
          <CardDescription>
            选择用于音频合成的语音引擎。配置保存在 D1，立即对全站生效。
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="default" className="text-sm px-3 py-1">
                {data?.providers.find((p) => p.id === settings.activeProvider)?.name ??
                  settings.activeProvider}
              </Badge>
              {isAzureConfigured ? (
                <Badge variant="secondary">
                  Azure Key {settings.azureApiKeyPreview ? settings.azureApiKeyPreview : "已填写"}
                </Badge>
              ) : (
                <Badge variant="outline">Azure Key 未配置</Badge>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="space-y-4">
        {isLoading
          ? [1, 2, 3].map((i) => <Skeleton key={i} className="h-40 w-full" />)
          : data?.providers.map((platform) => {
              const selected = settings.activeProvider === platform.id
              const configured =
                platform.id === "azure" ? isAzureConfigured : platform.configured
              const canSelect = configured || !platform.requiresApiKey

              return (
                <Card
                  key={platform.id}
                  className={cn(
                    "transition-colors cursor-pointer",
                    selected && "ring-2 ring-primary border-primary"
                  )}
                  onClick={() => {
                    if (canSelect) {
                      setSettings((prev) => ({ ...prev, activeProvider: platform.id }))
                    }
                  }}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <CardTitle className="text-base flex items-center gap-2">
                          {platform.name}
                          {selected && (
                            <Badge variant="default" className="text-xs">
                              当前使用
                            </Badge>
                          )}
                        </CardTitle>
                        <CardDescription>{platform.description}</CardDescription>
                      </div>
                      {configured ? (
                        <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
                      ) : (
                        <AlertCircle className="h-5 w-5 text-amber-500 shrink-0" />
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4" onClick={(e) => e.stopPropagation()}>
                    <p className="text-xs text-muted-foreground">{platform.statusMessage}</p>

                    {platform.id === "azure" && (
                      <div className="space-y-4 max-w-md">
                        <div className="space-y-2">
                          <Label htmlFor="azure-api-key">Azure Speech API Key</Label>
                          <Input
                            id="azure-api-key"
                            type="password"
                            autoComplete="off"
                            placeholder={
                              settings.azureApiKeyConfigured
                                ? `已保存 ${settings.azureApiKeyPreview ?? "****"}，留空则不修改`
                                : "粘贴 Azure 订阅密钥"
                            }
                            value={azureApiKeyDraft}
                            onChange={(e) => setAzureApiKeyDraft(e.target.value)}
                          />
                          <p className="text-xs text-muted-foreground">
                            在{" "}
                            <a
                              href="https://portal.azure.com/#view/Microsoft_Azure_ProjectOxford/CognitiveServicesHub/~/SpeechServices"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline"
                            >
                              Azure 门户
                            </a>{" "}
                            创建 Speech 资源后复制密钥，保存后存储于 D1。
                          </p>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="azure-region">Azure 区域</Label>
                          <Select
                            id="azure-region"
                            value={settings.azure.region}
                            onChange={(e) =>
                              setSettings((prev) => ({
                                ...prev,
                                azure: { region: e.target.value },
                              }))
                            }
                          >
                            {AZURE_REGIONS.map((r) => (
                              <option key={r.value} value={r.value}>
                                {r.label}
                              </option>
                            ))}
                          </Select>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={
                          (platform.id === "azure" && !configured) ||
                          (testingProvider === platform.id && testMutation.isPending)
                        }
                        onClick={() => {
                          setSettings((prev) => ({ ...prev, activeProvider: platform.id }))
                          testMutation.mutate(platform.id)
                        }}
                      >
                        {testingProvider === platform.id && testMutation.isPending ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <Zap className="mr-2 h-4 w-4" />
                        )}
                        测试连接
                      </Button>
                      {!canSelect && (
                        <span className="text-xs text-destructive self-center">
                          需先填写 API Key
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">高级选项</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="tts-timeout">请求超时 (ms)</Label>
            <Input
              id="tts-timeout"
              type="number"
              min={5000}
              max={120000}
              step={1000}
              value={settings.timeout}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  timeout: parseInt(e.target.value, 10) || prev.timeout,
                }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tts-retries">最大重试次数</Label>
            <Input
              id="tts-retries"
              type="number"
              min={0}
              max={5}
              value={settings.maxRetries}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  maxRetries: parseInt(e.target.value, 10) || 0,
                }))
              }
            />
          </div>
        </CardContent>
      </Card>

      <Separator />

      <div className="flex justify-end">
        <Button
          onClick={() => saveMutation.mutate(buildSavePayload())}
          disabled={saveMutation.isPending}
        >
          <Save className="mr-2 h-4 w-4" />
          {saveMutation.isPending ? "保存中…" : "保存 TTS 配置"}
        </Button>
      </div>
    </div>
  )
}
