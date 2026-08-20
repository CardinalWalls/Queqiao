/**
 * 我按文件顺序执行 Domain migration。要加新表版本时读我。已经 migrate 过、只读写行时去 repository。
 */
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type Database from 'better-sqlite3'

const MIGRATIONS_DIR = join(fileURLToPath(new URL('../../../db/migrations', import.meta.url)))

export function migrate(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      applied_at INTEGER NOT NULL
    )
  `)

  const files = readdirSync(MIGRATIONS_DIR)
    .filter((name) => name.endsWith('.sql'))
    .sort()

  for (const name of files) {
    const version = Number(name.slice(0, 3))
    if (!Number.isInteger(version)) {
      throw new Error(`migrate: bad migration name ${name}`)
    }
    const already = db.prepare('SELECT 1 FROM schema_migrations WHERE version = ?').get(version)
    if (already) continue
    const sql = readFileSync(join(MIGRATIONS_DIR, name), 'utf8')
    const apply = db.transaction(() => {
      db.exec(sql)
      db.prepare(
        'INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)',
      ).run(version, name.replace(/\.sql$/, ''), Date.now())
    })
    apply()
  }
}

export function currentMigrationVersion(db: Database.Database): number {
  const row = db.prepare('SELECT MAX(version) AS version FROM schema_migrations').get() as
    | { version: number | null }
    | undefined
  return row?.version ?? 0
}
