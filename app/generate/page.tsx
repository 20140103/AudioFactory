"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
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
  CardFooter,
} from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle, AlertIcon } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { SkipToContent } from "@/components/ui/skip-to-content"
import { AudioPlayer } from "@/components/ui/audio-player"
import { Info } from "lucide-react"
import { Header } from "@/components/layout/header"
import { SidebarNavigation } from "@/components/layout/sidebar-navigation"
import { useAuth } from "@/lib/context/auth-context"
import { cn } from "@/lib/utils"
import { parseApiData, parseApiJson } from "@/lib/api/fetch-client"

// Mock data for guest experience
const GUEST_LIMITS = {
  maxTextLength: 500,
  maxDailyGenerations: 5,
  availableLanguages: 5,
  voicesPerLanguage: 3,
}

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

function GeneratePageContent() {
  const { user } = useAuth()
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

  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [generatedAudio, setGeneratedAudio] = useState<{
    url: string
    filename: string
    duration: number
    id?: string
  } | null>(null)
  const [dailyUsage, setDailyUsage] = useState(0) // Mock daily usage counter

  const availableVoices = formState.language
    ? MOCK_VOICES[formState.language] || []
    : []

  // Enhanced text validation
  const textLength = formState.text.length
  const minLength = 1
  const maxLength = GUEST_LIMITS.maxTextLength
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

  const handleGenerate = async () => {
    if (!isFormValid) return

    // Check daily limit for guests
    if (!user && dailyUsage >= GUEST_LIMITS.maxDailyGenerations) {
      // Will show limit reached message
      return
    }

    setIsGenerating(true)
    setError(null)

    try {
      const response = await fetch("/api/audio/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: formState.text,
          languageCode: formState.language,
          voiceId: formState.voice,
          style: formState.style || undefined,
          speed: formState.speed,
          groupId: formState.groupId || undefined,
        }),
      })

      const result = await parseApiJson<{
        url: string
        format: string
        duration?: number
        id?: string | null
      }>(response)

      if (result.status === "error") {
        throw new Error(result.error.message || "音频生成失败")
      }

      // Success - set generated audio
      setGeneratedAudio({
        url: result.data.url,
        filename: `audio-${Date.now()}.${result.data.format}`,
        duration: result.data.duration || 0,
        id: result.data.id ?? undefined,
      })

      // Update daily usage for guests
      if (!user) {
        setDailyUsage((prev) => prev + 1)
      }
    } catch (error) {
      console.error("Generation error:", error)
      setError(error instanceof Error ? error.message : "音频生成失败，请稍后重试")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDownload = () => {
    if (!generatedAudio) return

    // Use download endpoint if we have an ID, otherwise use direct URL
    if (generatedAudio.id) {
      window.location.href = `/api/audio/${generatedAudio.id}/download`
    } else {
      // Fallback to direct URL download
      const link = document.createElement("a")
      link.href = generatedAudio.url
      link.download = generatedAudio.filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* Sidebar for authenticated users */}
      {user && <SidebarNavigation />}

      {/* Main Content */}
      <div className={cn("flex-1", user && "ml-64")}>
        {!user && <Header />}
        <main className="flex-1 container mx-auto p-4 mobile-sm:p-4 mobile-md:p-4 tablet:p-6 desktop:p-8">
          <SkipToContent />
          <div id="main-content" className={cn(
            "mx-auto space-y-6",
            user ? "max-w-6xl" : "max-w-3xl"
          )}>
            {/* Page Header - Simplified for guests */}
            {user && (
              <div className="space-y-2">
                <h1 className="text-3xl mobile-sm:text-2xl tablet:text-3xl desktop:text-4xl font-bold">
                  音频生成
                </h1>
                <p className="text-muted-foreground">
                  输入文本并选择参数，生成高质量的语音音频
                </p>
              </div>
            )}

            <div className={cn(
              "grid gap-6",
              user ? "grid-cols-1 lg:grid-cols-3" : "grid-cols-1"
            )}>
              {/* Main Form - Maximized for guests */}
              <div className={cn(
                "space-y-6",
                user ? "lg:col-span-2" : "w-full"
              )}>
                <Card className={cn(
                  user ? "" : "border-2 border-purple-200 shadow-lg"
                )}>
                  {user && (
                    <CardHeader>
                      <CardTitle>生成参数</CardTitle>
                      <CardDescription>
                        配置音频生成的文本和语音参数
                      </CardDescription>
                    </CardHeader>
                  )}
                  {!user && (
                    <CardHeader className="pb-4">
                      <CardTitle className="text-2xl">
                        输入文本，立即生成
                      </CardTitle>
                      <CardDescription className="text-base">
                        默认参数已配置，您只需输入文本即可生成高质量语音
                      </CardDescription>
                    </CardHeader>
                  )}
                  <CardContent className={cn(
                    "space-y-6",
                    !user && "pt-6"
                  )}>
                    {/* Text Input */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="text-input" className={cn(
                          !user && "text-lg font-semibold"
                        )}>
                          {user ? "文本内容" : "输入要转换的文本"}
                        </Label>
                        {user && (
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
                        )}
                        {!user && textLength > 0 && (
                          <span className="text-sm text-muted-foreground">
                            {textLength} 字符
                          </span>
                        )}
                      </div>
                      <Textarea
                        id="text-input"
                        placeholder={user
                          ? "输入要转换为语音的文本（至少1个字符，最多500字符）..."
                          : "例如：抱抱、坐下、过来..."}
                        value={formState.text}
                        onChange={handleTextChange}
                        rows={user ? 6 : 4}
                        className={cn(
                          !user && "text-lg"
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
                        {!user && (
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
                        !user && "mt-4"
                      )}>
                        <span className={cn(
                          "text-xs text-muted-foreground self-center mr-2",
                          !user && "text-sm"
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

                    {user && <Separator />}

                    {/* Language Selection - Collapsed for guests */}
                    {user && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="language-select">语言</Label>
                          {formState.language && (
                            <Badge variant="secondary" className="text-xs">
                              {MOCK_LANGUAGES.find(
                                (l) => l.value === formState.language
                              )?.label}
                            </Badge>
                          )}
                        </div>
                        <Select
                          id="language-select"
                          value={formState.language}
                          onChange={handleLanguageChange}
                          aria-describedby="language-select-help language-select-status"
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
                            ? `已选择语言：${MOCK_LANGUAGES.find(
                              (l) => l.value === formState.language
                            )?.label
                            }`
                            : "未选择语言"}
                        </div>
                        {user && (
                          <p
                            id="language-select-help"
                            className="text-xs text-muted-foreground"
                          >
                            选择音频语言
                          </p>
                        )}
                        {!user && (
                          <p
                            id="language-select-help"
                            className="text-xs text-muted-foreground"
                          >
                            已预设为中文，可直接使用
                          </p>
                        )}
                      </div>
                    )}
                    {!user && (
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

                    {/* Voice Selection - Hidden for guests */}
                    {user && formState.language && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="voice-select">语音</Label>
                          {formState.voice && (
                            <Badge variant="secondary" className="text-xs">
                              {
                                availableVoices.find(
                                  (v) => v.value === formState.voice
                                )?.label
                              }
                            </Badge>
                          )}
                        </div>
                        <Select
                          id="voice-select"
                          value={formState.voice}
                          onChange={handleVoiceChange}
                          disabled={!formState.language}
                          aria-describedby="voice-select-help voice-select-status"
                          aria-live="polite"
                        >
                          <option value="">选择语音</option>
                          {availableVoices.map((voice) => (
                            <option key={voice.value} value={voice.value}>
                              {voice.label}
                              {voice.description ? ` - ${voice.description}` : ""}
                            </option>
                          ))}
                        </Select>
                        <div id="voice-select-status" className="sr-only" aria-live="polite">
                          {formState.voice
                            ? `已选择语音：${availableVoices.find(
                              (v) => v.value === formState.voice
                            )?.label
                            }`
                            : "未选择语音"}
                        </div>
                        {formState.voice && (
                          <div className="mt-1 p-2 bg-muted/50 rounded-md border border-border">
                            <p className="text-xs text-muted-foreground">
                              <span className="font-medium">描述：</span>
                              {
                                availableVoices.find(
                                  (v) => v.value === formState.voice
                                )?.description || "无描述"
                              }
                            </p>
                          </div>
                        )}
                        {user && (
                          <p
                            id="voice-select-help"
                            className="text-xs text-muted-foreground"
                          >
                            选择语音风格
                          </p>
                        )}
                        {!user && (
                          <p
                            id="voice-select-help"
                            className="text-xs text-muted-foreground"
                          >
                            已预设为推荐语音，可直接使用
                          </p>
                        )}
                      </div>
                    )}

                    {user && <Separator />}

                    {/* Style Selection (Optional) - Collapsed for guests */}
                    {user && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Label htmlFor="style-select">风格 (可选)</Label>
                            <Badge variant="outline" className="text-xs">
                              可选
                            </Badge>
                          </div>
                          {formState.style && (
                            <Badge variant="secondary" className="text-xs">
                              {
                                MOCK_STYLES.find((s) => s.value === formState.style)
                                  ?.label
                              }
                            </Badge>
                          )}
                        </div>
                        <Select
                          id="style-select"
                          value={formState.style || ""}
                          onChange={handleStyleChange}
                          aria-describedby="style-select-help"
                        >
                          <option value="">默认风格</option>
                          {MOCK_STYLES.map((style) => (
                            <option key={style.value} value={style.value}>
                              {style.label}
                            </option>
                          ))}
                        </Select>
                        <p
                          id="style-select-help"
                          className="text-xs text-muted-foreground"
                        >
                          风格参数为可选，某些 TTS 提供商可能不支持
                        </p>
                      </div>
                    )}

                    {/* Group Selection (Only for authenticated users) */}
                    {user && groupsData && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="group-select">分配到分组 (可选)</Label>
                          <Badge variant="outline" className="text-xs">
                            可选
                          </Badge>
                        </div>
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
                          {groupsData.map((group: any) => (
                            <option key={group.id} value={group.id}>
                              {group.name}
                            </option>
                          ))}
                        </Select>
                        <p className="text-xs text-muted-foreground">
                          选择分组后，生成的音频文件将自动分配到该分组
                        </p>
                      </div>
                    )}

                    {/* Speed/Rate Selection - Simplified for guests */}
                    <div className={cn("space-y-2", !user && "hidden")}>
                      <div className="flex items-center justify-between">
                        <Label htmlFor="speed-input">语速</Label>
                        <Badge variant="secondary" className="text-xs">
                          {formState.speed.toFixed(1)}x
                        </Badge>
                      </div>
                      <input
                        id="speed-input"
                        type="range"
                        min="0.5"
                        max="2.0"
                        step="0.1"
                        value={formState.speed}
                        onChange={handleSpeedChange}
                        className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        aria-label="语速调整"
                        aria-valuemin={0.5}
                        aria-valuemax={2.0}
                        aria-valuenow={formState.speed}
                        aria-describedby="speed-input-help"
                      />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>0.5x (慢)</span>
                        <span>1.0x (正常)</span>
                        <span>2.0x (快)</span>
                      </div>
                      <p id="speed-input-help" className="text-xs text-muted-foreground">
                        语速范围：0.5x 到 2.0x（0.5x = 慢速，1.0x = 正常，2.0x = 快速）
                      </p>
                    </div>
                  </CardContent>
                  <CardFooter className={cn(
                    "flex flex-col gap-4",
                    !user && "pt-6"
                  )}>
                    <Button
                      onClick={handleGenerate}
                      disabled={
                        !isFormValid ||
                        isGenerating ||
                        dailyUsage >= GUEST_LIMITS.maxDailyGenerations
                      }
                      isLoading={isGenerating}
                      className={cn(
                        "w-full",
                        !user && "h-14 text-lg bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-700 hover:to-cyan-600"
                      )}
                      size="lg"
                    >
                      {isGenerating
                        ? "生成中..."
                        : dailyUsage >= GUEST_LIMITS.maxDailyGenerations
                          ? "今日生成次数已用完"
                          : user
                            ? "生成音频"
                            : "立即生成音频"}
                    </Button>
                    {!isFormValid && (
                      <p className="text-sm text-muted-foreground text-center">
                        请输入文本内容
                      </p>
                    )}
                    {dailyUsage >= GUEST_LIMITS.maxDailyGenerations && (
                      <div className="text-center space-y-2">
                        <p className="text-sm text-destructive">
                          已达到每日生成限制（{GUEST_LIMITS.maxDailyGenerations}次）
                        </p>
                        <p className="text-xs text-muted-foreground">
                          注册账户可享受无限生成功能
                        </p>
                      </div>
                    )}
                    {!user && dailyUsage > 0 && dailyUsage < GUEST_LIMITS.maxDailyGenerations && (
                      <p className="text-xs text-muted-foreground text-center">
                        今日已生成 {dailyUsage} 次，还可生成 {GUEST_LIMITS.maxDailyGenerations - dailyUsage} 次
                      </p>
                    )}
                  </CardFooter>
                </Card>

                {/* Error Display */}
                {error && (
                  <Alert variant="error">
                    <AlertIcon variant="error" />
                    <AlertTitle>生成失败</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {/* Audio Preview Player */}
                {generatedAudio && (
                  <Card className={cn(
                    !user && "border-2 border-green-200 shadow-lg"
                  )}>
                    <CardHeader>
                      <CardTitle className={cn(
                        !user && "text-xl"
                      )}>
                        {user ? "音频预览" : "✓ 生成成功！"}
                      </CardTitle>
                      {user && (
                        <CardDescription>
                          预览生成的音频，确认无误后可以下载
                        </CardDescription>
                      )}
                      {!user && (
                        <CardDescription>
                          您的音频已生成，可以预览和下载
                        </CardDescription>
                      )}
                    </CardHeader>
                    <CardContent>
                      <AudioPlayer
                        src={generatedAudio.url}
                        title="生成的音频"
                        onDownload={handleDownload}
                        showDownload={true}
                      />
                      {!user && (
                        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
                          <p className="text-sm text-blue-900 dark:text-blue-100">
                            💡 <strong>提示：</strong>注册账户后可保存音频文件、使用分组管理和批量生成功能
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Sidebar - Info Panel (Only for authenticated users) */}
              {user && (
                // Authenticated users: Show quota and parameter summary
                <div className="lg:col-span-1 space-y-4">
                  {/* Quota Display - Will be shown in sidebar, but can also show here */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Info className="h-5 w-5" />
                        配额信息
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="text-sm text-muted-foreground">
                        <p>配额信息已在侧边栏显示</p>
                        <p className="mt-2">您可以查看配额使用情况和剩余配额</p>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Parameter Summary */}
                  {isFormValid && (
                    <Card>
                      <CardHeader>
                        <CardTitle>参数摘要</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">语言：</span>
                          <span className="ml-2">
                            {
                              MOCK_LANGUAGES.find(
                                (l) => l.value === formState.language
                              )?.label
                            }
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">语音：</span>
                          <span className="ml-2">
                            {
                              availableVoices.find(
                                (v) => v.value === formState.voice
                              )?.label
                            }
                          </span>
                        </div>
                        {formState.style && (
                          <div>
                            <span className="text-muted-foreground">风格：</span>
                            <span className="ml-2">
                              {
                                MOCK_STYLES.find(
                                  (s) => s.value === formState.style
                                )?.label
                              }
                            </span>
                          </div>
                        )}
                        <div>
                          <span className="text-muted-foreground">语速：</span>
                          <span className="ml-2">{formState.speed.toFixed(1)}x</span>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default function GeneratePage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center">加载中...</div>}>
      <GeneratePageContent />
    </Suspense>
  )
}
