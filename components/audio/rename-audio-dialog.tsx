/**
 * Rename Audio Dialog Component
 * Dialog for renaming audio files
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/toast-provider"

interface RenameAudioDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentTitle: string
  onRename: (newTitle: string) => Promise<void>
}

export function RenameAudioDialog({
  open,
  onOpenChange,
  currentTitle,
  onRename,
}: RenameAudioDialogProps) {
  const [newTitle, setNewTitle] = React.useState(currentTitle)
  const [isLoading, setIsLoading] = React.useState(false)
  const { addToast } = useToast()

  React.useEffect(() => {
    if (open) {
      setNewTitle(currentTitle)
    }
  }, [open, currentTitle])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim() || newTitle.trim() === currentTitle) {
      onOpenChange(false)
      return
    }

    setIsLoading(true)
    try {
      await onRename(newTitle.trim())
      addToast({
        variant: "success",
        title: "重命名成功",
        description: `音频文件已重命名为 "${newTitle.trim()}"`,
      })
      onOpenChange(false)
    } catch (error) {
      addToast({
        variant: "error",
        title: "重命名失败",
        description: error instanceof Error ? error.message : "无法重命名音频文件",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>重命名音频文件</DialogTitle>
            <DialogDescription>
              输入新的文件名（最多200个字符）
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="title-input">文件名</Label>
              <Input
                id="title-input"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="输入文件名..."
                maxLength={200}
                disabled={isLoading}
                autoFocus
              />
              <p className="text-xs text-muted-foreground">
                {newTitle.length} / 200 字符
              </p>
            </div>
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
            <Button type="submit" disabled={isLoading || !newTitle.trim()}>
              {isLoading ? "保存中..." : "保存"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
