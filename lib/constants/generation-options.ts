export const GENERATION_LANGUAGES = [
  { value: "zh-CN", label: "中文 (简体)" },
  { value: "en-US", label: "English (US)" },
  { value: "ja-JP", label: "日本語" },
  { value: "ko-KR", label: "한국어" },
  { value: "es-ES", label: "Español" },
] as const

export const GENERATION_VOICES: Record<
  string,
  Array<{ value: string; label: string }>
> = {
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
    { value: "ja-JP-KeitaNeural", label: "圭太 (男声)" },
  ],
  "ko-KR": [
    { value: "ko-KR-SunHiNeural", label: "SunHi (女声)" },
    { value: "ko-KR-InJoonNeural", label: "InJoon (男声)" },
  ],
  "es-ES": [
    { value: "es-ES-ElviraNeural", label: "Elvira (女声)" },
    { value: "es-ES-AlvaroNeural", label: "Alvaro (男声)" },
  ],
}

export const UI_LOCALES = [
  { value: "zh-CN", label: "简体中文" },
  { value: "en-US", label: "English" },
] as const
