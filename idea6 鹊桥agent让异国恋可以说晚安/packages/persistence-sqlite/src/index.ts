/**
 * 我是鹊桥 Domain 的 SQLite 入口。要打开库、跑迁移、写第一行 Domain 数据时读我。
 * 要改 HTTP 路由或 DSH Agent 时，去 gateway / adapter，别读我。
 */
export { openDatabase } from './database.ts'
export { migrate } from './migrate.ts'
export { insertUser, getUser } from './repositories/user-repository.ts'
export * from './repositories/domain-repository.ts'
