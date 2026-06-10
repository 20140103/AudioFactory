/**
 * Test Mode Utilities
 * Provides mock data when Supabase is not configured (development only).
 *
 * SECURITY: Mock/test mode is disabled in production by default.
 * Never set ALLOW_TEST_MODE=true on public deployments.
 */

/** @returns true only in non-production, or when ALLOW_TEST_MODE is explicitly set */
export function isTestMode(): boolean {
  if (process.env.NODE_ENV === "production") {
    return process.env.ALLOW_TEST_MODE === "true"
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const missingSupabase = !supabaseUrl || !supabaseAnonKey

  return missingSupabase || process.env.NEXT_PUBLIC_TEST_MODE === "true"
}

/** Client-side mock auth — development environment only */
export function isDevTestMode(): boolean {
  return process.env.NODE_ENV === "development" && isTestMode()
}

export function getMockUser() {
  return {
    id: "test-user-id",
    email: "test@example.com",
    created_at: new Date().toISOString(),
    aud: "authenticated",
    role: "authenticated",
  } as any
}

// Mock templates data
export function getMockTemplates() {
  return [
    {
      id: "template-1",
      user_id: "test-user-id",
      name: "中文标准模板",
      description: "中文标准语音配置",
      language_code: "zh-CN",
      voice_id: "zh-CN-XiaoxiaoNeural",
      style: null,
      speed: 1.0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: "template-2",
      user_id: "test-user-id",
      name: "英文专业模板",
      description: "英文专业语音配置",
      language_code: "en-US",
      voice_id: "en-US-AriaNeural",
      style: "cheerful",
      speed: 1.2,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ]
}

// Mock groups data
export function getMockGroups() {
  return [
    {
      id: "group-1",
      user_id: "test-user-id",
      name: "工作项目",
      description: "工作相关音频",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: "group-2",
      user_id: "test-user-id",
      name: "个人收藏",
      description: "个人收藏音频",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ]
}

// Mock audio files data
export function getMockAudioFiles() {
  return [
    {
      id: "audio-1",
      user_id: "test-user-id",
      title: "测试音频 1",
      source_text: "这是第一个测试音频",
      language_code: "zh-CN",
      voice_id: "zh-CN-XiaoxiaoNeural",
      voice_name: "晓晓",
      style: null,
      speed: 1.0,
      duration: 3.5,
      file_size: 56000,
      storage_path: "test/path/audio-1.mp3",
      group_id: "group-1",
      format: "mp3",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: "audio-2",
      user_id: "test-user-id",
      title: "测试音频 2",
      source_text: "这是第二个测试音频",
      language_code: "en-US",
      voice_id: "en-US-AriaNeural",
      voice_name: "Aria",
      style: "cheerful",
      speed: 1.2,
      duration: 4.2,
      file_size: 67000,
      storage_path: "test/path/audio-2.mp3",
      group_id: null,
      format: "mp3",
      created_at: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
      updated_at: new Date(Date.now() - 86400000).toISOString(),
    },
  ]
}

// Generate mock audio URL for test mode
export function getMockAudioUrl(audioId?: string): string {
  return audioId
    ? `/api/audio/${audioId}/download`
    : `data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4Ljc2LjEwMAAAAAAAAAAAAAAA//tQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWGluZwAAAA8AAAACAAACcQCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////8AAAAATGF2YzU4LjEzAAAAAAAAAAAAAAAAJAAAAAAAAAAAAA`
}
