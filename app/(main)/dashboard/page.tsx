/**
 * Dashboard Page
 * User dashboard with recent activity and quick actions
 */

"use client"

import * as React from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useAuth } from "@/lib/context/auth-context"
import { Mic, FileAudio, FolderOpen, FileText, ArrowRight, Clock, TrendingUp } from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import { Skeleton } from "@/components/ui/skeleton"

export default function DashboardPage() {
  const { user } = useAuth()

  // Fetch recent audio files
  const { data: recentAudioData } = useQuery({
    queryKey: ["recentAudio"],
    queryFn: async () => {
      const response = await fetch("/api/audio/list?page=1&limit=5")
      if (!response.ok) {
        throw new Error("Failed to fetch audio files")
      }
      const result = await response.json()
      if (result.status === "error") {
        throw new Error(result.error.message)
      }
      return result.data.files.slice(0, 5)
    },
    enabled: !!user,
    staleTime: 30000,
  })

  // Fetch groups
  const { data: groupsData } = useQuery({
    queryKey: ["groups"],
    queryFn: async () => {
      const response = await fetch("/api/groups")
      if (!response.ok) {
        throw new Error("Failed to fetch groups")
      }
      const result = await response.json()
      if (result.status === "error") {
        throw new Error(result.error.message)
      }
      return result.data
    },
    enabled: !!user,
    staleTime: 60000,
  })

  // Fetch templates
  const { data: templatesData } = useQuery({
    queryKey: ["templates"],
    queryFn: async () => {
      const response = await fetch("/api/templates")
      if (!response.ok) {
        throw new Error("Failed to fetch templates")
      }
      const result = await response.json()
      if (result.status === "error") {
        throw new Error(result.error.message)
      }
      return result.data.slice(0, 4)
    },
    enabled: !!user,
    staleTime: 60000,
  })

  // Fetch audio count
  const { data: audioCountData } = useQuery({
    queryKey: ["audioCount"],
    queryFn: async () => {
      const response = await fetch("/api/audio/list?page=1&limit=1")
      if (!response.ok) {
        throw new Error("Failed to fetch audio count")
      }
      const result = await response.json()
      if (result.status === "error") {
        throw new Error(result.error.message)
      }
      return result.data.pagination.total
    },
    enabled: !!user,
    staleTime: 60000,
  })

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col">
        <main className="flex-1 container mx-auto p-4 flex items-center justify-center">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>需要登录</CardTitle>
              <CardDescription>请先登录以访问仪表板</CardDescription>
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
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Page Header */}
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">仪表板</h1>
            <p className="text-muted-foreground">
              欢迎回来，{user.email}
            </p>
          </div>

          {/* Quick Actions */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="cursor-pointer hover:bg-accent transition-colors">
              <Link href="/generate">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">生成音频</CardTitle>
                  <Mic className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">新建</div>
                  <p className="text-xs text-muted-foreground">创建新的音频文件</p>
                </CardContent>
              </Link>
            </Card>

            <Card className="cursor-pointer hover:bg-accent transition-colors">
              <Link href="/library">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">音频库</CardTitle>
                  <FileAudio className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {audioCountData !== undefined ? audioCountData : <Skeleton className="h-8 w-12" />}
                  </div>
                  <p className="text-xs text-muted-foreground">已生成的文件</p>
                </CardContent>
              </Link>
            </Card>

            <Card className="cursor-pointer hover:bg-accent transition-colors">
              <Link href="/groups">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">分组</CardTitle>
                  <FolderOpen className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {groupsData !== undefined ? groupsData.length : <Skeleton className="h-8 w-12" />}
                  </div>
                  <p className="text-xs text-muted-foreground">分组数量</p>
                </CardContent>
              </Link>
            </Card>

            <Card className="cursor-pointer hover:bg-accent transition-colors">
              <Link href="/templates">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">模板</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {templatesData !== undefined ? templatesData.length : <Skeleton className="h-8 w-12" />}
                  </div>
                  <p className="text-xs text-muted-foreground">保存的模板</p>
                </CardContent>
              </Link>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Recent Audio */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>最近生成的音频</CardTitle>
                  <Link href="/library">
                    <Button variant="ghost" size="sm">
                      查看全部
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentAudioData ? (
                    recentAudioData.length > 0 ? (
                      recentAudioData.map((audio: any) => (
                        <div key={audio.id} className="flex items-start justify-between space-x-4">
                          <div className="flex-1 space-y-1">
                            <p className="text-sm font-medium">{audio.title}</p>
                            <p className="text-xs text-muted-foreground line-clamp-1">{audio.source_text}</p>
                            <div className="flex items-center gap-2 mt-2">
                              <Badge variant="secondary" className="text-xs">
                                {audio.language_code}
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                {audio.voice_name || audio.voice_id}
                              </Badge>
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {new Date(audio.created_at).toLocaleString("zh-CN")}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        还没有生成的音频
                      </p>
                    )
                  ) : (
                    <div className="space-y-3">
                      {[1, 2].map((i) => (
                        <div key={i} className="space-y-2">
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-3 w-full" />
                          <Skeleton className="h-3 w-1/2" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Recent Groups */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>最近的分组</CardTitle>
                  <Link href="/groups">
                    <Button variant="ghost" size="sm">
                      查看全部
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {groupsData ? (
                    groupsData.length > 0 ? (
                      groupsData.slice(0, 5).map((group: any) => (
                        <div key={group.id} className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <FolderOpen className="h-5 w-5 text-muted-foreground" />
                            <div>
                              <p className="text-sm font-medium">{group.name}</p>
                              <p className="text-xs text-muted-foreground">
                                创建于 {new Date(group.created_at).toLocaleDateString("zh-CN")}
                              </p>
                            </div>
                          </div>
                          <Link href="/library">
                            <Button variant="ghost" size="sm">
                              查看
                            </Button>
                          </Link>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        还没有创建分组
                      </p>
                    )
                  ) : (
                    <div className="space-y-3">
                      {[1, 2].map((i) => (
                        <div key={i} className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <Skeleton className="h-5 w-5" />
                            <div className="space-y-1">
                              <Skeleton className="h-4 w-24" />
                              <Skeleton className="h-3 w-32" />
                            </div>
                          </div>
                          <Skeleton className="h-8 w-12" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Templates */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>最近使用的模板</CardTitle>
                <Link href="/templates">
                  <Button variant="ghost" size="sm">
                    查看全部
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {templatesData ? (
                  templatesData.length > 0 ? (
                    templatesData.map((template: any) => (
                      <div
                        key={template.id}
                        className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent transition-colors"
                      >
                        <div className="flex items-center space-x-3">
                          <FileText className="h-5 w-5 text-muted-foreground" />
                          <div>
                            <p className="text-sm font-medium">{template.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {template.language_code} · {template.voice_id}
                            </p>
                          </div>
                        </div>
                        <Link href={`/generate?template=${template.id}`}>
                          <Button variant="outline" size="sm">
                            使用
                          </Button>
                        </Link>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground col-span-2 text-center py-4">
                      还没有保存的模板
                    </p>
                  )
                ) : (
                  <div className="col-span-2 grid gap-4 md:grid-cols-2">
                    {[1, 2].map((i) => (
                      <div key={i} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <Skeleton className="h-5 w-5" />
                            <div className="space-y-1">
                              <Skeleton className="h-4 w-24" />
                              <Skeleton className="h-3 w-32" />
                            </div>
                          </div>
                          <Skeleton className="h-8 w-12" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Usage Statistics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                使用统计
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">本月生成</p>
                  <p className="text-2xl font-bold">24</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">总音频文件</p>
                  <p className="text-2xl font-bold">12</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">配额使用</p>
                  <p className="text-2xl font-bold">2.4%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
