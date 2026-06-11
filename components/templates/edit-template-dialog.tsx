/**
 * Edit Template Dialog Component
 * Dialog for editing existing templates
 */

"use client"

import * as React from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { useToast } from "@/components/ui/toast-provider"
import { parseApiJson } from "@/lib/api/fetch-client"
import type { Template } from "@/lib/types/database"

// Mock language and voice data (same as create template)
const MOCK_LANGUAGES = [
  { value: "zh-CN", label: "中文 (简体)" },
  { value: "en-US", label: "English (US)" },
  { value: "ja-JP", label: "日本語" },
  { value: "ko-KR", label: "한국어" },
  { value: "es-ES", label: "Español" },
]

const MOCK_VOICES: Record<string, Array<{ value: string; label: string }>> = {
  "zh-CN": [
    { value: "zh-CN-XiaoxiaoNeural", label: "晓晓 (女声)" },
    { value: "zh-CN-YunxiNeural", label: "云希 (男声)" },
    { value: "zh-CN-YunyangNeural", label: "云扬 (男声)" },
  ],
  "en-US": [
    { value: "en-US-AriaNeural", label: "Aria (Female)" },
    { value: "en-US-DavisNeural", label: "Davis (Male)" },
    { value: "en-US-GuyNeural", label: "Guy (Male)" },
  ],
  "ja-JP": [
    { value: "ja-JP-NanamiNeural", label: "七海 (女声)" },
    { value: "ja-JP-KeitaNeural", label: "慶太 (男声)" },
  ],
  "ko-KR": [
    { value: "ko-KR-SunHiNeural", label: "선희 (女声)" },
    { value: "ko-KR-InJoonNeural", label: "인준 (男声)" },
  ],
  "es-ES": [
    { value: "es-ES-ElviraNeural", label: "Elvira (Femenino)" },
    { value: "es-ES-AlvaroNeural", label: "Álvaro (Masculino)" },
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

interface EditTemplateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  template: Template
  onSuccess: () => void
}

export function EditTemplateDialog({
  open,
  onOpenChange,
  template,
  onSuccess,
}: EditTemplateDialogProps) {
  const [name, setName] = React.useState(template.name)
  const [description, setDescription] = React.useState(template.description || "")
  const [language, setLanguage] = React.useState(template.language_code)
  const [voice, setVoice] = React.useState(template.voice_id)
  const [style, setStyle] = React.useState(template.style || "")
  const [speed, setSpeed] = React.useState(template.speed)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const { addToast } = useToast()

  const availableVoices = MOCK_VOICES[language] || []

  React.useEffect(() => {
    if (open) {
      setName(template.name)
      setDescription(template.description || "")
      setLanguage(template.language_code)
      setVoice(template.voice_id)
      setStyle(template.style || "")
      setSpeed(template.speed)
    }
  }, [open, template])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !voice) return

    setIsSubmitting(true)
    try {
      const response = await fetch(`/api/templates/${template.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || null,
          languageCode: language,
          voiceId: voice,
          style: style || null,
          speed,
        }),
      })

      const result = await parseApiJson(response)
      if (result.status === "error") {
        throw new Error(result.error.message)
      }

      addToast({
        variant: "success",
        title: "更新成功",
        description: `模板 "${name.trim()}" 已更新`,
      })
      onSuccess()
    } catch (error) {
      addToast({
        variant: "error",
        title: "更新失败",
        description: error instanceof Error ? error.message : "无法更新模板",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>编辑模板</DialogTitle>
            <DialogDescription>修改模板配置</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-template-name">模板名称 *</Label>
              <Input
                id="edit-template-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="例如：中文女声默认"
                maxLength={100}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-template-description">描述（可选）</Label>
              <Textarea
                id="edit-template-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="描述这个模板的用途..."
                rows={2}
                maxLength={500}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-template-language">语言 *</Label>
                <Select
                  id="edit-template-language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  required
                >
                  {MOCK_LANGUAGES.map((lang) => (
                    <option key={lang.value} value={lang.value}>
                      {lang.label}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-template-voice">语音 *</Label>
                <Select
                  id="edit-template-voice"
                  value={voice}
                  onChange={(e) => setVoice(e.target.value)}
                  required
                  disabled={!language}
                >
                  {availableVoices.map((v) => (
                    <option key={v.value} value={v.value}>
                      {v.label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-template-style">风格（可选）</Label>
                <Select
                  id="edit-template-style"
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                >
                  <option value="">默认风格</option>
                  {MOCK_STYLES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-template-speed">语速</Label>
                <input
                  id="edit-template-speed"
                  type="range"
                  min="0.5"
                  max="2.0"
                  step="0.1"
                  value={speed}
                  onChange={(e) => setSpeed(parseFloat(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>0.5x</span>
                  <span className="font-medium">{speed.toFixed(1)}x</span>
                  <span>2.0x</span>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              取消
            </Button>
            <Button type="submit" disabled={isSubmitting || !name.trim() || !voice}>
              {isSubmitting ? "保存中..." : "保存"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
