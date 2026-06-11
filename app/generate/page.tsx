"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle, AlertIcon } from "@/components/ui/alert"
import { SkipToContent } from "@/components/ui/skip-to-content"
import { AudioPlayer } from "@/components/ui/audio-player"
import { Headphones, Save } from "lucide-react"
import { Header } from "@/components/layout/header"
import { SidebarNavigation } from "@/components/layout/sidebar-navigation"
import { useAuth } from "@/lib/context/auth-context"
import { cn } from "@/lib/utils"
import { parseApiData, parseApiJson } from "@/lib/api/fetch-client"
import { USER_QUOTA_QUERY_KEY } from "@/lib/hooks/use-user-quota"
import { GenerateLoadingSkeleton } from "@/components/ui/route-loading"

// Mock data for guest experience
const GUEST_LIMITS = {
  maxDailyDownloads: 5,
}

const GUEST_DOWNLOADED_KEYS_STORAGE = "guest-downloaded-keys"

const MAX_TEXT_LENGTH = 5000

// Mock language and voice data
const MOCK_LANGUAGES = [
  { value: "zh-CN", label: "中文 (简体)" },
  { value: "en-US", label: "English (US)" },
  { value: "ja-JP", label: "日本語" },
  { value: "ko-KR", label: "한국어" },
  { value: "es-ES", label: "Español" },
]

const MOCK_VOICES: Record<string, Array<{ value: string; label: string; description?: string }>> = {
  "zh-CN": [
    { value: "zh-CN-XiaoxiaoNeural", label: "晓晓 (女声)", description: "自然、友好" },
    { value: "zh-CN-YunxiNeural", label: "云希 (男声)", description: "温暖、专业" },
    { value: "zh-CN-YunyangNeural", label: "云扬 (男声)", description: "清晰、有力" },
  ],
  "en-US": [
    { value: "en-US-AriaNeural", label: "Aria (Female)", description: "Natural, friendly" },
    { value: "en-US-DavisNeural", label: "Davis (Male)", description: "Warm, professional" },
    { value: "en-US-GuyNeural", label: "Guy (Male)", description: "Clear, confident" },
  ],
  "ja-JP": [
    { value: "ja-JP-NanamiNeural", label: "七海 (女声)", description: "自然、優しい" },
    { value: "ja-JP-KeitaNeural", label: "慶太 (男声)", description: "温かみ、専門的" },
    { value: "ja-JP-DaichiNeural", label: "大智 (男声)", description: "明確、力強い" },
  ],
  "ko-KR": [
    { value: "ko-KR-SunHiNeural", label: "선희 (女声)", description: "자연스럽고 친근함" },
    { value: "ko-KR-InJoonNeural", label: "인준 (男声)", description: "따뜻하고 전문적" },
    { value: "ko-KR-BongJinNeural", label: "봉진 (男声)", description: "명확하고 강력함" },
  ],
  "es-ES": [
    { value: "es-ES-ElviraNeural", label: "Elvira (Femenino)", description: "Natural, amigable" },
    { value: "es-ES-AlvaroNeural", label: "Álvaro (Masculino)", description: "Cálido, profesional" },
    { value: "es-ES-ManuelNeural", label: "Manuel (Masculino)", description: "Claro, confiado" },
  ],
}

const MOCK_STYLES = [
  { value: "default", label: "默认" },
  { value: "cheerful", label: " cheerful" },
  { value: "sad", label: "悲伤" },
  { value: "angry", label: "愤怒" },
  { value: "fearful", label: "恐惧" },
  { value: "disgruntled", label: "不满" },
  { value: "serious", label: "严肃" },
  { value: "affectionate", label: "亲切" },
  { value: "gentle", label: "温和" },
  { value: "lyrical", label: "抒情" },
]

interface GenerationFormState {
  text: string
  language: string
  voice: string
  style?: string
  speed: number
  groupId?: string | null
}

// Default preset texts for quick selection
const DEFAULT_TEXTS = ["你好", "吃饭", "出门", "抱抱", "等一会儿"]

interface PreviewAudio {
  url: string
  audioBase64: string
  previewId?: string
  format: string
  duration: number
  filename: string
  paramsKey: string
  savedId?: string
}

function buildParamsKey(state: GenerationFormState): string {
  return JSON.stringify({
    text: state.text,
    language: state.language,
    voice: state.voice,
    style: state.style || "",
    speed: state.speed,
    groupId: state.groupId || "",
  })
}

function createAudioBlobUrl(base64: string, format: string): string {
  const mime =
    format === "mp3" ? "audio/mpeg" : format === "wav" ? "audio/wav" : `audio/${format}`
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return URL.createObjectURL(new Blob([bytes], { type: mime }))
}

function getDownloadTrackKey(preview: PreviewAudio): string {
  return preview.previewId ?? preview.paramsKey
}

function loadDownloadedKeys(): Set<string> {
  if (typeof window === "undefined") return new Set()
  try {
    const raw = sessionStorage.getItem(GUEST_DOWNLOADED_KEYS_STORAGE)
    return new Set(raw ? JSON.parse(raw) : [])
  } catch {
    return new Set()
  }
}

function saveDownloadedKeys(keys: Set<string>) {
  sessionStorage.setItem(GUEST_DOWNLOADED_KEYS_STORAGE, JSON.stringify([...keys]))
}

function buildGenerationPayload(
  formState: GenerationFormState,
  extra?: Record<string, unknown>
) {
  return {
    text: formState.text,
    languageCode: formState.language,
    voiceId: formState.voice,
    style: formState.style || undefined,
    speed: formState.speed,
    groupId: formState.groupId || undefined,
    ...extra,
  }
}

function GeneratePageContent() {
  const { user, loading } = useAuth()
  const isGuest = !loading && !user
  const queryClient = useQueryClient()
  const searchParams = useSearchParams()

  // Set default values: Chinese language, first Chinese voice, normal speed
  const defaultLanguage = "zh-CN"
  const defaultVoice = MOCK_VOICES[defaultLanguage]?.[0]?.value || ""

  const [formState, setFormState] = useState<GenerationFormState>({
    text: "",
    language: defaultLanguage,
    voice: defaultVoice,
    style: "",
    speed: 1.0,
    groupId: null,
  })

  // Fetch groups for authenticated users
  const { data: groupsData } = useQuery({
    queryKey: ["groups"],
    queryFn: async () => {
      const response = await fetch("/api/groups")
      if (!response.ok) {
        throw new Error("Failed to fetch groups")
      }
      return await parseApiData<unknown[]>(response)
    },
    enabled: !!user,
    staleTime: 60000, // 1 minute
  })

  // Load user default preferences when logged in (unless template URL param)
  useEffect(() => {
    const templateId = searchParams?.get("template")
    if (!user || templateId) return

    fetch("/api/users/settings", { credentials: "include" })
      .then(async (res) => {
        if (!res.ok) return
        const data = await parseApiData<{
          profile: {
            preferences: {
              defaultGeneration: {
                languageCode: string
                voiceId: string
                speed: number
              }
            }
          }
        }>(res)
        const defaults = data.profile.preferences.defaultGeneration
        setFormState((prev) => ({
          ...prev,
          language: defaults.languageCode,
          voice: defaults.voiceId,
          speed: defaults.speed,
        }))
      })
      .catch(() => {})
  }, [user, searchParams])

  // Load template if template ID is in URL
  useEffect(() => {
    const templateId = searchParams?.get("template")
    if (templateId && user) {
      // Fetch template and apply to form
      fetch(`/api/templates/${templateId}`)
        .then(async (res) => {
          const template = await parseApiData<{
            language_code: string
            voice_id: string
            style?: string | null
            speed: number
          }>(res)
          setFormState((prev) => ({
            ...prev,
            language: template.language_code,
            voice: template.voice_id,
            style: template.style || "",
            speed: template.speed,
          }))
        })
        .catch((error) => {
          console.error("Failed to load template:", error)
        })
    }
  }, [searchParams, user])

  const [isPreviewing, setIsPreviewing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [previewAudio, setPreviewAudio] = useState<PreviewAudio | null>(null)
  const [guestDownloadUsage, setGuestDownloadUsage] = useState(0)
  const [downloadedKeys, setDownloadedKeys] = useState<Set<string>>(() => new Set())

  const paramsKey = buildParamsKey(formState)

  useEffect(() => {
    if (previewAudio && previewAudio.paramsKey !== paramsKey) {
      if (previewAudio.url.startsWith("blob:")) {
        URL.revokeObjectURL(previewAudio.url)
      }
      setPreviewAudio(null)
    }
  }, [paramsKey, previewAudio])

  useEffect(() => {
    return () => {
      if (previewAudio?.url.startsWith("blob:")) {
        URL.revokeObjectURL(previewAudio.url)
      }
    }
  }, [previewAudio?.url])

  useEffect(() => {
    if (!isGuest) return
    setDownloadedKeys(loadDownloadedKeys())
    fetch("/api/guest/usage", { credentials: "include" })
      .then(async (res) => {
        if (!res.ok) return
        const data = await parseApiData<{ used: number }>(res)
        setGuestDownloadUsage(data.used)
      })
      .catch(() => {})
  }, [isGuest])

  const availableVoices = formState.language
    ? MOCK_VOICES[formState.language] || []
    : []

  // Enhanced text validation
  const textLength = formState.text.length
  const minLength = 1
  const maxLength = MAX_TEXT_LENGTH
  const warningThreshold = Math.floor(maxLength * 0.9) // 90% of max

  const getTextValidation = () => {
    if (textLength === 0) {
      return {
        isValid: false,
        error: "请输入文本内容",
        warning: undefined,
      }
    }
    if (textLength < minLength) {
      return {
        isValid: false,
        error: `文本至少需要 ${minLength} 个字符`,
        warning: undefined,
      }
    }
    if (textLength > maxLength) {
      return {
        isValid: false,
        error: `文本长度不能超过 ${maxLength} 个字符（当前：${textLength}）`,
        warning: undefined,
      }
    }
    if (textLength >= warningThreshold) {
      return {
        isValid: true,
        error: undefined,
        warning: `接近字符限制（${textLength}/${maxLength}）`,
      }
    }
    return {
      isValid: true,
      error: undefined,
      warning: undefined,
    }
  }

  const textValidation = getTextValidation()
  const isTextValid = textValidation.isValid
  const isFormValid =
    isTextValid && formState.language && formState.voice && formState.speed > 0

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value
    // Allow input up to max length (validation will show error if exceeded)
    // This allows users to see the full error message
    setFormState((prev) => ({ ...prev, text: newText }))
  }

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLanguage = e.target.value
    const availableVoicesForLanguage = MOCK_VOICES[newLanguage] || []
    const defaultVoiceForLanguage = availableVoicesForLanguage[0]?.value || ""

    setFormState((prev) => ({
      ...prev,
      language: newLanguage,
      voice: defaultVoiceForLanguage, // Auto-select first voice when language changes
    }))
  }

  const handleVoiceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormState((prev) => ({ ...prev, voice: e.target.value }))
  }

  const handleStyleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormState((prev) => ({ ...prev, style: e.target.value }))
  }

  const handleSpeedChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const speed = parseFloat(e.target.value)
    if (speed >= 0.5 && speed <= 2.0) {
      setFormState((prev) => ({ ...prev, speed }))
    }
  }

  const handlePreview = async () => {
    if (!isFormValid) return

    setIsPreviewing(true)
    setError(null)

    try {
      const response = await fetch("/api/audio/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(buildGenerationPayload(formState, { save: false })),
      })

      const result = await parseApiJson<{
        saved: boolean
        previewId?: string
        audioBase64?: string
        url?: string
        format: string
        duration?: number | null
      }>(response)

      if (result.status === "error") {
        throw new Error(result.error.message || "试听生成失败")
      }

      const { format, duration: rawDuration } = result.data
      const duration = rawDuration ?? 0
      let url: string
      let audioBase64 = result.data.audioBase64 ?? ""

      if (audioBase64) {
        url = createAudioBlobUrl(audioBase64, format)
      } else if (result.data.url) {
        url = result.data.url
        audioBase64 = ""
      } else {
        throw new Error("试听音频数据无效")
      }

      if (previewAudio?.url.startsWith("blob:")) {
        URL.revokeObjectURL(previewAudio.url)
      }

      setPreviewAudio({
        url,
        audioBase64,
        previewId: result.data.previewId,
        format,
        duration,
        filename: `preview-${Date.now()}.${format}`,
        paramsKey,
      })
    } catch (err) {
      console.error("Preview error:", err)
      setError(err instanceof Error ? err.message : "试听生成失败，请稍后重试")
    } finally {
      setIsPreviewing(false)
    }
  }

  const handleSave = async () => {
    if (!user || isGuest) return
    if (!isFormValid || !previewAudio || previewAudio.paramsKey !== paramsKey) return

    setIsSaving(true)
    setError(null)

    try {
      const response = await fetch("/api/audio/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(
          buildGenerationPayload(formState, {
            save: true,
            previewId: previewAudio.previewId,
            ...(previewAudio.previewId
              ? {}
              : {
                  audioBase64: previewAudio.audioBase64 || undefined,
                  format: previewAudio.format,
                  duration: previewAudio.duration || undefined,
                }),
          })
        ),
      })

      const result = await parseApiJson<{
        saved: boolean
        id?: string | null
        url: string
        format: string
        duration?: number
      }>(response)

      if (result.status === "error") {
        throw new Error(result.error.message || "保存失败")
      }

      setPreviewAudio((prev) =>
        prev
          ? {
              ...prev,
              savedId: result.data.id ?? undefined,
              url: result.data.url,
            }
          : null
      )

      queryClient.invalidateQueries({ queryKey: USER_QUOTA_QUERY_KEY })
    } catch (err) {
      console.error("Save error:", err)
      setError(err instanceof Error ? err.message : "保存失败，请稍后重试")
    } finally {
      setIsSaving(false)
    }
  }

  const handleDownload = async () => {
    if (!previewAudio || isDownloading) return

    const trackKey = getDownloadTrackKey(previewAudio)
    const alreadyDownloaded = downloadedKeys.has(trackKey)

    if (isGuest && !alreadyDownloaded) {
      setIsDownloading(true)
      setError(null)

      try {
        const response = await fetch("/api/guest/download", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            previewId: previewAudio.previewId,
            contentKey: previewAudio.paramsKey,
          }),
        })

        const result = await parseApiJson<{
          counted?: boolean
          used?: number
          kvEnabled?: boolean
        }>(response)

        if (result.status === "error") {
          throw new Error(result.error.message || "下载失败")
        }

        if (result.data.kvEnabled === false) {
          if (guestDownloadUsage >= GUEST_LIMITS.maxDailyDownloads) {
            throw new Error(
              `已达到今日下载限制（${GUEST_LIMITS.maxDailyDownloads} 次）`
            )
          }
          setGuestDownloadUsage((prev) => prev + 1)
        } else if (result.data.counted) {
          setGuestDownloadUsage(result.data.used ?? guestDownloadUsage)
        }

        const nextKeys = new Set(downloadedKeys).add(trackKey)
        setDownloadedKeys(nextKeys)
        saveDownloadedKeys(nextKeys)
      } catch (err) {
        setError(err instanceof Error ? err.message : "下载失败，请稍后重试")
        setIsDownloading(false)
        return
      }

      setIsDownloading(false)
    }

    if (previewAudio.savedId && user) {
      window.location.href = `/api/audio/${previewAudio.savedId}/download?download=1`
      return
    }

    const link = document.createElement("a")
    link.href = previewAudio.url
    link.download = previewAudio.filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const currentDownloadKey = previewAudio ? getDownloadTrackKey(previewAudio) : null
  const guestCanDownloadNew =
    !isGuest ||
    !currentDownloadKey ||
    guestDownloadUsage < GUEST_LIMITS.maxDailyDownloads ||
    downloadedKeys.has(currentDownloadKey)

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">加载中...</p>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen">
      {/* Sidebar for authenticated users */}
      {user && <SidebarNavigation />}

      {/* Main Content */}
      <div className={cn("flex-1", user && "ml-64")}>
        {isGuest && <Header />}
        <main className="flex-1 container mx-auto p-4 tablet:p-6 desktop:p-8 pb-36 lg:pb-8">
          <SkipToContent />
          <div
            id="main-content"
            className={cn("mx-auto space-y-4", "max-w-6xl")}
          >
            {user && (
              <div className="space-y-1">
                <h1 className="text-2xl tablet:text-3xl font-bold">音频生成</h1>
                <p className="text-sm text-muted-foreground">
                  左侧编辑文本与参数，右侧试听并保存
                </p>
              </div>
            )}

            <div className="grid gap-6 lg:grid-cols-5 lg:items-start">
              {/* 左侧：文本 + TTS 参数 */}
              <div className="lg:col-span-3 space-y-4">
                <Card className={cn(
                  user ? "" : "border-2 border-primary/20 shadow-md"
                )}>
                  {user && (
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">文本与语音参数</CardTitle>
                    </CardHeader>
                  )}
                  {isGuest && (
                    <CardHeader className="pb-4">
                      <CardTitle className="text-2xl">
                        输入文本，立即生成
                      </CardTitle>
                      <CardDescription className="text-base">
                        默认参数已配置，您只需输入文本即可生成高质量语音
                      </CardDescription>
                    </CardHeader>
                  )}
                  <CardContent className={cn("space-y-4", isGuest && "pt-6")}>
                    {/* Text Input */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="text-input" className={cn(
                          isGuest && "text-lg font-semibold"
                        )}>
                          {user ? "文本内容" : "输入要转换的文本"}
                        </Label>
                        <span
                          className={`text-sm font-medium ${!textValidation.isValid
                            ? "text-destructive"
                            : textValidation.warning
                              ? "text-warning"
                              : "text-muted-foreground"
                            }`}
                        >
                          {textLength} / {maxLength} 字符
                        </span>
                      </div>
                      <Textarea
                        id="text-input"
                        placeholder={user
                          ? `输入要转换为语音的文本（至少1个字符，最多${maxLength}字符）...`
                          : "例如：抱抱、坐下、过来..."}
                        value={formState.text}
                        onChange={handleTextChange}
                        rows={user ? 4 : 4}
                        className={cn(
                          isGuest && "text-lg"
                        )}
                        error={!textValidation.isValid && !!textValidation.error}
                        errorMessage={textValidation.error}
                        aria-describedby="text-input-help text-input-status"
                        aria-invalid={!textValidation.isValid}
                      />
                      <div id="text-input-status" className="space-y-1">
                        {textValidation.warning && !textValidation.error && (
                          <p className="text-sm text-warning" role="status">
                            {textValidation.warning}
                          </p>
                        )}
                        {user && (
                          <p
                            id="text-input-help"
                            className="text-xs text-muted-foreground"
                          >
                            输入要转换为语音的文本
                          </p>
                        )}
                        {isGuest && (
                          <p
                            id="text-input-help"
                            className="text-xs text-muted-foreground"
                          >
                            {textLength >= 1 && textLength <= 10 ? (
                              <span className="text-info">
                                ✓ 适合嵌入式设备用例（1-10字符）
                              </span>
                            ) : (
                              <span>最多 {maxLength} 字符</span>
                            )}
                          </p>
                        )}
                      </div>
                      {/* Quick text selection buttons - More prominent for guests */}
                      <div className={cn(
                        "flex flex-wrap gap-2 mt-2",
                        isGuest && "mt-4"
                      )}>
                        <span className={cn(
                          "text-xs text-muted-foreground self-center mr-2",
                          isGuest && "text-sm"
                        )}>
                          {user ? "快速选择：" : "或选择示例："}
                        </span>
                        {DEFAULT_TEXTS.map((defaultText) => (
                          <Button
                            key={defaultText}
                            type="button"
                            variant={user ? "outline" : "secondary"}
                            size={user ? "sm" : "default"}
                            onClick={() => {
                              setFormState((prev) => ({ ...prev, text: defaultText }))
                            }}
                            className={cn(
                              user ? "text-xs" : "text-sm"
                            )}
                          >
                            {defaultText}
                          </Button>
                        ))}
                      </div>
                    </div>

                    {user && (
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <Label htmlFor="language-select">语言</Label>
                          <Select
                            id="language-select"
                            value={formState.language}
                            onChange={handleLanguageChange}
                            aria-describedby="language-select-status"
                            aria-live="polite"
                          >
                            <option value="">选择语言</option>
                            {MOCK_LANGUAGES.map((lang) => (
                              <option key={lang.value} value={lang.value}>
                                {lang.label}
                              </option>
                            ))}
                          </Select>
                          <div id="language-select-status" className="sr-only" aria-live="polite">
                            {formState.language
                              ? `已选择语言：${MOCK_LANGUAGES.find((l) => l.value === formState.language)?.label}`
                              : "未选择语言"}
                          </div>
                        </div>

                        {formState.language && (
                          <div className="space-y-1.5">
                            <Label htmlFor="voice-select">语音</Label>
                            <Select
                              id="voice-select"
                              value={formState.voice}
                              onChange={handleVoiceChange}
                              disabled={!formState.language}
                              aria-describedby="voice-select-status"
                              aria-live="polite"
                            >
                              <option value="">选择语音</option>
                              {availableVoices.map((voice) => (
                                <option key={voice.value} value={voice.value}>
                                  {voice.label}
                                </option>
                              ))}
                            </Select>
                            <div id="voice-select-status" className="sr-only" aria-live="polite">
                              {formState.voice
                                ? `已选择语音：${availableVoices.find((v) => v.value === formState.voice)?.label}`
                                : "未选择语音"}
                            </div>
                          </div>
                        )}

                        <div className="space-y-1.5">
                          <Label htmlFor="style-select">风格（可选）</Label>
                          <Select
                            id="style-select"
                            value={formState.style || ""}
                            onChange={handleStyleChange}
                          >
                            <option value="">默认</option>
                            {MOCK_STYLES.map((style) => (
                              <option key={style.value} value={style.value}>
                                {style.label}
                              </option>
                            ))}
                          </Select>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <Label htmlFor="speed-input">语速</Label>
                            <span className="text-xs text-muted-foreground">
                              {formState.speed.toFixed(1)}x
                            </span>
                          </div>
                          <input
                            id="speed-input"
                            type="range"
                            min="0.5"
                            max="2.0"
                            step="0.1"
                            value={formState.speed}
                            onChange={handleSpeedChange}
                            className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer"
                            aria-label="语速调整"
                          />
                        </div>

                        {groupsData && (
                          <div className="space-y-1.5 sm:col-span-2">
                            <Label htmlFor="group-select">分组（可选）</Label>
                            <Select
                              id="group-select"
                              value={formState.groupId || ""}
                              onChange={(e) => {
                                setFormState((prev) => ({
                                  ...prev,
                                  groupId: e.target.value || null,
                                }))
                              }}
                            >
                              <option value="">未分组</option>
                              {(groupsData as Array<{ id: string; name: string }>).map((group) => (
                                <option key={group.id} value={group.id}>
                                  {group.name}
                                </option>
                              ))}
                            </Select>
                          </div>
                        )}
                      </div>
                    )}

                    {/* 访客：预设参数摘要 */}
                    {isGuest && (
                      <div className="p-3 bg-muted/30 rounded-lg border border-border">
                        <p className="text-xs text-muted-foreground">
                          <span className="font-medium">当前配置：</span>
                          {MOCK_LANGUAGES.find((l) => l.value === formState.language)?.label} ·
                          {availableVoices.find((v) => v.value === formState.voice)?.label} ·
                          语速 {formState.speed.toFixed(1)}x
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          默认参数已优化，可直接使用。如需修改，请注册账户。
                        </p>
                      </div>
                    )}

                  </CardContent>
                </Card>
              </div>

              {/* 右侧：固定试听与保存面板 */}
              <div className="lg:col-span-2">
                <div
                  className={cn(
                    "space-y-4",
                    "max-lg:fixed max-lg:bottom-0 max-lg:left-0 max-lg:right-0 max-lg:z-30",
                    "max-lg:border-t max-lg:bg-background/95 max-lg:backdrop-blur max-lg:p-4 max-lg:shadow-[0_-4px_24px_rgba(0,0,0,0.08)]",
                    "lg:sticky lg:top-6 lg:self-start"
                  )}
                >
                  {error && (
                    <Alert variant="error">
                      <AlertIcon variant="error" />
                      <AlertTitle>操作失败</AlertTitle>
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <Card className={cn(isGuest && "border-2 border-primary/20 shadow-md")}>
                    <CardHeader className="pb-3 max-lg:hidden">
                      <CardTitle className="text-lg">
                        {isGuest
                          ? "试听与下载"
                          : previewAudio?.savedId
                            ? "✓ 已保存"
                            : "试听与保存"}
                      </CardTitle>
                      <CardDescription className="text-xs">
                        {isGuest
                          ? previewAudio
                            ? "满意后下载到本地"
                            : "配置完成后点击试听"
                          : previewAudio
                            ? previewAudio.savedId
                              ? "可在音频库查看或下载"
                              : "满意后保存到音频库"
                            : "配置完成后点击试听"}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 max-lg:pt-4">
                      {isPreviewing && (
                        <div className="generation-pulse justify-center py-2" role="status" aria-live="polite">
                          <span className="generation-pulse-dot" />
                          <span className="generation-pulse-dot" />
                          <span className="generation-pulse-dot" />
                          <span>正在合成语音…</span>
                        </div>
                      )}

                      {previewAudio ? (
                        <div className="animate-in-fade">
                          <AudioPlayer
                            src={previewAudio.url}
                            title="试听音频"
                            onDownload={() => {
                              void handleDownload()
                            }}
                            showDownload={!isGuest || guestCanDownloadNew}
                          />
                        </div>
                      ) : (
                        <div className="hidden lg:block rounded-lg border border-dashed bg-muted/30 px-4 py-6 text-center text-sm text-muted-foreground">
                          尚未生成试听，请先点击「试听」
                        </div>
                      )}

                      <div className="flex flex-col gap-2">
                        <Button
                          onClick={handlePreview}
                          disabled={!isFormValid || isPreviewing || isSaving || isDownloading}
                          isLoading={isPreviewing}
                          className={cn(
                            "w-full",
                            isGuest && "h-12 bg-gradient-brand hover:opacity-90"
                          )}
                          size="lg"
                        >
                          <Headphones className="mr-2 h-4 w-4" />
                          {isPreviewing
                            ? "生成试听中..."
                            : previewAudio
                              ? "重新试听"
                              : "试听"}
                        </Button>

                        {user && previewAudio && !previewAudio.savedId && (
                          <Button
                            onClick={handleSave}
                            disabled={
                              isSaving ||
                              isPreviewing ||
                              isDownloading ||
                              previewAudio.paramsKey !== paramsKey
                            }
                            isLoading={isSaving}
                            variant="secondary"
                            className="w-full"
                            size="lg"
                          >
                            <Save className="mr-2 h-4 w-4" />
                            {isSaving ? "保存中..." : "保存到音频库"}
                          </Button>
                        )}

                        {isGuest && previewAudio && (
                          <Button
                            onClick={() => {
                              void handleDownload()
                            }}
                            disabled={isDownloading || !guestCanDownloadNew}
                            isLoading={isDownloading}
                            variant="secondary"
                            className="w-full"
                            size="lg"
                          >
                            {isDownloading ? "准备下载..." : "下载音频"}
                          </Button>
                        )}
                      </div>

                      {!isFormValid && (
                        <p className="text-xs text-muted-foreground text-center">
                          请完善文本与语音参数
                        </p>
                      )}

                      {isGuest && guestDownloadUsage >= GUEST_LIMITS.maxDailyDownloads && (
                        <p className="text-xs text-destructive text-center">
                          已达到今日下载限制（{GUEST_LIMITS.maxDailyDownloads} 次），注册后可无限下载并保存
                        </p>
                      )}

                      {isGuest && guestDownloadUsage > 0 && guestDownloadUsage < GUEST_LIMITS.maxDailyDownloads && (
                        <p className="text-xs text-muted-foreground text-center">
                          今日已下载 {guestDownloadUsage} 次，还可下载 {GUEST_LIMITS.maxDailyDownloads - guestDownloadUsage} 次新音频
                        </p>
                      )}

                      {isGuest && guestDownloadUsage === 0 && (
                        <p className="text-xs text-muted-foreground text-center">
                          试听免费；下载成功计 1 次，同一音频重复下载不计数
                        </p>
                      )}

                      {user && isFormValid && (
                        <div className="hidden lg:block rounded-md bg-muted/40 px-3 py-2 text-xs text-muted-foreground space-y-1">
                          <p>
                            <span className="font-medium text-foreground">语言</span>{" "}
                            {MOCK_LANGUAGES.find((l) => l.value === formState.language)?.label}
                          </p>
                          <p>
                            <span className="font-medium text-foreground">语音</span>{" "}
                            {availableVoices.find((v) => v.value === formState.voice)?.label}
                          </p>
                          <p>
                            <span className="font-medium text-foreground">语速</span>{" "}
                            {formState.speed.toFixed(1)}x
                            {formState.style
                              ? ` · ${MOCK_STYLES.find((s) => s.value === formState.style)?.label}`
                              : ""}
                          </p>
                        </div>
                      )}

                      {isGuest && (
                        <p className="hidden lg:block text-xs text-muted-foreground text-center">
                          注册后可永久保存到音频库、分组管理与批量生成
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default function GeneratePage() {
  return (
    <Suspense fallback={<GenerateLoadingSkeleton />}>
      <GeneratePageContent />
    </Suspense>
  )
}
