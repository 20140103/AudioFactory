/** 站点级配置（可通过环境变量覆盖，便于 Fork 后自定义） */
export const SITE_CONFIG = {
  contactEmail:
    process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "support@xuzhen.top",
  githubUrl:
    process.env.NEXT_PUBLIC_GITHUB_URL ??
    "https://github.com/20140103/AudioFactory",
} as const
