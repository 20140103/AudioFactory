import { getDb } from "./client"
import type { AudioFile, AudioFileInsert, AudioFileUpdate } from "@/lib/types/database"
import type { ZipAudioEntry } from "@/lib/audio/create-zip"

/** Columns returned to API — excludes heavy content_base64 */
const AUDIO_FILE_COLUMNS = `
  id, user_id, title, source_text, language_code, voice_id, voice_name,
  style, speed, storage_path, file_size, duration, format, group_id,
  created_at, updated_at
`.replace(/\s+/g, " ")

function mapRow(row: Record<string, unknown>): AudioFile {
  return {
    id: String(row.id),
    user_id: row.user_id != null ? String(row.user_id) : null,
    title: String(row.title),
    source_text: String(row.source_text),
    language_code: String(row.language_code),
    voice_id: String(row.voice_id),
    voice_name: row.voice_name != null ? String(row.voice_name) : null,
    style: row.style != null ? String(row.style) : null,
    speed: Number(row.speed),
    storage_path: String(row.storage_path ?? `d1://${row.id}`),
    file_size: row.file_size != null ? Number(row.file_size) : null,
    duration: row.duration != null ? Number(row.duration) : null,
    format: String(row.format ?? "mp3"),
    group_id: row.group_id != null ? String(row.group_id) : null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  }
}

export async function insertAudioFile(data: AudioFileInsert): Promise<AudioFile> {
  const db = await getDb()
  const id = data.id ?? crypto.randomUUID()
  const storagePath = data.storage_path ?? `d1://${id}`

  await db
    .prepare(
      `INSERT INTO audio_files (
        id, user_id, title, source_text, language_code, voice_id, voice_name,
        style, speed, storage_path, file_size, duration, format, group_id, content_base64
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      id,
      data.user_id ?? null,
      data.title,
      data.source_text,
      data.language_code,
      data.voice_id,
      data.voice_name ?? null,
      data.style ?? null,
      data.speed ?? 1.0,
      storagePath,
      data.file_size ?? null,
      data.duration ?? null,
      data.format ?? "mp3",
      data.group_id ?? null,
      data.content_base64 ?? null
    )
    .run()

  const file = await getAudioFileById(id, data.user_id ?? undefined)
  if (!file) throw new Error("Failed to insert audio file")
  return file
}

export async function getAudioFileById(
  id: string,
  userId?: string
): Promise<AudioFile | null> {
  const db = await getDb()
  let query = `SELECT ${AUDIO_FILE_COLUMNS} FROM audio_files WHERE id = ?`
  const bindings: unknown[] = [id]
  if (userId) {
    query += " AND user_id = ?"
    bindings.push(userId)
  }
  const row = await db.prepare(query).bind(...bindings).first<Record<string, unknown>>()
  return row ? mapRow(row) : null
}

/** Load file metadata if caller may access it (owner or guest row) */
export async function getAudioFileForAccess(
  id: string,
  requestUserId?: string | null
): Promise<AudioFile | null> {
  const db = await getDb()
  const row = await db
    .prepare(`SELECT ${AUDIO_FILE_COLUMNS} FROM audio_files WHERE id = ?`)
    .bind(id)
    .first<Record<string, unknown>>()

  if (!row) return null

  const ownerId = row.user_id != null ? String(row.user_id) : null
  if (ownerId != null && ownerId !== requestUserId) {
    return null
  }

  return mapRow(row)
}

export async function getAudioContentBase64(
  id: string,
  requestUserId?: string | null
): Promise<{ content_base64: string; format: string } | null> {
  const file = await getAudioFileForAccess(id, requestUserId)
  if (!file) return null

  const db = await getDb()
  const row = await db
    .prepare("SELECT content_base64, format FROM audio_files WHERE id = ?")
    .bind(id)
    .first<{ content_base64: string | null; format: string }>()

  if (!row?.content_base64) return null

  return { content_base64: row.content_base64, format: row.format ?? "mp3" }
}

export async function listAudioFiles(options: {
  userId: string
  groupId?: string | null
  languageCode?: string
  voiceId?: string
  dateFrom?: string
  dateTo?: string
  page: number
  limit: number
}): Promise<{ files: AudioFile[]; total: number }> {
  const db = await getDb()
  const conditions = ["user_id = ?"]
  const bindings: unknown[] = [options.userId]

  if (options.groupId) {
    conditions.push("group_id = ?")
    bindings.push(options.groupId)
  } else if (options.groupId === null) {
    conditions.push("group_id IS NULL")
  }
  if (options.languageCode) {
    conditions.push("language_code = ?")
    bindings.push(options.languageCode)
  }
  if (options.voiceId) {
    conditions.push("voice_id = ?")
    bindings.push(options.voiceId)
  }
  if (options.dateFrom) {
    conditions.push("created_at >= ?")
    bindings.push(options.dateFrom)
  }
  if (options.dateTo) {
    conditions.push("created_at <= ?")
    bindings.push(options.dateTo)
  }

  const where = conditions.join(" AND ")
  const countRow = await db
    .prepare(`SELECT COUNT(*) as count FROM audio_files WHERE ${where}`)
    .bind(...bindings)
    .first<{ count: number }>()

  const offset = (options.page - 1) * options.limit
  const rows = await db
    .prepare(
      `SELECT ${AUDIO_FILE_COLUMNS} FROM audio_files WHERE ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`
    )
    .bind(...bindings, options.limit, offset)
    .all<Record<string, unknown>>()

  return {
    files: (rows.results ?? []).map(mapRow),
    total: countRow?.count ?? 0,
  }
}

export async function deleteAudioFile(id: string, userId: string): Promise<boolean> {
  const file = await getAudioFileById(id, userId)
  if (!file) return false
  const db = await getDb()
  const result = await db
    .prepare("DELETE FROM audio_files WHERE id = ? AND user_id = ?")
    .bind(id, userId)
    .run()
  return (result.meta.changes ?? 0) > 0
}

export async function deleteAudioFiles(ids: string[], userId: string): Promise<number> {
  if (ids.length === 0) return 0
  const db = await getDb()
  const placeholders = ids.map(() => "?").join(", ")
  const result = await db
    .prepare(`DELETE FROM audio_files WHERE user_id = ? AND id IN (${placeholders})`)
    .bind(userId, ...ids)
    .run()
  return result.meta.changes ?? 0
}

export async function getAudioFilesContentByIds(
  ids: string[],
  userId: string
): Promise<ZipAudioEntry[]> {
  if (ids.length === 0) return []
  const db = await getDb()
  const placeholders = ids.map(() => "?").join(", ")
  const rows = await db
    .prepare(
      `SELECT id, title, format, content_base64 FROM audio_files WHERE user_id = ? AND id IN (${placeholders})`
    )
    .bind(userId, ...ids)
    .all<{ id: string; title: string; format: string | null; content_base64: string | null }>()

  return (rows.results ?? [])
    .filter((row) => row.content_base64)
    .map((row) => ({
      id: row.id,
      title: row.title,
      format: row.format ?? "mp3",
      content_base64: row.content_base64!,
    }))
}

export async function updateAudioFile(
  id: string,
  userId: string,
  updates: AudioFileUpdate
): Promise<AudioFile | null> {
  const existing = await getAudioFileById(id, userId)
  if (!existing) return null

  const db = await getDb()
  const sets: string[] = ["updated_at = datetime('now')"]
  const values: unknown[] = []

  if (updates.title !== undefined) {
    sets.push("title = ?")
    values.push(updates.title)
  }
  if (updates.group_id !== undefined) {
    sets.push("group_id = ?")
    values.push(updates.group_id)
  }

  values.push(id, userId)
  await db
    .prepare(`UPDATE audio_files SET ${sets.join(", ")} WHERE id = ? AND user_id = ?`)
    .bind(...values)
    .run()

  return getAudioFileById(id, userId)
}
