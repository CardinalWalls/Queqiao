/**
 * 我是 BUILD-PRECONDITION-01 探针：用 pinned better-sqlite3 跑 SELECT sqlite_version()。
 * 要确认本机 driver 能不能用时跑我。已经在跑产品进程时不必单独跑。
 */
import Database from 'better-sqlite3'

const db = new Database(':memory:')
const row = db.prepare('SELECT sqlite_version() AS version').get()
process.stdout.write(`${JSON.stringify(row)}\n`)
db.close()
