import { Github } from "lucide-react"
import { cn } from "@/lib/utils"
import { SITE_CONFIG } from "@/lib/site-config"

interface GitHubNavLinkProps {
  className?: string
}

export function GitHubNavLink({ className }: GitHubNavLinkProps) {
  return (
    <a
      href={SITE_CONFIG.githubUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
        className
      )}
      aria-label="GitHub 开源仓库"
      title="GitHub"
    >
      <Github className="h-5 w-5" />
    </a>
  )
}
