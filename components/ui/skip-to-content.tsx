"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export interface SkipToContentProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href?: string
}

const SkipToContent = React.forwardRef<HTMLAnchorElement, SkipToContentProps>(
  ({ className, href = "#main-content", children = "Skip to main content", ...props }, ref) => {
    return (
      <a
        ref={ref}
        href={href}
        className={cn(
          "absolute left-4 top-4 z-50 -translate-y-full rounded-md bg-primary px-4 py-2 text-primary-foreground transition-transform focus:translate-y-0 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
          className
        )}
        {...props}
      >
        {children}
      </a>
    )
  }
)
SkipToContent.displayName = "SkipToContent"

export { SkipToContent }
