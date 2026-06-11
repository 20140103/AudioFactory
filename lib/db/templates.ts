import { getDb } from "./client"
import type { Template, TemplateInsert, TemplateUpdate } from "@/lib/types/database"

function mapRow(row: Record<string, unknown>): Template {
  return {
    id: String(row.id),
    user_id: String(row.user_id),
    name: String(row.name),
    description: row.description != null ? String(row.description) : null,
    language_code: String(row.language_code),
    voice_id: String(row.voice_id),
    style: row.style != null ? String(row.style) : null,
    speed: Number(row.speed),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  }
}

export async function listTemplates(userId: string): Promise<Template[]> {
  const db = await getDb()
  const rows = await db
    .prepare("SELECT * FROM templates WHERE user_id = ? ORDER BY created_at DESC")
    .bind(userId)
    .all<Record<string, unknown>>()
  return (rows.results ?? []).map(mapRow)
}

export async function findTemplateByName(userId: string, name: string): Promise<Template | null> {
  const db = await getDb()
  const row = await db
    .prepare("SELECT * FROM templates WHERE user_id = ? AND name = ?")
    .bind(userId, name)
    .first<Record<string, unknown>>()
  return row ? mapRow(row) : null
}

export async function createTemplate(data: TemplateInsert): Promise<Template> {
  const db = await getDb()
  const id = data.id ?? crypto.randomUUID()
  await db
    .prepare(
      `INSERT INTO templates (id, user_id, name, description, language_code, voice_id, style, speed)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      id,
      data.user_id,
      data.name,
      data.description ?? null,
      data.language_code,
      data.voice_id,
      data.style ?? null,
      data.speed ?? 1.0
    )
    .run()
  const template = await getTemplateById(id, data.user_id)
  if (!template) throw new Error("Failed to create template")
  return template
}

export async function getTemplateById(id: string, userId: string): Promise<Template | null> {
  const db = await getDb()
  const row = await db
    .prepare("SELECT * FROM templates WHERE id = ? AND user_id = ?")
    .bind(id, userId)
    .first<Record<string, unknown>>()
  return row ? mapRow(row) : null
}

export async function updateTemplate(
  id: string,
  userId: string,
  updates: TemplateUpdate
): Promise<Template | null> {
  const existing = await getTemplateById(id, userId)
  if (!existing) return null

  const db = await getDb()
  const sets: string[] = ["updated_at = datetime('now')"]
  const values: unknown[] = []

  const fields: (keyof TemplateUpdate)[] = [
    "name",
    "description",
    "language_code",
    "voice_id",
    "style",
    "speed",
  ]
  for (const field of fields) {
    if (updates[field] !== undefined) {
      sets.push(`${field} = ?`)
      values.push(updates[field])
    }
  }

  values.push(id, userId)
  await db
    .prepare(`UPDATE templates SET ${sets.join(", ")} WHERE id = ? AND user_id = ?`)
    .bind(...values)
    .run()
  return getTemplateById(id, userId)
}

export async function deleteTemplate(id: string, userId: string): Promise<boolean> {
  const db = await getDb()
  const result = await db
    .prepare("DELETE FROM templates WHERE id = ? AND user_id = ?")
    .bind(id, userId)
    .run()
  return (result.meta.changes ?? 0) > 0
}
