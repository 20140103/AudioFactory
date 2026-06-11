/**
 * Batch Generate Page
 * Batch audio generation interface with progress tracking
 * Based on Epic 3: 注册用户音频生成增强
 */

"use client"

import * as React from "react"
import { useState } from "react"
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
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { SkipToContent } from "@/components/ui/skip-to-content"
import { useAuth } from "@/lib/context/auth-context"
import { parseApiData, parseApiJson } from "@/lib/api/fetch-client"
import { useToast } from "@/components/ui/toast-provider"
import { BatchGenerationProgress } from "@/components/batch/batch-generation-progress"
import { useQuery } from "@tanstack/react-query"
import Link from "next/link"
import { ArrowLeft, FileText } from "lucide-react"

// Mock language and voice data (same as generate page)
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
  { value: "cheerful", label: "cheerful" },
  { value: "sad", label: "悲伤" },
  { value: "angry", label: "愤怒" },
  { value: "fearful", label: "恐惧" },
  { value: "disgruntled", label: "不满" },
  { value: "serious", label: "严肃" },
  { value: "affectionate", label: "亲切" },
  { value: "gentle", label: "温和" },
  { value: "lyrical", label: "抒情" },
]

interface BatchGenerationFormState {
  texts: string[]
  language: string
  voice: string
  style?: string
  speed: number
  groupId?: string
  templateId?: string | null
}

export default function BatchGeneratePage() {
  const { user } = useAuth()
  const { addToast } = useToast()
  const [formState, setFormState] = useState<BatchGenerationFormState>({
    texts: [""],
    language: "zh-CN",
    voice: MOCK_VOICES["zh-CN"]?.[0]?.value || "",
    style: "",
    speed: 1.0,
    templateId: null,
  })
  const [isGenerating, setIsGenerating] = useState(false)
  const [batchId, setBatchId] = useState<string | null>(null)
  const [generationProgress, setGenerationProgress] = useState<any>(null)
  const [batchTexts, setBatchTexts] = useState<string[]>([])

  // Fetch templates
  const { data: templatesData } = useQuery({
    queryKey: ["templates"],
    queryFn: async () => {
      const response = await fetch("/api/templates")
      if (!response.ok) {
        throw new Error("Failed to fetch templates")
      }
      return await parseApiData<
        Array<{
          id: string
          name: string
          language_code: string
          voice_id: string
          style?: string | null
          speed: number
        }>
      >(response)
    },
    enabled: !!user,
    staleTime: 60000, // 1 minute
  })

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col">
        <main className="flex-1 container mx-auto p-4 flex items-center justify-center">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>需要登录</CardTitle>
              <CardDescription>请先登录以使用批量生成功能</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/generate">
                <Button className="w-full">前往登录</Button>
              </Link>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  const availableVoices = formState.language
    ? MOCK_VOICES[formState.language] || []
    : []

  const handleTextChange = (index: number, value: string) => {
    const newTexts = [...formState.texts]
    newTexts[index] = value
    setFormState({ ...formState, texts: newTexts })
  }

  const handleAddText = () => {
    setFormState({ ...formState, texts: [...formState.texts, ""] })
  }

  const handleRemoveText = (index: number) => {
    if (formState.texts.length > 1) {
      const newTexts = formState.texts.filter((_, i) => i !== index)
      setFormState({ ...formState, texts: newTexts })
    }
  }

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLanguage = e.target.value
    const availableVoicesForLanguage = MOCK_VOICES[newLanguage] || []
    const defaultVoiceForLanguage = availableVoicesForLanguage[0]?.value || ""

    setFormState({
      ...formState,
      language: newLanguage,
      voice: defaultVoiceForLanguage,
    })
  }

  const handleVoiceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormState({ ...formState, voice: e.target.value })
  }

  const handleStyleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFormState({ ...formState, style: e.target.value })
  }

  const handleSpeedChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const speed = parseFloat(e.target.value)
    if (speed >= 0.5 && speed <= 2.0) {
      setFormState({ ...formState, speed, templateId: null }) // Clear template when manually changing speed
    }
  }

  const handleTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const templateId = e.target.value
    if (!templateId) {
      setFormState({ ...formState, templateId: null })
      return
    }

    // Find and apply template
    const template = templatesData?.find((t: any) => t.id === templateId)
    if (template) {
      const availableVoicesForLanguage = MOCK_VOICES[template.language_code] || []
      const voiceExists = availableVoicesForLanguage.some((v: any) => v.value === template.voice_id)
      const defaultVoice = voiceExists
        ? template.voice_id
        : availableVoicesForLanguage[0]?.value || ""

      setFormState({
        ...formState,
        templateId: template.id,
        language: template.language_code,
        voice: defaultVoice,
        style: template.style || "",
        speed: template.speed,
      })
    }
  }

  const isValid = formState.texts.some((text) => text.trim().length > 0) &&
    formState.language &&
    formState.voice &&
    formState.speed > 0

  const handleBatchGenerate = async () => {
    if (!isValid) return

    const validTexts = formState.texts.filter((text) => text.trim().length > 0)
    if (validTexts.length === 0) {
      addToast({
        variant: "error",
        title: "输入错误",
        description: "请至少输入一个文本",
      })
      return
    }

    setIsGenerating(true)
    try {
      const response = await fetch("/api/audio/batch", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          texts: validTexts,
          languageCode: formState.language,
          voiceId: formState.voice,
          style: formState.style || undefined,
          speed: formState.speed,
          groupId: formState.groupId || undefined,
        }),
      })

      const result = await parseApiJson<{
        batchId: string
        total: number
        jobs: Array<{ id: string; status: string; text: string }>
      }>(response)
      if (result.status === "error") {
        throw new Error(result.error.message)
      }

      setBatchId(result.data.batchId)
      setBatchTexts(validTexts)
      setGenerationProgress({
        batchId: result.data.batchId,
        total: result.data.total,
        completed: 0,
        failed: 0,
        jobs: result.data.jobs.map((job: any) => ({
          ...job,
          status: "pending",
        })),
      })

      addToast({
        variant: "success",
        title: "批量生成已开始",
        description: `已开始生成 ${validTexts.length} 个音频文件`,
      })
    } catch (error) {
      addToast({
        variant: "error",
        title: "生成失败",
        description: error instanceof Error ? error.message : "无法开始批量生成",
      })
      setIsGenerating(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1 container mx-auto p-4 md:p-6 lg:p-8">
        <SkipToContent />
        <div id="main-content" className="max-w-6xl mx-auto space-y-6">
          {/* Page Header */}
          <div className="space-y-2">
            <div className="flex items-center gap-4">
              <Link href="/generate">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold">批量生成音频</h1>
                <p className="text-muted-foreground">
                  一次性生成多个音频文件，使用相同的参数配置
                </p>
              </div>
            </div>
          </div>

          {generationProgress ? (
            /* Batch Generation Progress */
            <BatchGenerationProgress
              batchId={generationProgress.batchId}
              total={generationProgress.total}
              texts={batchTexts}
              onComplete={() => {
                setIsGenerating(false)
                addToast({
                  variant: "success",
                  title: "批量生成完成",
                  description: "所有音频文件已生成完成",
                })
              }}
              onCancel={() => {
                setIsGenerating(false)
                setGenerationProgress(null)
                setBatchId(null)
                setBatchTexts([])
              }}
            />
          ) : (
            /* Batch Generation Form */
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>批量文本输入</CardTitle>
                    <CardDescription>
                      输入多个文本，每个文本将生成一个音频文件
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {formState.texts.map((text, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label htmlFor={`text-${index}`}>
                            文本 {index + 1}
                          </Label>
                          {formState.texts.length > 1 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveText(index)}
                              aria-label={`删除文本 ${index + 1}`}
                            >
                              删除
                            </Button>
                          )}
                        </div>
                        <Textarea
                          id={`text-${index}`}
                          placeholder={`输入文本 ${index + 1}...`}
                          value={text}
                          onChange={(e) => handleTextChange(index, e.target.value)}
                          rows={2}
                        />
                      </div>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleAddText}
                      className="w-full"
                    >
                      添加更多文本
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>生成参数</CardTitle>
                    <CardDescription>
                      所有文本将使用相同的参数生成
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Template Selection */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Label htmlFor="template-select">选择模板 (可选)</Label>
                        <Badge variant="outline" className="text-xs">
                          可选
                        </Badge>
                      </div>
                      <Select
                        id="template-select"
                        value={formState.templateId || ""}
                        onChange={handleTemplateChange}
                        disabled={!templatesData}
                      >
                        <option value="">不使用模板</option>
                        {templatesData && templatesData.length > 0 ? (
                          templatesData.map((template: any) => (
                            <option key={template.id} value={template.id}>
                              {template.name} ({template.language_code} · {template.voice_id})
                            </option>
                          ))
                        ) : (
                          <option value="" disabled>
                            {templatesData === undefined ? "加载中..." : "暂无模板，请先创建模板"}
                          </option>
                        )}
                      </Select>
                      <p className="text-xs text-muted-foreground">
                        选择模板将自动填充语言、语音、风格和语速参数
                        {templatesData && templatesData.length === 0 && (
                          <span className="block mt-1">
                            <Link href="/templates" className="text-primary hover:underline">
                              前往模板管理页面创建模板
                            </Link>
                          </span>
                        )}
                      </p>
                    </div>

                    <Separator />

                    {/* Language Selection */}
                    <div className="space-y-2">
                      <Label htmlFor="language-select">语言</Label>
                      <Select
                        id="language-select"
                        value={formState.language}
                        onChange={(e) => {
                          handleLanguageChange(e)
                          setFormState((prev) => ({ ...prev, templateId: null })) // Clear template when manually changing language
                        }}
                      >
                        {MOCK_LANGUAGES.map((lang) => (
                          <option key={lang.value} value={lang.value}>
                            {lang.label}
                          </option>
                        ))}
                      </Select>
                    </div>

                    {/* Voice Selection */}
                    {formState.language && (
                      <div className="space-y-2">
                        <Label htmlFor="voice-select">语音</Label>
                        <Select
                          id="voice-select"
                          value={formState.voice}
                          onChange={(e) => {
                            handleVoiceChange(e)
                            setFormState((prev) => ({ ...prev, templateId: null })) // Clear template when manually changing voice
                          }}
                        >
                          {availableVoices.map((voice) => (
                            <option key={voice.value} value={voice.value}>
                              {voice.label}
                              {voice.description ? ` - ${voice.description}` : ""}
                            </option>
                          ))}
                        </Select>
                      </div>
                    )}

                    <Separator />

                    {/* Style Selection */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Label htmlFor="style-select">风格 (可选)</Label>
                        <Badge variant="outline" className="text-xs">
                          可选
                        </Badge>
                      </div>
                      <Select
                        id="style-select"
                        value={formState.style || ""}
                        onChange={(e) => {
                          handleStyleChange(e)
                          setFormState((prev) => ({ ...prev, templateId: null })) // Clear template when manually changing style
                        }}
                      >
                        <option value="">默认风格</option>
                        {MOCK_STYLES.map((style) => (
                          <option key={style.value} value={style.value}>
                            {style.label}
                          </option>
                        ))}
                      </Select>
                    </div>

                    {/* Speed Selection */}
                    <div className="space-y-2">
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
                        className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer"
                        aria-label="语速调整"
                      />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>0.5x (慢)</span>
                        <span>1.0x (正常)</span>
                        <span>2.0x (快)</span>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button
                      onClick={handleBatchGenerate}
                      disabled={!isValid || isGenerating}
                      isLoading={isGenerating}
                      className="w-full"
                      size="lg"
                    >
                      {isGenerating ? "生成中..." : `批量生成 ${formState.texts.filter(t => t.trim()).length} 个音频`}
                    </Button>
                  </CardFooter>
                </Card>
              </div>

              {/* Sidebar - Summary */}
              <div className="lg:col-span-1 space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>生成摘要</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="text-muted-foreground">文本数量：</span>
                        <span className="ml-2 font-medium">
                          {formState.texts.filter((t) => t.trim()).length} 个
                        </span>
                      </div>
                      {formState.templateId && (
                        <div>
                          <span className="text-muted-foreground">使用模板：</span>
                          <span className="ml-2 font-medium flex items-center gap-1">
                            <FileText className="h-3 w-3" />
                            {templatesData?.find((t: any) => t.id === formState.templateId)?.name || "未知模板"}
                          </span>
                        </div>
                      )}
                      <div>
                        <span className="text-muted-foreground">语言：</span>
                        <span className="ml-2">
                          {MOCK_LANGUAGES.find((l) => l.value === formState.language)?.label}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">语音：</span>
                        <span className="ml-2">
                          {availableVoices.find((v) => v.value === formState.voice)?.label}
                        </span>
                      </div>
                      {formState.style && (
                        <div>
                          <span className="text-muted-foreground">风格：</span>
                          <span className="ml-2">
                            {MOCK_STYLES.find((s) => s.value === formState.style)?.label}
                          </span>
                        </div>
                      )}
                      <div>
                        <span className="text-muted-foreground">语速：</span>
                        <span className="ml-2">{formState.speed.toFixed(1)}x</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
