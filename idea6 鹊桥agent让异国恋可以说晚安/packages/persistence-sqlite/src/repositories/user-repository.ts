/**
 * 我读写 users 表。施工 fixture 和以后的 onboarding 都走我，不要在 HTTP 层写 raw SQL。
 */
import type Database from 'better-sqlite3'

export type UserRow = {
  id: string
  display_name: string
  created_at: number
  updated_at: number
}

export function insertUser(
  db: Database.Database,
  row: UserRow,
): UserRow {
  db.prepare(
    `INSERT INTO users (id, display_name, created_at, updated_at)
     VALUES (@id, @display_name, @created_at, @updated_at)`,
  ).run(row)
  return row
}

export function getUser(db: Database.Database, id: string): UserRow | undefined {
  return db.prepare('SELECT id, display_name, created_at, updated_at FROM users WHERE id = ?').get(id) as
    | UserRow
    | undefined
}
