"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean
  errorMessage?: string
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, error, errorMessage, id, children, ...props }, ref) => {
    const generatedId = React.useId()
    const selectId = id || `select-${generatedId}`
    const errorId = error ? `${selectId}-error` : undefined

    return (
      <div className="w-full">
        <select
          ref={ref}
          id={selectId}
          className={cn(
            "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
            error &&
            "border-destructive focus-visible:ring-destructive focus-visible:ring-offset-0",
            className
          )}
          aria-invalid={error}
          aria-describedby={errorId}
          {...props}
        >
          {children}
        </select>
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
Select.displayName = "Select"

export { Select }
