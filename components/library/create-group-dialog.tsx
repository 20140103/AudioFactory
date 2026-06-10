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
import { Textarea } from "@/components/ui/textarea"

export interface CreateGroupDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (name: string, description?: string) => void | Promise<void>
  defaultName?: string
  defaultDescription?: string
  title?: string
  submitLabel?: string
}

export function CreateGroupDialog({
  open,
  onOpenChange,
  onSubmit,
  defaultName = "",
  defaultDescription = "",
  title = "创建分组",
  submitLabel = "创建",
}: CreateGroupDialogProps) {
  const [name, setName] = React.useState(defaultName)
  const [description, setDescription] = React.useState(defaultDescription)
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  React.useEffect(() => {
    if (open) {
      setName(defaultName)
      setDescription(defaultDescription)
    }
  }, [open, defaultName, defaultDescription])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    setIsSubmitting(true)
    try {
      await onSubmit(name.trim(), description.trim() || undefined)
      onOpenChange(false)
      setName("")
      setDescription("")
    } catch (error) {
      console.error("Failed to create group:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>
              创建一个新分组来组织您的音频文件
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="group-name">分组名称 *</Label>
              <Input
                id="group-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="例如：项目A、个人收藏"
                required
                maxLength={50}
                autoFocus
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="group-description">描述（可选）</Label>
              <Textarea
                id="group-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="添加分组描述..."
                rows={3}
                maxLength={200}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              取消
            </Button>
            <Button type="submit" disabled={!name.trim() || isSubmitting}>
              {isSubmitting ? "创建中..." : submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
