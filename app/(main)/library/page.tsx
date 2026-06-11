/**
 * Audio Library Page
 * List of all generated audio files with group tree navigation
 */

"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/lib/context/auth-context"
import { AudioFileCard, type AudioFile } from "@/components/audio/audio-file-card"
import { GroupTree } from "@/components/library/group-tree"
import { CreateGroupDialog } from "@/components/library/create-group-dialog"
import { RenameAudioDialog } from "@/components/audio/rename-audio-dialog"
import { DeleteAudioDialog } from "@/components/audio/delete-audio-dialog"
import { MoveToGroupDialog } from "@/components/audio/move-to-group-dialog"
import { Search, LayoutGrid, List, Trash2, Download } from "lucide-react"
import Link from "next/link"
import type { UserGroup } from "@/lib/types/database"
import { parseApiData, parseApiJson } from "@/lib/api/fetch-client"
import { useToast } from "@/components/ui/toast-provider"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Skeleton } from "@/components/ui/skeleton"

type LibraryViewMode = "grid" | "list"
const VIEW_MODE_STORAGE_KEY = "library-view-mode"

// Helper function to convert database AudioFile to component AudioFile
function convertDbAudioFile(dbFile: any): AudioFile {
  return {
    id: dbFile.id,
    title: dbFile.title,
    text: dbFile.source_text,
    language: dbFile.language_code,
    voice: dbFile.voice_name || dbFile.voice_id,
    style: dbFile.style || undefined,
    speed: dbFile.speed,
    duration: dbFile.duration || 0,
    createdAt: new Date(dbFile.created_at).toLocaleString("zh-CN"),
    fileSize: dbFile.file_size || undefined,
    groupId: dbFile.group_id || null,
    url: dbFile.storage_path ? `/api/audio/${dbFile.id}/download` : "", // TODO: Generate signed URL
  }
}

// Mock audio files data with group_id (fallback)
const mockAudioFiles: AudioFile[] = [
  {
    id: "1",
    title: "欢迎使用 AudioFactory",
    text: "你好，欢迎使用 AudioFactory",
    language: "zh-CN",
    voice: "晓晓 (女声)",
    style: "default",
    speed: 1.0,
    duration: 2.5,
    createdAt: "2024-12-18 10:30",
    groupId: null,
    url: "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OSfTgwOUKjl8LZjGwY4kdfyzHksBSR3x/DdkEAKFF606euoVRQKRp/g8r5sIQUrgc7y2Yk2CBtpvfDkn04MDlCo5fC2YxsGOJHX8sx5LAUkd8fw3ZBACg==",
  },
  {
    id: "2",
    title: "测试音频",
    text: "这是一个测试",
    language: "zh-CN",
    voice: "云希 (男声)",
    style: "default",
    speed: 1.0,
    duration: 1.8,
    createdAt: "2024-12-18 09:15",
    groupId: "group-1",
    url: "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OSfTgwOUKjl8LZjGwY4kdfyzHksBSR3x/DdkEAKFF606euoVRQKRp/g8r5sIQUrgc7y2Yk2CBtpvfDkn04MDlCo5fC2YxsGOJHX8sx5LAUkd8fw3ZBACg==",
  },
  {
    id: "3",
    title: "Hello World",
    text: "Hello, this is a test",
    language: "en-US",
    voice: "Aria (Female)",
    style: "default",
    speed: 1.0,
    duration: 2.0,
    createdAt: "2024-12-17 15:20",
    groupId: "group-1",
    url: "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OSfTgwOUKjl8LZjGwY4kdfyzHksBSR3x/DdkEAKFF606euoVRQKRp/g8r5sIQUrgc7y2Yk2CBtpvfDkn04MDlCo5fC2YxsGOJHX8sx5LAUkd8fw3ZBACg==",
  },
  {
    id: "4",
    title: "项目文档",
    text: "这是项目文档的音频版本",
    language: "zh-CN",
    voice: "晓晓 (女声)",
    style: "default",
    speed: 1.0,
    duration: 3.2,
    createdAt: "2024-12-16 14:00",
    groupId: "group-2",
    url: "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OSfTgwOUKjl8LZjGwY4kdfyzHksBSR3x/DdkEAKFF606euoVRQKRp/g8r5sIQUrgc7y2Yk2CBtpvfDkn04MDlCo5fC2YxsGOJHX8sx5LAUkd8fw3ZBACg==",
  },
]

// Mock groups data
const mockGroups: UserGroup[] = [
  {
    id: "group-1",
    user_id: "user-1",
    name: "工作项目",
    description: "工作相关的音频文件",
    created_at: "2024-12-15T10:00:00Z",
    updated_at: "2024-12-15T10:00:00Z",
  },
  {
    id: "group-2",
    user_id: "user-1",
    name: "个人收藏",
    description: "个人收藏的音频",
    created_at: "2024-12-16T10:00:00Z",
    updated_at: "2024-12-16T10:00:00Z",
  },
]

export default function LibraryPage() {
  const { user } = useAuth()
  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedGroupId, setSelectedGroupId] = React.useState<string | null>(null)
  const [groups, setGroups] = React.useState<UserGroup[]>(mockGroups)
  const [createGroupOpen, setCreateGroupOpen] = React.useState(false)
  const [editingGroup, setEditingGroup] = React.useState<UserGroup | null>(null)
  const [renamingFile, setRenamingFile] = React.useState<AudioFile | null>(null)
  const [deletingFile, setDeletingFile] = React.useState<AudioFile | null>(null)
  const [movingFile, setMovingFile] = React.useState<AudioFile | null>(null)
  const [viewMode, setViewMode] = React.useState<LibraryViewMode>("grid")
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set())
  const [batchDeleteOpen, setBatchDeleteOpen] = React.useState(false)
  const [isBatchDownloading, setIsBatchDownloading] = React.useState(false)
  const { addToast } = useToast()
  const queryClient = useQueryClient()

  React.useEffect(() => {
    const saved = localStorage.getItem(VIEW_MODE_STORAGE_KEY)
    if (saved === "grid" || saved === "list") {
      setViewMode(saved)
    }
  }, [])

  const handleViewModeChange = (mode: LibraryViewMode) => {
    setViewMode(mode)
    localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode)
  }

  // Fetch groups
  const { data: groupsData } = useQuery({
    queryKey: ["groups"],
    queryFn: async () => {
      const response = await fetch("/api/groups")
      if (!response.ok) {
        throw new Error("Failed to fetch groups")
      }
      return (await parseApiData<UserGroup[]>(response))
    },
    enabled: !!user,
    staleTime: 60000, // 1 minute
  })

  // Update groups state when data changes
  React.useEffect(() => {
    if (groupsData) {
      setGroups(groupsData)
    }
  }, [groupsData])

  // Fetch audio files
  const { data: audioFilesData, isLoading: isLoadingFiles } = useQuery({
    queryKey: ["audioFiles", selectedGroupId, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (selectedGroupId) {
        params.append("groupId", selectedGroupId)
      }
      if (searchQuery) {
        params.append("q", searchQuery)
      }
      params.append("page", "1")
      params.append("limit", "100")

      const response = await fetch(`/api/audio/list?${params.toString()}`)
      if (!response.ok) {
        throw new Error("Failed to fetch audio files")
      }
      const data = await parseApiData<{ files: unknown[] }>(response)
      return data.files.map(convertDbAudioFile) as AudioFile[]
    },
    enabled: !!user,
    staleTime: 30000, // 30 seconds
  })

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (fileId: string) => {
      const response = await fetch(`/api/audio/${fileId}`, {
        method: "DELETE",
      })
      if (!response.ok) {
        const result = await parseApiJson(response)
        throw new Error(
          result.status === "error" ? result.error.message : "Failed to delete audio file"
        )
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["audioFiles"] })
      setDeletingFile(null)
    },
  })

  // Batch delete mutation
  const batchDeleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      const response = await fetch("/api/audio/batch-delete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ids }),
      })
      if (!response.ok) {
        const result = await parseApiJson(response)
        throw new Error(
          result.status === "error" ? result.error.message : "Failed to delete audio files"
        )
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["audioFiles"] })
      setSelectedIds(new Set())
      setBatchDeleteOpen(false)
    },
  })

  // Update audio file mutation (title + group)
  const updateAudioMutation = useMutation({
    mutationFn: async ({
      fileId,
      title,
      groupId,
    }: {
      fileId: string
      title: string
      groupId: string | null
    }) => {
      const response = await fetch(`/api/audio/${fileId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title, groupId }),
      })
      if (!response.ok) {
        const result = await parseApiJson(response)
        throw new Error(
          result.status === "error" ? result.error.message : "Failed to update audio file"
        )
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["audioFiles"] })
      setRenamingFile(null)
    },
  })

  // Move to group mutation
  const moveToGroupMutation = useMutation({
    mutationFn: async ({ fileId, groupId }: { fileId: string; groupId: string | null }) => {
      const response = await fetch(`/api/audio/${fileId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ groupId }),
      })
      if (!response.ok) {
        const result = await parseApiJson(response)
        throw new Error(
          result.status === "error" ? result.error.message : "Failed to move audio file"
        )
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["audioFiles"] })
      setMovingFile(null)
    },
  })

  React.useEffect(() => {
    setSelectedIds(new Set())
  }, [selectedGroupId, searchQuery])

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col">
        <main className="flex-1 container mx-auto p-4 flex items-center justify-center">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>需要登录</CardTitle>
              <CardDescription>请先登录以访问音频库</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/generate">
                <Button className="w-full">前往登录</Button>
              </Link>
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  // Use fetched files or fallback to mock data, with group names resolved
  const groupNameMap = new Map(groups.map((g) => [g.id, g.name]))
  const audioFiles = (audioFilesData || (user ? [] : mockAudioFiles)).map((file) => ({
    ...file,
    groupName: file.groupId ? groupNameMap.get(file.groupId) ?? null : null,
  }))

  // Filter files by selected group and search query (if using mock data)
  const filteredFiles = user
    ? audioFiles // API already filters
    : audioFiles.filter((file) => {
      const matchesGroup = selectedGroupId === null || file.groupId === selectedGroupId
      const matchesSearch =
        file.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        file.text.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesGroup && matchesSearch
    })

  const toggleSelect = (fileId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(fileId)) {
        next.delete(fileId)
      } else {
        next.add(fileId)
      }
      return next
    })
  }

  const allFilteredSelected =
    filteredFiles.length > 0 && filteredFiles.every((file) => selectedIds.has(file.id))
  const someFilteredSelected = filteredFiles.some((file) => selectedIds.has(file.id))

  const handleSelectAll = () => {
    if (allFilteredSelected) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(filteredFiles.map((file) => file.id)))
    }
  }

  const handleBatchDownload = async () => {
    const ids = Array.from(selectedIds)
    if (ids.length === 0) return

    setIsBatchDownloading(true)
    try {
      const response = await fetch("/api/audio/batch-download", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ids }),
      })

      if (!response.ok) {
        const result = await parseApiJson(response)
        throw new Error(
          result.status === "error" ? result.error.message : "批量下载失败"
        )
      }

      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = url
      link.download = `audiofactory-${new Date().toISOString().slice(0, 10)}.zip`
      link.click()
      URL.revokeObjectURL(url)

      addToast({
        variant: "success",
        title: "下载已开始",
        description: `已打包 ${ids.length} 个音频文件`,
      })
    } catch (error) {
      addToast({
        variant: "error",
        title: "下载失败",
        description: error instanceof Error ? error.message : "无法批量下载音频文件",
      })
    } finally {
      setIsBatchDownloading(false)
    }
  }

  const renderFileActions = (file: AudioFile) => ({
    onPlay: (f: AudioFile) => {
      console.log("Play:", f.id)
    },
    onDownload: async (f: AudioFile) => {
      try {
        if (user && f.id) {
          window.location.href = `/api/audio/${f.id}/download?download=1`
        } else if (f.url) {
          const link = document.createElement("a")
          link.href = f.url
          link.download = `${f.title}.wav`
          link.click()
        }
      } catch (error) {
        addToast({
          variant: "error",
          title: "下载失败",
          description: error instanceof Error ? error.message : "无法下载音频文件",
        })
      }
    },
    onEdit: (f: AudioFile) => {
      setRenamingFile(f)
    },
    onDelete: (f: AudioFile) => {
      setDeletingFile(f)
    },
    onGroupClick: (groupId: string) => {
      setSelectedGroupId(groupId)
    },
    onMoveToGroup: (f: AudioFile) => {
      setMovingFile(f)
    },
    isSelected: selectedIds.has(file.id),
    onSelect: () => toggleSelect(file.id),
  })

  const handleCreateGroup = async (name: string, description?: string) => {
    try {
      const response = await fetch("/api/groups", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, description }),
      })

      const result = await parseApiJson(response)
      if (result.status === "error") {
        throw new Error(result.error.message)
      }

      queryClient.invalidateQueries({ queryKey: ["groups"] })
      addToast({
        variant: "success",
        title: "创建成功",
        description: `分组 "${name}" 已创建`,
      })
    } catch (error) {
      addToast({
        variant: "error",
        title: "创建失败",
        description: error instanceof Error ? error.message : "无法创建分组",
      })
      throw error
    }
  }

  const handleEditGroup = async (group: UserGroup, name: string, description?: string) => {
    try {
      const response = await fetch(`/api/groups/${group.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, description }),
      })

      const result = await parseApiJson(response)
      if (result.status === "error") {
        throw new Error(result.error.message)
      }

      queryClient.invalidateQueries({ queryKey: ["groups"] })
      addToast({
        variant: "success",
        title: "更新成功",
        description: `分组已更新为 "${name}"`,
      })
      setEditingGroup(null)
    } catch (error) {
      addToast({
        variant: "error",
        title: "更新失败",
        description: error instanceof Error ? error.message : "无法更新分组",
      })
      throw error
    }
  }

  const handleDeleteGroup = async (groupId: string) => {
    try {
      const response = await fetch(`/api/groups/${groupId}`, {
        method: "DELETE",
      })

      const result = await parseApiJson(response)
      if (result.status === "error") {
        throw new Error(result.error.message)
      }

      queryClient.invalidateQueries({ queryKey: ["groups"] })
      if (selectedGroupId === groupId) {
        setSelectedGroupId(null)
      }
      addToast({
        variant: "success",
        title: "删除成功",
        description: "分组已删除",
      })
    } catch (error) {
      addToast({
        variant: "error",
        title: "删除失败",
        description: error instanceof Error ? error.message : "无法删除分组",
      })
      throw error
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Group Tree */}
        <aside className="w-64 border-r bg-muted/30 flex-shrink-0 flex flex-col">
          <GroupTree
            groups={groups}
            selectedGroupId={selectedGroupId}
            onSelectGroup={setSelectedGroupId}
            onCreateGroup={() => {
              setEditingGroup(null)
              setCreateGroupOpen(true)
            }}
            onEditGroup={(group) => {
              setEditingGroup(group)
              setCreateGroupOpen(true)
            }}
            onDeleteGroup={handleDeleteGroup}
          />
        </aside>

        {/* Right Content - Audio Files List */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
            <div className="max-w-6xl mx-auto space-y-6">
              {/* Page Header */}
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold">音频库</h1>
                  <p className="text-muted-foreground">
                    {selectedGroupId
                      ? `分组：${groups.find((g) => g.id === selectedGroupId)?.name || "未知"}`
                      : "管理和查看所有生成的音频文件"}
                  </p>
                </div>
                <Link href="/generate">
                  <Button>生成新音频</Button>
                </Link>
              </div>

              {/* Search & Toolbar */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="搜索音频文件..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center rounded-md border p-1">
                    <Button
                      type="button"
                      variant={viewMode === "grid" ? "secondary" : "ghost"}
                      size="sm"
                      className="h-8 px-2"
                      onClick={() => handleViewModeChange("grid")}
                      aria-label="卡片视图"
                      aria-pressed={viewMode === "grid"}
                    >
                      <LayoutGrid className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant={viewMode === "list" ? "secondary" : "ghost"}
                      size="sm"
                      className="h-8 px-2"
                      onClick={() => handleViewModeChange("list")}
                      aria-label="列表视图"
                      aria-pressed={viewMode === "list"}
                    >
                      <List className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {!isLoadingFiles && filteredFiles.length > 0 && (
                <div className="flex flex-wrap items-center gap-3 rounded-lg border bg-muted/30 px-4 py-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={allFilteredSelected}
                      ref={(el) => {
                        if (el) el.indeterminate = someFilteredSelected && !allFilteredSelected
                      }}
                      onChange={handleSelectAll}
                      className="h-4 w-4 rounded border-input"
                    />
                    <span className="text-sm">
                      {allFilteredSelected ? "取消全选" : "全选"}
                    </span>
                  </label>
                  {selectedIds.size > 0 && (
                    <>
                      <span className="text-sm text-muted-foreground">
                        已选 {selectedIds.size} 项
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleBatchDownload}
                        disabled={isBatchDownloading}
                      >
                        <Download className="mr-2 h-4 w-4" />
                        {isBatchDownloading ? "打包中..." : "批量下载"}
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => setBatchDeleteOpen(true)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        批量删除
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedIds(new Set())}
                      >
                        取消选择
                      </Button>
                    </>
                  )}
                </div>
              )}

              {/* Audio Files Grid/List */}
              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                    : "flex flex-col gap-2"
                }
              >
                {isLoadingFiles ? (
                  <div className="col-span-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                      <Card key={i}>
                        <CardHeader>
                          <Skeleton className="h-6 w-3/4" />
                          <Skeleton className="h-4 w-1/2 mt-2" />
                        </CardHeader>
                        <CardContent>
                          <Skeleton className="h-10 w-10 rounded-full mb-4" />
                          <div className="flex gap-2">
                            <Skeleton className="h-6 w-16" />
                            <Skeleton className="h-6 w-16" />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : filteredFiles.length > 0 ? (
                  filteredFiles.map((file) => (
                    <AudioFileCard
                      key={file.id}
                      file={file}
                      variant={viewMode}
                      {...renderFileActions(file)}
                    />
                  ))
                ) : (
                  <div className={viewMode === "grid" ? "col-span-full py-12 text-center" : "py-12 text-center"}>
                    <p className="text-muted-foreground mb-4">
                      {searchQuery
                        ? "没有找到匹配的音频文件"
                        : selectedGroupId
                          ? "此分组中还没有音频文件"
                          : "还没有生成的音频文件"}
                    </p>
                    {!searchQuery && !selectedGroupId && (
                      <Link href="/generate">
                        <Button>开始生成音频</Button>
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Create/Edit Group Dialog */}
      <CreateGroupDialog
        open={createGroupOpen}
        onOpenChange={setCreateGroupOpen}
        onSubmit={editingGroup ? (name, desc) => handleEditGroup(editingGroup, name, desc) : handleCreateGroup}
        defaultName={editingGroup?.name || ""}
        defaultDescription={editingGroup?.description || ""}
        title={editingGroup ? "编辑分组" : "创建分组"}
        submitLabel={editingGroup ? "保存" : "创建"}
      />

      {/* Edit Audio Dialog */}
      {renamingFile && (
        <RenameAudioDialog
          open={!!renamingFile}
          onOpenChange={(open) => !open && setRenamingFile(null)}
          currentTitle={renamingFile.title}
          currentGroupId={renamingFile.groupId ?? null}
          groups={groups}
          onSave={async ({ title, groupId }) => {
            await updateAudioMutation.mutateAsync({
              fileId: renamingFile.id,
              title,
              groupId,
            })
          }}
        />
      )}

      {/* Delete Audio Dialog */}
      {deletingFile && (
        <DeleteAudioDialog
          open={!!deletingFile}
          onOpenChange={(open) => !open && setDeletingFile(null)}
          fileName={deletingFile.title}
          onDelete={async () => {
            await deleteMutation.mutateAsync(deletingFile.id)
          }}
        />
      )}

      {/* Batch Delete Dialog */}
      <DeleteAudioDialog
        open={batchDeleteOpen}
        onOpenChange={setBatchDeleteOpen}
        fileName=""
        count={selectedIds.size}
        onDelete={async () => {
          await batchDeleteMutation.mutateAsync(Array.from(selectedIds))
        }}
      />

      {/* Move to Group Dialog */}
      {movingFile && (
        <MoveToGroupDialog
          open={!!movingFile}
          onOpenChange={(open) => !open && setMovingFile(null)}
          currentGroupId={movingFile.groupId ?? null}
          groups={groups}
          onMove={async (groupId) => {
            await moveToGroupMutation.mutateAsync({
              fileId: movingFile.id,
              groupId,
            })
          }}
        />
      )}
    </div>
  )
}
