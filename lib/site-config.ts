/** 站点级配置（可通过环境变量覆盖，便于 Fork 后自定义） */
export const SITE_CONFIG = {
  contactEmail:
    process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "contact@example.com",
} as const
