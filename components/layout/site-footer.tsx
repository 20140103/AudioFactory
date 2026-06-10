import Link from "next/link"
import { SITE_CONFIG } from "@/lib/site-config"

interface SiteFooterProps {
  showHomeLink?: boolean
}

export function SiteFooter({ showHomeLink = false }: SiteFooterProps) {
  return (
    <footer className="border-t py-6 md:py-0">
      <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row">
        <div className="flex flex-col items-center gap-1 md:items-start">
          <p className="text-sm text-muted-foreground">
            © 2024 AudioFactory. All rights reserved.
          </p>
          <a
            href={`mailto:${SITE_CONFIG.contactEmail}`}
            className="text-sm text-muted-foreground hover:text-primary"
          >
            联系邮箱：{SITE_CONFIG.contactEmail}
          </a>
        </div>
        <div className="flex items-center space-x-4">
          {showHomeLink && (
            <Link href="/" className="text-sm text-muted-foreground hover:text-primary">
              首页
            </Link>
          )}
          <Link href="/features" className="text-sm text-muted-foreground hover:text-primary">
            功能
          </Link>
          <Link href="/generate" className="text-sm text-muted-foreground hover:text-primary">
            生成音频
          </Link>
        </div>
      </div>
    </footer>
  )
}
