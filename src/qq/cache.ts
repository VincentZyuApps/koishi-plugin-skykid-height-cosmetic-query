import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, stat, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type { Context } from 'koishi'
import type { Config } from '../config'
import { fetchIcon, type IconRequest } from '../services/api/icon'

export const IMAGE_CACHE_DIR_NAME = 'skykid-height-cosmetic-query'
const pending = new Map<string, Promise<IconImage>>()
interface IconImage { buffer: Buffer, maxAge: number }

export async function readIcon(ctx: Context, config: Config, request: IconRequest): Promise<IconImage> {
  if (!config.qqMdCosmeticIconCacheEnabled) {
    return { buffer: (await fetchIcon(ctx, config, request)).buffer, maxAge: 0 }
  }
  const file = path.join(ctx.baseDir, 'cache', IMAGE_CACHE_DIR_NAME, 'icons', request.filename)
  const existing = pending.get(file)
  if (existing) return existing
  const task = refreshIcon(ctx, config, request, file, config.qqMdCosmeticIconCacheTtlMinutes * 60)
  pending.set(file, task)
  try {
    return await task
  } finally {
    pending.delete(file)
  }
}

async function refreshIcon(ctx: Context, config: Config, request: IconRequest, file: string, ttl: number): Promise<IconImage> {
  const info = await stat(file).catch(() => null)
  const remaining = info ? ttl - Math.ceil((Date.now() - info.mtimeMs) / 1000) : 0
  if (info && (!ttl || remaining > 0)) {
    return { buffer: await readFile(file), maxAge: ttl ? Math.min(3600, remaining) : 3600 }
  }
  const fresh = await fetchIcon(ctx, config, request).catch(async error => {
    if (!info) throw error
    return { buffer: await readFile(file), cacheable: false }
  })
  if (!fresh.cacheable) return { buffer: fresh.buffer, maxAge: 0 }
  await mkdir(path.dirname(file), { recursive: true })
  const temp = file + '.' + randomUUID()
  try {
    await writeFile(temp, fresh.buffer)
    await rename(temp, file)
  } finally {
    await unlink(temp).catch(() => {})
  }
  return { buffer: fresh.buffer, maxAge: Math.min(3600, ttl || 3600) }
}
