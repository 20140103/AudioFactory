/**
 * Project Switcher Component (Group Switcher)
 * Allows users to quickly switch between groups/projects
 * Based on UX Design Specification - matches the yellow selector in the image
 */

"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ChevronDown, Plus, Search } from "lucide-react"
import { useAuth } from "@/lib/context/auth-context"
import { useQuery } from "@tanstack/react-query"
import { useRouter, usePathname } from "next/navigation"
import { parseApiData, parseApiJson } from "@/lib/api/fetch-client"
import { cn } from "@/lib/utils"

interface GroupWithCount {
  id: string
  name: string
  description: string | null
  fileCount: number
}

export function ProjectSwitcher() {
  const { user } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [open, setOpen] = React.useState(false)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedGroupId, setSelectedGroupId] = React.useState<string | null>(null)

  // Fetch groups
  const { data: groupsData } = useQuery({
    queryKey: ["groups"],
    queryFn: async () => {
      const response = await fetch("/api/groups")
      if (!response.ok) {
        throw new Error("Failed to fetch groups")
      }
      return await parseApiData<Array<{ id: string; name: string; description: string | null }>>(response)
    },
    enabled: !!user,
    staleTime: 60000, // 1 minute
  })

  // Fetch file counts for each group
  const { data: groupsWithCounts } = useQuery({
    queryKey: ["groupsWithCounts", groupsData],
    queryFn: async () => {
      if (!groupsData || groupsData.length === 0) return []

      const groupsWithCounts: GroupWithCount[] = await Promise.all(
        groupsData.map(async (group: any) => {
          try {
            const response = await fetch(`/api/audio/list?groupId=${group.id}&page=1&limit=1`)
            if (!response.ok) {
              return { ...group, fileCount: 0 }
            }
            const result = await parseApiJson<{ pagination: { total: number } }>(response)
            if (result.status === "error") {
              return { ...group, fileCount: 0 }
            }
            return {
              id: group.id,
              name: group.name,
              description: group.description,
              fileCount: result.data.pagination.total || 0,
            }
          } catch (error) {
            return { ...group, fileCount: 0 }
          }
        })
      )

      // Also add "All Files" option
      try {
        const allFilesResponse = await fetch("/api/audio/list?page=1&limit=1")
        if (allFilesResponse.ok) {
          const allFilesResult = await parseApiJson<{ pagination: { total: number } }>(allFilesResponse)
          const allFilesCount =
            allFilesResult.status === "success" ? allFilesResult.data.pagination.total || 0 : 0
          return [
            {
              id: "all",
              name: "所有文件",
              description: null,
              fileCount: allFilesCount,
            },
            ...groupsWithCounts,
          ]
        }
      } catch (error) {
        console.error("Failed to fetch all files count:", error)
      }

      return [
        {
          id: "all",
          name: "所有文件",
          description: null,
          fileCount: 0,
        },
        ...groupsWithCounts,
      ]
    },
    enabled: !!groupsData && groupsData.length > 0,
    staleTime: 30000, // 30 seconds
  })

  // Get current group from URL or default to "all"
  React.useEffect(() => {
    if (pathname === "/library") {
      const urlParams = new URLSearchParams(window.location.search)
      const groupId = urlParams.get("groupId")
      setSelectedGroupId(groupId || "all")
    } else {
      setSelectedGroupId("all")
    }
  }, [pathname])

  if (!user) {
    return null
  }

  const currentGroup = groupsWithCounts?.find((g) => g.id === selectedGroupId) || groupsWithCounts?.[0]
  const filteredGroups = groupsWithCounts?.filter((group) =>
    group.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || []

  const handleGroupSelect = (groupId: string | null) => {
    setSelectedGroupId(groupId)
    setOpen(false)

    // Navigate to library with group filter
    if (pathname === "/library") {
      const url = groupId && groupId !== "all" ? `/library?groupId=${groupId}` : "/library"
      router.push(url)
    } else {
      router.push(groupId && groupId !== "all" ? `/library?groupId=${groupId}` : "/library")
    }
  }

  if (!currentGroup || !groupsWithCounts || groupsWithCounts.length === 0) {
    return null
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-between h-auto py-2 px-3",
            "bg-yellow-100 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:hover:bg-yellow-900/50",
            "border border-yellow-300 dark:border-yellow-700",
            "rounded-lg"
          )}
          aria-label="切换分组"
          aria-expanded={open}
        >
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="truncate font-medium text-sm text-gray-900 dark:text-gray-100">
              {currentGroup.name}
            </span>
            <Badge
              variant="secondary"
              className="text-xs shrink-0 bg-yellow-200 dark:bg-yellow-800 text-gray-700 dark:text-gray-200"
            >
              {currentGroup.fileCount} 文件
            </Badge>
          </div>
          <ChevronDown className="h-4 w-4 shrink-0 ml-2 text-gray-600 dark:text-gray-400" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="start">
        <div className="p-2">
          {/* Search */}
          <div className="relative mb-2">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="搜索分组..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8"
            />
          </div>

          {/* Group List */}
          <div className="space-y-1 max-h-64 overflow-y-auto">
            {filteredGroups.length > 0 ? (
              filteredGroups.map((group) => (
                <button
                  key={group.id}
                  onClick={() => handleGroupSelect(group.id === "all" ? null : group.id)}
                  className={cn(
                    "w-full text-left px-3 py-2 rounded-md text-sm transition-colors",
                    selectedGroupId === group.id || (group.id === "all" && selectedGroupId === null)
                      ? "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-200"
                      : "hover:bg-gray-100 dark:hover:bg-gray-800"
                  )}
                  aria-current={
                    selectedGroupId === group.id || (group.id === "all" && selectedGroupId === null)
                      ? "true"
                      : undefined
                  }
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{group.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {group.fileCount} 文件
                        {group.description && ` · ${group.description}`}
                      </div>
                    </div>
                  </div>
                </button>
              ))
            ) : (
              <div className="px-3 py-2 text-sm text-muted-foreground text-center">
                没有找到分组
              </div>
            )}
          </div>

          {/* Create Group Button */}
          <div className="mt-2 pt-2 border-t">
            <Button
              variant="ghost"
              className="w-full justify-start"
              onClick={() => {
                // Navigate to library and trigger group creation
                router.push("/library")
                setOpen(false)
                // The library page will handle opening the create dialog
              }}
            >
              <Plus className="h-4 w-4 mr-2" />
              创建新分组
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
