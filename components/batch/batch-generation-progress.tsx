/**
 * Batch Generation Progress Component
 * Displays real-time progress for batch audio generation
 * Based on UX Design Specification
 */

"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertIcon } from "@/components/ui/alert"
import { CheckCircle2, XCircle, Clock, Loader2, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface BatchJob {
  id: string
  text: string
  status: "pending" | "generating" | "completed" | "failed"
  order: number
  error?: string
  audioFileId?: string
}

interface BatchGenerationProgressProps {
  batchId: string
  total: number
  texts?: string[]
  onComplete?: () => void
  onCancel?: () => void
}

export function BatchGenerationProgress({
  batchId,
  total,
  texts = [],
  onComplete,
  onCancel,
}: BatchGenerationProgressProps) {
  const [jobs, setJobs] = React.useState<BatchJob[]>([])
  const [isPolling, setIsPolling] = React.useState(true)

  // Initialize jobs from batch API response
  React.useEffect(() => {
    // Fetch batch details to get texts
    const fetchBatchDetails = async () => {
      try {
        // In real implementation, fetch from /api/audio/batch/[batchId]
        // For now, we'll use the texts passed from parent component
        // This would be improved with proper batch status API
      } catch (error) {
        console.error("Failed to fetch batch details:", error)
      }
    }
    fetchBatchDetails()
  }, [batchId])

  // Poll for batch generation progress
  React.useEffect(() => {
    if (!isPolling || !batchId) return

    // Initialize jobs - in real implementation, get from API
    const initialJobs: BatchJob[] = Array.from({ length: total }, (_, i) => ({
      id: `${batchId}-job-${i}`,
      text: texts[i] || `文本 ${i + 1}`,
      status: "pending" as const,
      order: i,
    }))
    setJobs(initialJobs)

    // Poll for progress - in real implementation, poll /api/audio/batch/[batchId]/status
    // For now, simulate sequential generation
    let currentIndex = 0
    const interval = setInterval(async () => {
      if (currentIndex >= total) {
        clearInterval(interval)
        setIsPolling(false)
        return
      }

      // Simulate generating current job
      setJobs((prev) => {
        const newJobs = [...prev]
        if (currentIndex < total && newJobs[currentIndex].status === "pending") {
          newJobs[currentIndex] = {
            ...newJobs[currentIndex],
            status: "generating",
          }
        }
        return newJobs
      })

      // Simulate completing previous job (after delay)
      if (currentIndex > 0) {
        setTimeout(() => {
          setJobs((prev) => {
            const newJobs = [...prev]
            if (newJobs[currentIndex - 1].status === "generating") {
              newJobs[currentIndex - 1] = {
                ...newJobs[currentIndex - 1],
                status: "completed",
                audioFileId: `${batchId}-audio-${currentIndex - 1}`,
              }
            }

            // Check if all completed
            const allCompleted = newJobs.every(
              (job) => job.status === "completed" || job.status === "failed"
            )
            if (allCompleted) {
              setIsPolling(false)
              onComplete?.()
            }

            return newJobs
          })
        }, 1500)
      }

      currentIndex++
    }, 2000) // Poll every 2 seconds

    return () => clearInterval(interval)
  }, [batchId, total, isPolling, onComplete, texts])

  const completed = jobs.filter((j) => j.status === "completed").length
  const failed = jobs.filter((j) => j.status === "failed").length
  const generating = jobs.filter((j) => j.status === "generating").length
  const pending = jobs.filter((j) => j.status === "pending").length
  const progress = total > 0 ? ((completed + failed) / total) * 100 : 0

  const getStatusIcon = (status: BatchJob["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="h-4 w-4 text-green-500" />
      case "failed":
        return <XCircle className="h-4 w-4 text-red-500" />
      case "generating":
        return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
      default:
        return <Clock className="h-4 w-4 text-gray-400" />
    }
  }

  const getStatusBadge = (status: BatchJob["status"]) => {
    switch (status) {
      case "completed":
        return <Badge variant="default" className="bg-green-500">完成</Badge>
      case "failed":
        return <Badge variant="destructive">失败</Badge>
      case "generating":
        return <Badge variant="default" className="bg-blue-500">生成中</Badge>
      default:
        return <Badge variant="secondary">等待中</Badge>
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>批量生成进度</CardTitle>
            <CardDescription>
              正在生成 {total} 个音频文件
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setIsPolling(false)
              onCancel?.()
            }}
            aria-label="取消生成"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Overall Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">总体进度</span>
            <span className="text-muted-foreground">
              {completed + failed} / {total} 完成
            </span>
          </div>
          <Progress value={progress} className="h-3" />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>已完成: {completed}</span>
            <span>失败: {failed}</span>
            <span>生成中: {generating}</span>
            <span>等待中: {pending}</span>
          </div>
        </div>

        {/* Failed Files Summary */}
        {failed > 0 && (
          <Alert variant="error">
            <AlertIcon variant="error" />
            <AlertDescription>
              {failed} 个文件生成失败，可以稍后重试
            </AlertDescription>
          </Alert>
        )}

        {/* Jobs List */}
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {jobs.map((job) => (
            <div
              key={job.id}
              className={cn(
                "flex items-center gap-3 p-3 rounded-lg border transition-colors",
                job.status === "generating" && "bg-blue-50 dark:bg-blue-950 border-blue-200",
                job.status === "completed" && "bg-green-50 dark:bg-green-950 border-green-200",
                job.status === "failed" && "bg-red-50 dark:bg-red-950 border-red-200"
              )}
            >
              <div className="shrink-0">{getStatusIcon(job.status)}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium truncate">
                    {job.text || `文本 ${job.order + 1}`}
                  </span>
                  {getStatusBadge(job.status)}
                </div>
                {job.error && (
                  <p className="text-xs text-red-600 dark:text-red-400">
                    {job.error}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        {completed + failed === total && (
          <div className="flex gap-2 pt-4 border-t">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                setIsPolling(false)
                onCancel?.()
              }}
            >
              关闭
            </Button>
            <Button
              className="flex-1"
              onClick={() => {
                // TODO: Navigate to library or show results
                window.location.href = "/library"
              }}
            >
              查看结果
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
