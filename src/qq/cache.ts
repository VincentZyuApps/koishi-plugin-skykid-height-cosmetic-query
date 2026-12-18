import { createHash, randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, stat, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type { Context } from 'koishi'
import { QQ_MARKDOWN_COSMETIC_ICON_SIZE, type Config } from '../config'
import { normalizeOutfitId, outfitSlots } from '../outfit'
import { retryAsync } from '../utils/retry'

export const IMAGE_CACHE_DIR_NAME = 'skykid-height-cosmetic-query'
const pending = new Map<string, Promise<IconImage>>()
interface IconImage { buffer: Buffer, maxAge: number }

export function iconRequest(config: Config, item: string, rawId: unknown, size: string) {
  const id = normalizeOutfitId(rawId)
  if (!id || !outfitSlots.some(slot => slot === item)
    || !Object.values(QQ_MARKDOWN_COSMETIC_ICON_SIZE).some(value => value === size)) return null
  const base = config.imageApiBaseUrl.replace(/\/+$/, '')
  const version = createHash('sha256').update('beta9:' + base).digest('hex').slice(0, 12)
  const suffix = `/${item}/${id}?size=${size}&v=${version}`
  return { url: base + '/img/cosmetic' + suffix, suffix, filename: `${version}_${item}_${id}_${size}.png` }
}

type IconRequest = NonNullable<ReturnType<typeof iconRequest>>

export function fetchIcon(ctx: Context, request: IconRequest) {
  return retryAsync(async () => {
    const response = await ctx.http<ArrayBuffer>(request.url, {
      method: 'GET', responseType: 'arraybuffer', timeout: 10000,
    })
    const buffer = Buffer.from(response.data)
    if (buffer.length < 8 || buffer.readUInt32BE(0) !== 0x89504e47) throw new Error('单品图标不是有效的 PNG')
    // 只缓存服务端确认的正常图和空槽。旧版响应和缺图占位仅透传。
    const status = response.headers.get('x-outfit-status')
    return { buffer, cacheable: status === 'ok' || status === 'empty' }
  }, 2)
}

export async function readIcon(ctx: Context, config: Config, request: IconRequest): Promise<IconImage> {
  if (!config.qqMdCosmeticIconCacheEnabled) {
    return { buffer: (await fetchIcon(ctx, request)).buffer, maxAge: 0 }
  }
  const file = path.join(ctx.baseDir, 'cache', IMAGE_CACHE_DIR_NAME, 'icons', request.filename)
  const existing = pending.get(file)
  if (existing) return existing
  const task = refreshIcon(ctx, request, file, config.qqMdCosmeticIconCacheTtlMinutes * 60)
  pending.set(file, task)
  try {
    return await task
  } finally {
    pending.delete(file)
  }
}

async function refreshIcon(ctx: Context, request: IconRequest, file: string, ttl: number): Promise<IconImage> {
  const info = await stat(file).catch(() => null)
  const remaining = info ? ttl - Math.ceil((Date.now() - info.mtimeMs) / 1000) : 0
  if (info && (!ttl || remaining > 0)) {
    return { buffer: await readFile(file), maxAge: ttl ? Math.min(3600, remaining) : 3600 }
  }
  const fresh = await fetchIcon(ctx, request).catch(async error => {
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
