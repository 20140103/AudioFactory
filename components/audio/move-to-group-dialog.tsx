/**
 * Move to Group Dialog Component
 * Dialog for moving audio files between groups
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
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { useToast } from "@/components/ui/toast-provider"
import type { UserGroup } from "@/lib/types/database"

interface MoveToGroupDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentGroupId: string | null
  groups: UserGroup[]
  onMove: (groupId: string | null) => Promise<void>
}

export function MoveToGroupDialog({
  open,
  onOpenChange,
  currentGroupId,
  groups,
  onMove,
}: MoveToGroupDialogProps) {
  const [selectedGroupId, setSelectedGroupId] = React.useState<string>("")
  const [isMoving, setIsMoving] = React.useState(false)
  const { addToast } = useToast()

  React.useEffect(() => {
    if (open) {
      setSelectedGroupId(currentGroupId || "")
    }
  }, [open, currentGroupId])

  const handleMove = async () => {
    setIsMoving(true)
    try {
      await onMove(selectedGroupId || null)
      addToast({
        variant: "success",
        title: "移动成功",
        description: "音频文件已移动到新分组",
      })
      onOpenChange(false)
    } catch (error) {
      addToast({
        variant: "error",
        title: "移动失败",
        description: error instanceof Error ? error.message : "无法移动音频文件",
      })
    } finally {
      setIsMoving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>移动到分组</DialogTitle>
          <DialogDescription>选择目标分组</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="group-select">选择分组</Label>
            <Select
              id="group-select"
              value={selectedGroupId}
              onChange={(e) => setSelectedGroupId(e.target.value)}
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
            disabled={isMoving}
          >
            取消
          </Button>
          <Button type="button" onClick={handleMove} disabled={isMoving}>
            {isMoving ? "移动中..." : "移动"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
