import { getDb } from "./client"
import { hashPassword } from "@/lib/auth/password"
import type { UserProfile } from "@/lib/types/database"

export interface DbUser {
  id: string
  email: string
  password_hash: string
  created_at: string
  updated_at: string
}

export async function findUserByEmail(email: string): Promise<DbUser | null> {
  const db = await getDb()
  return db
    .prepare("SELECT * FROM users WHERE email = ? COLLATE NOCASE")
    .bind(email.trim().toLowerCase())
    .first<DbUser>()
}

export async function findUserById(id: string): Promise<DbUser | null> {
  const db = await getDb()
  return db.prepare("SELECT * FROM users WHERE id = ?").bind(id).first<DbUser>()
}

export async function createUser(email: string, password: string): Promise<DbUser> {
  const db = await getDb()
  const id = crypto.randomUUID()
  const normalizedEmail = email.trim().toLowerCase()
  const passwordHash = hashPassword(password)
  const profileId = crypto.randomUUID()

  await db.batch([
    db
      .prepare(
        "INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)"
      )
      .bind(id, normalizedEmail, passwordHash),
    db
      .prepare(
        "INSERT INTO user_profiles (id, user_id, quota_limit, quota_used) VALUES (?, ?, 100000, 0)"
      )
      .bind(profileId, id),
  ])

  const user = await findUserById(id)
  if (!user) throw new Error("Failed to create user")
  return user
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const db = await getDb()
  const row = await db
    .prepare("SELECT * FROM user_profiles WHERE user_id = ?")
    .bind(userId)
    .first<{
      id: string
      user_id: string
      quota_limit: number
      quota_used: number
      preferences: string
      onboarding_completed: number
      created_at: string
      updated_at: string
    }>()

  if (!row) return null

  return {
    id: row.id,
    user_id: row.user_id,
    quota_limit: row.quota_limit,
    quota_used: row.quota_used,
    preferences: JSON.parse(row.preferences || "{}"),
    onboarding_completed: Boolean(row.onboarding_completed),
    created_at: row.created_at,
    updated_at: row.updated_at,
  }
}

export async function incrementQuotaUsed(userId: string, amount: number): Promise<void> {
  const db = await getDb()
  await db
    .prepare(
      "UPDATE user_profiles SET quota_used = quota_used + ?, updated_at = datetime('now') WHERE user_id = ?"
    )
    .bind(amount, userId)
    .run()
}

export async function updateUserProfile(
  userId: string,
  updates: { onboarding_completed?: boolean; preferences?: Record<string, unknown> }
): Promise<UserProfile | null> {
  const db = await getDb()
  const sets: string[] = ["updated_at = datetime('now')"]
  const values: unknown[] = []

  if (updates.onboarding_completed !== undefined) {
    sets.push("onboarding_completed = ?")
    values.push(updates.onboarding_completed ? 1 : 0)
  }
  if (updates.preferences !== undefined) {
    sets.push("preferences = ?")
    values.push(JSON.stringify(updates.preferences))
  }

  values.push(userId)
  await db
    .prepare(`UPDATE user_profiles SET ${sets.join(", ")} WHERE user_id = ?`)
    .bind(...values)
    .run()

  return getUserProfile(userId)
}

export async function updateUserPassword(userId: string, password: string): Promise<void> {
  const db = await getDb()
  const passwordHash = hashPassword(password)
  await db
    .prepare("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?")
    .bind(passwordHash, userId)
    .run()
}

export async function createPasswordResetToken(userId: string, token: string, expiresAt: Date): Promise<void> {
  const db = await getDb()
  const { hashToken } = await import("@/lib/auth/password")
  await db
    .prepare(
      "INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, ?)"
    )
    .bind(crypto.randomUUID(), userId, hashToken(token), expiresAt.toISOString())
    .run()
}

export async function consumePasswordResetToken(token: string): Promise<string | null> {
  const db = await getDb()
  const { hashToken } = await import("@/lib/auth/password")
  const tokenHash = hashToken(token)
  const row = await db
    .prepare(
      `SELECT id, user_id, expires_at, used_at FROM password_reset_tokens
       WHERE token_hash = ? ORDER BY created_at DESC LIMIT 1`
    )
    .bind(tokenHash)
    .first<{ id: string; user_id: string; expires_at: string; used_at: string | null }>()

  if (!row || row.used_at) return null
  if (new Date(row.expires_at) < new Date()) return null

  await db
    .prepare("UPDATE password_reset_tokens SET used_at = datetime('now') WHERE id = ?")
    .bind(row.id)
    .run()

  return row.user_id
}
