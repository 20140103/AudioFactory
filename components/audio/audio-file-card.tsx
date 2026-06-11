/**
 * Audio File Card Component
 * Displays audio file information with playback and actions
 * Based on UX Design Specification
 */

"use client"

import * as React from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { AudioPlayer } from "@/components/ui/audio-player"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MoreVertical, Download, Trash2, Edit, Play, Pause, FolderOpen } from "lucide-react"
import { cn } from "@/lib/utils"

export interface AudioFile {
  id: string
  title: string
  text: string
  language: string
  voice: string
  style?: string
  speed: number
  duration: number
  createdAt: string
  fileSize?: number
  groupId?: string | null
  groupName?: string | null
  url: string
}

interface AudioFileCardProps {
  file: AudioFile
  variant?: "grid" | "list" | "compact"
  onPlay?: (file: AudioFile) => void
  onDownload?: (file: AudioFile) => void
  onEdit?: (file: AudioFile) => void
  onDelete?: (file: AudioFile) => void
  onGroupClick?: (groupId: string) => void
  onMoveToGroup?: (file: AudioFile) => void
  isSelected?: boolean
  onSelect?: (file: AudioFile) => void
  className?: string
}

export function AudioFileCard({
  file,
  variant = "grid",
  onPlay,
  onDownload,
  onEdit,
  onDelete,
  onGroupClick,
  onMoveToGroup,
  isSelected = false,
  onSelect,
  className,
}: AudioFileCardProps) {
  const [isPlaying, setIsPlaying] = React.useState(false)
  const [audioElement, setAudioElement] = React.useState<HTMLAudioElement | null>(null)

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return ""
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  React.useEffect(() => {
    if (file.url) {
      const audio = new Audio(file.url)
      setAudioElement(audio)

      audio.addEventListener("ended", () => setIsPlaying(false))
      audio.addEventListener("pause", () => setIsPlaying(false))
      audio.addEventListener("play", () => setIsPlaying(true))

      return () => {
        audio.pause()
        audio.removeEventListener("ended", () => setIsPlaying(false))
        audio.removeEventListener("pause", () => setIsPlaying(false))
        audio.removeEventListener("play", () => setIsPlaying(true))
      }
    }
  }, [file.url])

  const handlePlay = () => {
    if (!audioElement) return

    if (isPlaying) {
      audioElement.pause()
    } else {
      audioElement.play().catch((error) => {
        console.error("Failed to play audio:", error)
        setIsPlaying(false)
      })
    }
    onPlay?.(file)
  }

  const handleDownload = () => {
    onDownload?.(file)
  }

  const groupLabel = file.groupName ?? (file.groupId ? "未知分组" : "未分组")

  const groupBadge = (
    <Badge
      variant="outline"
      className={cn(
        "text-xs inline-flex items-center gap-1",
        file.groupId && onGroupClick && "cursor-pointer hover:bg-accent"
      )}
      onClick={
        file.groupId && onGroupClick
          ? (e) => {
              e.stopPropagation()
              onGroupClick(file.groupId!)
            }
          : undefined
      }
    >
      <FolderOpen className="h-3 w-3" />
      {groupLabel}
    </Badge>
  )

  const selectionCheckbox = onSelect ? (
    <input
      type="checkbox"
      checked={isSelected}
      onChange={() => onSelect(file)}
      onClick={(e) => e.stopPropagation()}
      className="h-4 w-4 rounded border-input shrink-0 cursor-pointer"
      aria-label={isSelected ? "取消选择" : "选择"}
    />
  ) : null

  if (variant === "compact") {
    return (
      <div
        className={cn(
          "flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors",
          isSelected && "border-purple-500 bg-purple-50 dark:bg-purple-950",
          className
        )}
      >
        <Button
          variant="ghost"
          size="icon"
          onClick={handlePlay}
          disabled={!file.url}
          className="h-8 w-8 rounded-full bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-700 hover:to-cyan-600 text-white"
          aria-label={isPlaying ? "暂停" : "播放"}
        >
          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </Button>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{file.title}</p>
          <p className="text-xs text-muted-foreground truncate">{file.text}</p>
        </div>
        <div className="text-xs text-muted-foreground">
          {formatDuration(file.duration)}
        </div>
      </div>
    )
  }

  if (variant === "list") {
    return (
      <div
        className={cn(
          "flex items-center gap-4 p-4 rounded-lg border hover:bg-muted/50 transition-colors group",
          isSelected && "border-purple-500 bg-purple-50 dark:bg-purple-950",
          className
        )}
      >
        {selectionCheckbox}
        <Button
          variant="ghost"
          size="icon"
          onClick={handlePlay}
          disabled={!file.url}
          className="h-10 w-10 rounded-full bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-700 hover:to-cyan-600 text-white shrink-0"
          aria-label={isPlaying ? "暂停" : "播放"}
        >
          {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <p className="text-sm font-medium truncate">{file.title}</p>
            <Badge variant="secondary" className="text-xs">
              {file.language}
            </Badge>
            {file.style && file.style !== "default" && (
              <Badge variant="outline" className="text-xs">
                {file.style}
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground truncate">{file.text}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-muted-foreground">
              {formatDuration(file.duration)}
            </span>
            {file.fileSize && (
              <>
                <span className="text-xs text-muted-foreground">·</span>
                <span className="text-xs text-muted-foreground">
                  {formatFileSize(file.fileSize)}
                </span>
              </>
            )}
            <span className="text-xs text-muted-foreground">·</span>
            <span className="text-xs text-muted-foreground">{file.createdAt}</span>
            <span className="text-xs text-muted-foreground">·</span>
            {groupBadge}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDownload}
            aria-label="下载"
          >
            <Download className="h-4 w-4" />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" aria-label="更多操作">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {onEdit && (
                <DropdownMenuItem onClick={() => onEdit(file)}>
                  <Edit className="mr-2 h-4 w-4" />
                  编辑
                </DropdownMenuItem>
              )}
              {onDownload && (
                <DropdownMenuItem onClick={() => onDownload(file)}>
                  <Download className="mr-2 h-4 w-4" />
                  下载
                </DropdownMenuItem>
              )}
              {onDelete && (
                <DropdownMenuItem
                  onClick={() => onDelete(file)}
                  className="text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  删除
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    )
  }

  // Grid variant (default)
  return (
    <Card
      className={cn(
        "hover:shadow-md transition-all group",
        isSelected && "border-purple-500 ring-2 ring-purple-500",
        className
      )}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          {selectionCheckbox}
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-base truncate mb-1">{file.title}</h4>
            <p className="text-sm text-muted-foreground line-clamp-2">{file.text}</p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label="更多操作"
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {onEdit && (
                <DropdownMenuItem onClick={() => onEdit(file)}>
                  <Edit className="mr-2 h-4 w-4" />
                  编辑
                </DropdownMenuItem>
              )}
              {onDownload && (
                <DropdownMenuItem onClick={() => onDownload(file)}>
                  <Download className="mr-2 h-4 w-4" />
                  下载
                </DropdownMenuItem>
              )}
              {onDelete && (
                <DropdownMenuItem
                  onClick={() => onDelete(file)}
                  className="text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  删除
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Audio Player - Compact */}
        <div className="flex items-center gap-3">
          <Button
            variant="default"
            size="icon"
            onClick={handlePlay}
            disabled={!file.url}
            className="h-10 w-10 rounded-full bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-700 hover:to-cyan-600 text-white shrink-0"
            aria-label={isPlaying ? "暂停" : "播放"}
          >
            {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
          </Button>
          <div className="flex-1 min-w-0">
            <div className="text-xs text-muted-foreground">
              {formatDuration(file.duration)}
            </div>
          </div>
        </div>

        {/* File Info Tags */}
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="text-xs">
            {file.language}
          </Badge>
          <Badge variant="outline" className="text-xs">
            {file.voice}
          </Badge>
          {file.style && file.style !== "default" && (
            <Badge variant="outline" className="text-xs">
              {file.style}
            </Badge>
          )}
          <Badge variant="outline" className="text-xs">
            {file.speed.toFixed(1)}x
          </Badge>
          {groupBadge}
        </div>

        {/* Metadata */}
        <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
          <span>{file.createdAt}</span>
          {file.fileSize && <span>{formatFileSize(file.fileSize)}</span>}
        </div>
      </CardContent>
    </Card>
  )
}
