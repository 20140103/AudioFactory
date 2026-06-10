"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Folder, FolderOpen, Plus, MoreVertical, Edit2, Trash2, ChevronRight, ChevronDown } from "lucide-react"
import type { UserGroup } from "@/lib/types/database"

export interface GroupTreeProps {
  groups: UserGroup[]
  selectedGroupId: string | null
  onSelectGroup: (groupId: string | null) => void
  onCreateGroup?: () => void
  onEditGroup?: (group: UserGroup) => void
  onDeleteGroup?: (groupId: string) => void
  className?: string
}

interface GroupItemProps {
  group: UserGroup
  isSelected: boolean
  onSelect: () => void
  onEdit?: (group: UserGroup) => void
  onDelete?: (groupId: string) => void
}

function GroupItem({ group, isSelected, onSelect, onEdit, onDelete }: GroupItemProps) {
  const [showActions, setShowActions] = React.useState(false)
  const [isExpanded, setIsExpanded] = React.useState(true) // Default expanded for tree structure

  return (
    <div className="select-none">
      <div
        className={cn(
          "group flex items-center gap-2 px-3 py-2 rounded-md cursor-pointer transition-colors",
          "hover:bg-accent",
          isSelected && "bg-yellow-100 dark:bg-yellow-900/30 text-foreground"
        )}
        onClick={onSelect}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            onSelect()
          }
        }}
        aria-current={isSelected ? "true" : undefined}
      >
        {/* Expand/Collapse Icon */}
        <button
          className="h-4 w-4 flex items-center justify-center shrink-0 hover:bg-accent rounded"
          onClick={(e) => {
            e.stopPropagation()
            setIsExpanded(!isExpanded)
          }}
          aria-label={isExpanded ? "折叠" : "展开"}
        >
          {isExpanded ? (
            <ChevronDown className="h-3 w-3 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-3 w-3 text-muted-foreground" />
          )}
        </button>

        {/* Folder Icon */}
        {isSelected ? (
          <FolderOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <Folder className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        )}

        {/* Group Name */}
        <span className="flex-1 truncate text-sm font-medium">{group.name}</span>

        {/* Actions Menu */}
        {(onEdit || onDelete) && (
          <div
            className="relative"
            onClick={(e) => e.stopPropagation()}
            onMouseEnter={() => setShowActions(true)}
            onMouseLeave={() => setShowActions(false)}
          >
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label={`操作 ${group.name}`}
              onClick={(e) => {
                e.stopPropagation()
                setShowActions(true)
              }}
            >
              <MoreVertical className="h-3 w-3" />
            </Button>
            {showActions && (
              <div className="absolute right-0 top-8 z-10 w-32 bg-popover border rounded-md shadow-md py-1">
                {onEdit && (
                  <button
                    className="w-full px-3 py-1.5 text-left text-sm hover:bg-accent flex items-center gap-2"
                    onClick={(e) => {
                      e.stopPropagation()
                      onEdit(group)
                      setShowActions(false)
                    }}
                  >
                    <Edit2 className="h-3 w-3" />
                    编辑
                  </button>
                )}
                {onDelete && (
                  <button
                    className="w-full px-3 py-1.5 text-left text-sm hover:bg-accent text-destructive flex items-center gap-2"
                    onClick={(e) => {
                      e.stopPropagation()
                      if (confirm(`确定要删除分组 "${group.name}" 吗？`)) {
                        onDelete(group.id)
                      }
                      setShowActions(false)
                    }}
                  >
                    <Trash2 className="h-3 w-3" />
                    删除
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Nested Children (for future tree structure support) */}
      {isExpanded && (
        <div className="ml-6 pl-2 border-l border-border/50">
          {/* Placeholder for nested groups - can be extended later */}
        </div>
      )}
    </div>
  )
}

export function GroupTree({
  groups,
  selectedGroupId,
  onSelectGroup,
  onCreateGroup,
  onEditGroup,
  onDeleteGroup,
  className,
}: GroupTreeProps) {
  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <h2 className="text-sm font-semibold">分组</h2>
        {onCreateGroup && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onCreateGroup}
            className="h-7 px-2"
            aria-label="创建新分组"
          >
            <Plus className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Tree Structure */}
      <div className="flex-1 overflow-y-auto px-2 py-2">
        {/* All Files Option - Tree Root */}
        <div className="mb-2">
          <button
            className={cn(
              "w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors",
              "hover:bg-accent",
              selectedGroupId === null && "bg-yellow-100 dark:bg-yellow-900/30 text-foreground"
            )}
            onClick={() => onSelectGroup(null)}
            aria-current={selectedGroupId === null ? "true" : undefined}
          >
            全部文件
          </button>
        </div>

        {/* Groups Tree */}
        {groups.length > 0 ? (
          <div className="space-y-0.5">
            {groups.map((group) => (
              <GroupItem
                key={group.id}
                group={group}
                isSelected={selectedGroupId === group.id}
                onSelect={() => onSelectGroup(group.id)}
                onEdit={onEditGroup}
                onDelete={onDeleteGroup}
              />
            ))}
          </div>
        ) : (
          <div className="px-3 py-8 text-center text-sm text-muted-foreground">
            <p>还没有创建分组</p>
            {onCreateGroup && (
              <Button
                variant="outline"
                size="sm"
                onClick={onCreateGroup}
                className="mt-3"
              >
                <Plus className="h-4 w-4 mr-2" />
                创建第一个分组
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
