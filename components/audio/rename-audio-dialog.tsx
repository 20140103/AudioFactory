/**
 * Rename Audio Dialog Component
 * Dialog for editing audio file title and group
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
import { Select } from "@/components/ui/select"
import { useToast } from "@/components/ui/toast-provider"
import type { UserGroup } from "@/lib/types/database"

interface RenameAudioDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentTitle: string
  currentGroupId?: string | null
  groups?: UserGroup[]
  onSave: (data: { title: string; groupId: string | null }) => Promise<void>
}

export function RenameAudioDialog({
  open,
  onOpenChange,
  currentTitle,
  currentGroupId = null,
  groups = [],
  onSave,
}: RenameAudioDialogProps) {
  const [newTitle, setNewTitle] = React.useState(currentTitle)
  const [selectedGroupId, setSelectedGroupId] = React.useState("")
  const [isLoading, setIsLoading] = React.useState(false)
  const { addToast } = useToast()

  React.useEffect(() => {
    if (open) {
      setNewTitle(currentTitle)
      setSelectedGroupId(currentGroupId || "")
    }
  }, [open, currentTitle, currentGroupId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmedTitle = newTitle.trim()
    const nextGroupId = selectedGroupId || null
    const titleChanged = trimmedTitle !== currentTitle
    const groupChanged = nextGroupId !== (currentGroupId || null)

    if (!trimmedTitle) return
    if (!titleChanged && !groupChanged) {
      onOpenChange(false)
      return
    }

    setIsLoading(true)
    try {
      await onSave({ title: trimmedTitle, groupId: nextGroupId })
      addToast({
        variant: "success",
        title: "保存成功",
        description: "音频文件信息已更新",
      })
      onOpenChange(false)
    } catch (error) {
      addToast({
        variant: "error",
        title: "保存失败",
        description: error instanceof Error ? error.message : "无法更新音频文件",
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
            <DialogTitle>编辑音频文件</DialogTitle>
            <DialogDescription>
              修改文件名或所属分组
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
            <div className="space-y-2">
              <Label htmlFor="group-select">所属分组</Label>
              <Select
                id="group-select"
                value={selectedGroupId}
                onChange={(e) => setSelectedGroupId(e.target.value)}
                disabled={isLoading}
              >
                <option value="">未分组</option>
                {groups.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name}
                  </option>
                ))}
              </Select>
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
