/**
 * 我是 idea6 根路径和 DSH pin 常量。bootstrap/start 要对齐施工稿时读我。
 * 改产品路由或 Domain 表时别读我。
 */
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const QUEQIAO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const DSH_PIN = '99f6f02fecdb7dff40c3fbc9470f5907c29f74ca'
export const DSH_VENDOR = resolve(QUEQIAO_ROOT, 'vendor/deepseek-harness')
export const DSH_HOME = resolve(QUEQIAO_ROOT, '.runtime/dsh-home')
export const REQUIRED_NODE = '22.20.'
