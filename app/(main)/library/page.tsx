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
import { Search } from "lucide-react"
import Link from "next/link"
import type { UserGroup } from "@/lib/types/database"
import { parseApiData, parseApiJson } from "@/lib/api/fetch-client"
import { useToast } from "@/components/ui/toast-provider"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Skeleton } from "@/components/ui/skeleton"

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
  const { addToast } = useToast()
  const queryClient = useQueryClient()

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

  // Rename mutation
  const renameMutation = useMutation({
    mutationFn: async ({ fileId, newTitle }: { fileId: string; newTitle: string }) => {
      const response = await fetch(`/api/audio/${fileId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title: newTitle }),
      })
      if (!response.ok) {
        const result = await parseApiJson(response)
        throw new Error(
          result.status === "error" ? result.error.message : "Failed to rename audio file"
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

  // Use fetched files or fallback to mock data
  const audioFiles = audioFilesData || (user ? [] : mockAudioFiles)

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

              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="搜索音频文件..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Audio Files Grid/List */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                      variant="grid"
                      onPlay={(f) => {
                        // TODO: Implement play functionality
                        console.log("Play:", f.id)
                      }}
                      onDownload={async (f) => {
                        try {
                          // Use download endpoint for authenticated users
                          if (user && f.id) {
                            window.location.href = `/api/audio/${f.id}/download`
                          } else if (f.url) {
                            // Fallback for mock data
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
                      }}
                      onEdit={(f) => {
                        setRenamingFile(f)
                      }}
                      onDelete={(f) => {
                        setDeletingFile(f)
                      }}
                      onGroupClick={(groupId) => {
                        setSelectedGroupId(groupId)
                      }}
                      onMoveToGroup={(f) => {
                        setMovingFile(f)
                      }}
                    />
                  ))
                ) : (
                  <div className="col-span-full py-12 text-center">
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

      {/* Rename Audio Dialog */}
      {renamingFile && (
        <RenameAudioDialog
          open={!!renamingFile}
          onOpenChange={(open) => !open && setRenamingFile(null)}
          currentTitle={renamingFile.title}
          onRename={async (newTitle) => {
            await renameMutation.mutateAsync({
              fileId: renamingFile.id,
              newTitle,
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
