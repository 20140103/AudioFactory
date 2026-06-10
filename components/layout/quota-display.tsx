/**
 * Quota Display Component
 * Shows user quota usage in the sidebar
 * Based on UX Design Specification
 */

"use client"

import * as React from "react"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertIcon } from "@/components/ui/alert"
import { useAuth } from "@/lib/context/auth-context"

// Mock quota data - will be replaced with API call
const mockQuota = {
  used: 245,
  total: 1000,
  unit: "字符", // or "生成次数"
}

export function QuotaDisplay() {
  const { user } = useAuth()

  if (!user) {
    return null
  }

  const percentage = (mockQuota.used / mockQuota.total) * 100
  const isWarning = percentage > 80
  const isCritical = percentage > 95
  const isExceeded = mockQuota.used >= mockQuota.total

  const getStatusColor = () => {
    if (isExceeded) return "bg-red-500"
    if (isCritical) return "bg-orange-500"
    if (isWarning) return "bg-yellow-500"
    return "bg-gradient-to-r from-purple-500 to-cyan-500"
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-gray-700 dark:text-gray-300">
          配额使用
        </span>
        <Badge
          variant={isExceeded ? "destructive" : isCritical ? "destructive" : "secondary"}
          className="text-xs"
        >
          {mockQuota.used} / {mockQuota.total}
        </Badge>
      </div>

      <Progress
        value={Math.min(percentage, 100)}
        className="h-2"
      />

      {(isWarning || isCritical || isExceeded) && (
        <Alert
          variant={isExceeded ? "error" : isCritical ? "error" : "warning"}
          className="py-2"
        >
          <AlertIcon variant={isExceeded ? "error" : isCritical ? "error" : "warning"} />
          <AlertDescription className="text-xs">
            {isExceeded
              ? "配额已用完，请升级账户"
              : isCritical
                ? "配额即将用完，请及时处理"
                : "配额使用较高，请注意"}
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}
