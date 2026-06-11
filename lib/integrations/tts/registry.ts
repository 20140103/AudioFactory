import type { TtsProviderId } from "@/lib/types/tts-settings"

export interface TtsPlatformField {
  key: string
  label: string
  type: "text" | "select"
  placeholder?: string
  options?: Array<{ value: string; label: string }>
}

export interface TtsPlatformDefinition {
  id: TtsProviderId
  name: string
  description: string
  requiresApiKey: boolean
  apiKeyHint?: string
  fields: TtsPlatformField[]
}

export const AZURE_REGIONS = [
  { value: "eastasia", label: "东亚 (eastasia)" },
  { value: "southeastasia", label: "东南亚 (southeastasia)" },
  { value: "eastus", label: "美国东部 (eastus)" },
  { value: "westus", label: "美国西部 (westus)" },
  { value: "westeurope", label: "西欧 (westeurope)" },
  { value: "japaneast", label: "日本东部 (japaneast)" },
] as const

export const TTS_PLATFORM_REGISTRY: TtsPlatformDefinition[] = [
  {
    id: "edge",
    name: "Microsoft Edge TTS",
    description: "基于 Edge Read Aloud v1，免费 Neural 语音，无需 API Key。",
    requiresApiKey: false,
    fields: [],
  },
  {
    id: "azure",
    name: "Azure Speech",
    description: "微软官方认知服务，音质稳定，按量计费。在下方填写 API Key 即可使用。",
    requiresApiKey: true,
    fields: [
      {
        key: "region",
        label: "服务区域",
        type: "select",
        options: [...AZURE_REGIONS],
      },
    ],
  },
  {
    id: "mock",
    name: "Mock 测试",
    description: "生成 440Hz 测试音，仅用于开发调试。",
    requiresApiKey: false,
    fields: [],
  },
]

export function getPlatformDefinition(id: TtsProviderId): TtsPlatformDefinition | undefined {
  return TTS_PLATFORM_REGISTRY.find((p) => p.id === id)
}
