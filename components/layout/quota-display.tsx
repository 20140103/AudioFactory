/**
 * Quota Display Component
 * Shows user quota usage in the sidebar
 */

"use client"

import * as React from "react"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertIcon } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/lib/context/auth-context"
import { useUserQuota } from "@/lib/hooks/use-user-quota"

export function QuotaDisplay() {
  const { user } = useAuth()
  const { data: quota, isLoading, isError } = useUserQuota()

  if (!user) {
    return null
  }

  if (isLoading) {
    return (
      <div className="space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-2 w-full" />
      </div>
    )
  }

  if (isError || !quota) {
    return (
      <p className="text-xs text-muted-foreground">配额信息加载失败</p>
    )
  }

  const { quota_used: used, quota_limit: total } = quota
  const percentage = total > 0 ? (used / total) * 100 : 0
  const isWarning = percentage > 80
  const isCritical = percentage > 95
  const isExceeded = total > 0 && used >= total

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
          {used.toLocaleString("zh-CN")} / {total.toLocaleString("zh-CN")}
        </Badge>
      </div>

      <p className="text-xs text-muted-foreground">字符</p>

      <Progress value={Math.min(percentage, 100)} className="h-2" />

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
