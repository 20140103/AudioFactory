"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean
  errorMessage?: string
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, errorMessage, id, ...props }, ref) => {
    const generatedId = React.useId()
    const textareaId = id || `textarea-${generatedId}`
    const errorId = error ? `${textareaId}-error` : undefined

    return (
      <div className="w-full">
        <textarea
          className={cn(
            "flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
            error &&
            "border-destructive focus-visible:ring-destructive focus-visible:ring-offset-0",
            className
          )}
          ref={ref}
          id={textareaId}
          aria-invalid={error}
          aria-describedby={errorId}
          {...props}
        />
        {error && errorMessage && (
          <p
            id={errorId}
            className="mt-1 text-sm text-destructive"
            role="alert"
            aria-live="polite"
          >
            {errorMessage}
          </p>
        )}
      </div>
    )
  }
)
Textarea.displayName = "Textarea"

export { Textarea }
