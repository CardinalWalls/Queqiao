/**
 * 我负责打开 `.runtime/queqiao/queqiao.sqlite3`，打开 WAL 和外键。
 * 要换路径或 PRAGMA 时读我。要写业务表结构时去 `db/migrations/`。
 */
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import Database from 'better-sqlite3'

export function openDatabase(dbPath: string): Database.Database {
  mkdirSync(dirname(dbPath), { recursive: true })
  const db = new Database(dbPath)
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')
  return db
}
