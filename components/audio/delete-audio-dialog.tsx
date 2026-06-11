/**
 * Delete Audio Dialog Component
 * Confirmation dialog for deleting audio files
 */

"use client"

import * as React from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertTriangle } from "lucide-react"
import { useToast } from "@/components/ui/toast-provider"

interface DeleteAudioDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  fileName: string
  count?: number
  onDelete: () => Promise<void>
}

export function DeleteAudioDialog({
  open,
  onOpenChange,
  fileName,
  count = 1,
  onDelete,
}: DeleteAudioDialogProps) {
  const [isLoading, setIsLoading] = React.useState(false)
  const { addToast } = useToast()

  const handleDelete = async () => {
    setIsLoading(true)
    try {
      await onDelete()
      addToast({
        variant: "success",
        title: "删除成功",
        description:
          count > 1
            ? `已删除 ${count} 个音频文件`
            : `音频文件 "${fileName}" 已删除`,
      })
      onOpenChange(false)
    } catch (error) {
      addToast({
        variant: "error",
        title: "删除失败",
        description: error instanceof Error ? error.message : "无法删除音频文件",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>确认删除</DialogTitle>
          <DialogDescription>
            此操作无法撤销
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <Alert variant="warning">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              {count > 1 ? (
                <>
                  确定要删除选中的 <strong>{count} 个音频文件</strong> 吗？
                  此操作将永久删除这些文件，无法恢复。
                </>
              ) : (
                <>
                  确定要删除音频文件 <strong>「{fileName}」</strong> 吗？
                  此操作将永久删除文件，无法恢复。
                </>
              )}
            </AlertDescription>
          </Alert>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            取消
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={isLoading}
          >
            {isLoading ? "删除中..." : "删除"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
