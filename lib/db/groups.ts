import { getDb } from "./client"
import type { UserGroup, UserGroupInsert } from "@/lib/types/database"

function mapRow(row: Record<string, unknown>): UserGroup {
  return {
    id: String(row.id),
    user_id: String(row.user_id),
    name: String(row.name),
    description: row.description != null ? String(row.description) : null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  }
}

export async function listGroups(userId: string): Promise<UserGroup[]> {
  const db = await getDb()
  const rows = await db
    .prepare("SELECT * FROM user_groups WHERE user_id = ? ORDER BY created_at DESC")
    .bind(userId)
    .all<Record<string, unknown>>()
  return (rows.results ?? []).map(mapRow)
}

export async function findGroupByName(userId: string, name: string): Promise<UserGroup | null> {
  const db = await getDb()
  const row = await db
    .prepare("SELECT * FROM user_groups WHERE user_id = ? AND name = ?")
    .bind(userId, name)
    .first<Record<string, unknown>>()
  return row ? mapRow(row) : null
}

export async function createGroup(data: UserGroupInsert): Promise<UserGroup> {
  const db = await getDb()
  const id = data.id ?? crypto.randomUUID()
  await db
    .prepare("INSERT INTO user_groups (id, user_id, name, description) VALUES (?, ?, ?, ?)")
    .bind(id, data.user_id, data.name, data.description ?? null)
    .run()
  const group = await getGroupById(id, data.user_id)
  if (!group) throw new Error("Failed to create group")
  return group
}

export async function getGroupById(id: string, userId: string): Promise<UserGroup | null> {
  const db = await getDb()
  const row = await db
    .prepare("SELECT * FROM user_groups WHERE id = ? AND user_id = ?")
    .bind(id, userId)
    .first<Record<string, unknown>>()
  return row ? mapRow(row) : null
}

export async function updateGroup(
  id: string,
  userId: string,
  updates: { name?: string; description?: string | null }
): Promise<UserGroup | null> {
  const existing = await getGroupById(id, userId)
  if (!existing) return null

  const db = await getDb()
  const sets: string[] = ["updated_at = datetime('now')"]
  const values: unknown[] = []
  if (updates.name !== undefined) {
    sets.push("name = ?")
    values.push(updates.name)
  }
  if (updates.description !== undefined) {
    sets.push("description = ?")
    values.push(updates.description)
  }
  values.push(id, userId)
  await db
    .prepare(`UPDATE user_groups SET ${sets.join(", ")} WHERE id = ? AND user_id = ?`)
    .bind(...values)
    .run()
  return getGroupById(id, userId)
}

export async function deleteGroup(id: string, userId: string): Promise<boolean> {
  const db = await getDb()
  const result = await db
    .prepare("DELETE FROM user_groups WHERE id = ? AND user_id = ?")
    .bind(id, userId)
    .run()
  return (result.meta.changes ?? 0) > 0
}

export async function countAudioInGroup(groupId: string, userId: string): Promise<number> {
  const db = await getDb()
  const row = await db
    .prepare("SELECT COUNT(*) as count FROM audio_files WHERE group_id = ? AND user_id = ?")
    .bind(groupId, userId)
    .first<{ count: number }>()
  return row?.count ?? 0
}
