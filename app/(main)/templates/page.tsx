/**
 * Templates Page
 * Manage audio generation templates
 * Based on Epic 6: 模板管理
 */

"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/lib/context/auth-context"
import { useToast } from "@/components/ui/toast-provider"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Plus, Edit, Trash2, Play, FileText } from "lucide-react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MoreVertical } from "lucide-react"
import { CreateTemplateDialog } from "@/components/templates/create-template-dialog"
import { EditTemplateDialog } from "@/components/templates/edit-template-dialog"
import { DeleteTemplateDialog } from "@/components/templates/delete-template-dialog"
import type { Template } from "@/lib/types/database"
import { parseApiJson } from "@/lib/api/fetch-client"

export default function TemplatesPage() {
  const { user } = useAuth()
  const { addToast } = useToast()
  const queryClient = useQueryClient()
  const [createDialogOpen, setCreateDialogOpen] = React.useState(false)
  const [editingTemplate, setEditingTemplate] = React.useState<Template | null>(null)
  const [deletingTemplate, setDeletingTemplate] = React.useState<Template | null>(null)

  // Fetch templates
  const { data: templates, isLoading } = useQuery({
    queryKey: ["templates"],
    queryFn: async () => {
      const response = await fetch("/api/templates")
      if (!response.ok) {
        throw new Error("Failed to fetch templates")
      }
      const result = await parseApiJson(response)
      if (result.status === "error") {
        throw new Error(result.error.message)
      }
      return result.data as Template[]
    },
    enabled: !!user,
    staleTime: 60000, // 1 minute
  })

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (templateId: string) => {
      const response = await fetch(`/api/templates/${templateId}`, {
        method: "DELETE",
      })
      if (!response.ok) {
        const result = await parseApiJson(response)
        throw new Error(
          result.status === "error" ? result.error.message : "Failed to delete template"
        )
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["templates"] })
      setDeletingTemplate(null)
      addToast({
        variant: "success",
        title: "删除成功",
        description: "模板已删除",
      })
    },
    onError: (error) => {
      addToast({
        variant: "error",
        title: "删除失败",
        description: error instanceof Error ? error.message : "无法删除模板",
      })
    },
  })

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col">
        <main className="flex-1 container mx-auto p-4 flex items-center justify-center">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>需要登录</CardTitle>
              <CardDescription>请先登录以访问模板管理</CardDescription>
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

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1 container mx-auto p-4 md:p-6 lg:p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Page Header */}
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <h1 className="text-3xl font-bold">模板管理</h1>
              <p className="text-muted-foreground">
                保存和管理常用的音频生成配置模板
              </p>
            </div>
            <Button onClick={() => setCreateDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              创建模板
            </Button>
          </div>

          {/* Templates Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <Card key={i}>
                  <CardHeader>
                    <div className="h-6 bg-muted animate-pulse rounded w-3/4" />
                    <div className="h-4 bg-muted animate-pulse rounded w-1/2 mt-2" />
                  </CardHeader>
                  <CardContent>
                    <div className="h-4 bg-muted animate-pulse rounded w-full mb-2" />
                    <div className="h-4 bg-muted animate-pulse rounded w-2/3" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : templates && templates.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {templates.map((template) => (
                <Card key={template.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg truncate">{template.name}</CardTitle>
                        {template.description && (
                          <CardDescription className="mt-1 line-clamp-2">
                            {template.description}
                          </CardDescription>
                        )}
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => {
                              // Navigate to generate page with template applied
                              window.location.href = `/generate?template=${template.id}`
                            }}
                          >
                            <Play className="mr-2 h-4 w-4" />
                            应用模板
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setEditingTemplate(template)}>
                            <Edit className="mr-2 h-4 w-4" />
                            编辑
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setDeletingTemplate(template)}
                            className="text-destructive"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            删除
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary">{template.language_code}</Badge>
                      <Badge variant="outline">{template.voice_id}</Badge>
                      {template.style && (
                        <Badge variant="outline">{template.style}</Badge>
                      )}
                      <Badge variant="outline">{template.speed.toFixed(1)}x</Badge>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      创建于 {new Date(template.created_at).toLocaleDateString("zh-CN")}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">还没有模板</h3>
                <p className="text-sm text-muted-foreground mb-4 text-center">
                  创建模板可以快速重用常用的音频生成配置
                </p>
                <Button onClick={() => setCreateDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  创建第一个模板
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      {/* Create Template Dialog */}
      <CreateTemplateDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["templates"] })
          setCreateDialogOpen(false)
        }}
      />

      {/* Edit Template Dialog */}
      {editingTemplate && (
        <EditTemplateDialog
          open={!!editingTemplate}
          onOpenChange={(open) => !open && setEditingTemplate(null)}
          template={editingTemplate}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ["templates"] })
            setEditingTemplate(null)
          }}
        />
      )}

      {/* Delete Template Dialog */}
      {deletingTemplate && (
        <DeleteTemplateDialog
          open={!!deletingTemplate}
          onOpenChange={(open) => !open && setDeletingTemplate(null)}
          template={deletingTemplate}
          onDelete={() => deleteMutation.mutate(deletingTemplate.id)}
        />
      )}
    </div>
  )
}
