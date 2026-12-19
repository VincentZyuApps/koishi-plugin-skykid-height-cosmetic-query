import { createHash } from 'node:crypto'
import { Jimp } from 'jimp'
import type { Context } from 'koishi'
import { QQ_MARKDOWN_COSMETIC_ICON_SIZE, type Config } from '../../config'
import { normalizeOutfitId, outfitSlots, type OutfitIds, type OutfitSlot } from '../../outfit'
import { requestApi } from './client'
import { loadProjectLogo } from './logo'
import { buildImageApiUrl } from './urls'

export function iconRequest(config: Config, item: string, rawId: unknown, size: string) {
  const id = normalizeOutfitId(rawId)
  if (!id || !outfitSlots.some(slot => slot === item)
    || !Object.values(QQ_MARKDOWN_COSMETIC_ICON_SIZE).some(value => value === size)) return null
  const base = config.imageApiBaseUrl.trim().replace(/\/+$/, '')
  const version = createHash('sha256').update('beta9:' + base).digest('hex').slice(0, 12)
  const suffix = `/${item}/${id}?size=${size}&v=${version}`
  try {
    const url = buildImageApiUrl(base, '/img/cosmetic' + suffix).href
    return { url, suffix, filename: `${version}_${item}_${id}_${size}.png` }
  } catch {
    return null
  }
}

export type IconRequest = NonNullable<ReturnType<typeof iconRequest>>

export async function fetchIcon(ctx: Context, config: Config, request: IconRequest) {
  const response = await requestApi(config, options => ctx.http<ArrayBuffer>(request.url, {
    ...options, method: 'GET', responseType: 'arraybuffer',
  }), 2)
  const buffer = Buffer.from(response.data)
  if (buffer.length < 8 || buffer.toString('hex', 0, 8) !== '89504e470d0a1a0a') throw new Error('单品图标不是有效的 PNG')
  const status = response.headers.get('x-outfit-status')
  return { buffer, status, cacheable: status === 'ok' || status === 'empty' }
}

export type RenderIcons = Partial<Record<OutfitSlot, Buffer>>
const localIcons = new WeakMap<Config, Map<string, { expires: number, task: Promise<Buffer | undefined> }>>()

// 本地出图不依赖 QQ 服务。每个插件实例合并并发，只缓存有效缩略图，缺图保留原文字。
async function localIcon(ctx: Context, config: Config, request: IconRequest) {
  let cache = localIcons.get(config)
  if (!cache) localIcons.set(config, cache = new Map())
  const cached = cache.get(request.url)
  if (cached && cached.expires > Date.now()) return cached.task
  const task = fetchIcon(ctx, config, request).then(async ({ buffer, status }) => {
    if (status && status !== 'ok' && status !== 'empty') return
    if (buffer.length < 33 || buffer.length > 256 * 1024 || buffer.readUInt32BE(16) !== 48 || buffer.readUInt32BE(20) !== 48) return
    await Jimp.read(buffer)
    return buffer
  }).catch(error => {
    if (config.verboseConsoleLog) ctx.logger?.info('本地装扮图标获取失败，保留文字。%s', error.message)
    return undefined
  })
  cache.set(request.url, { expires: Date.now() + 300_000, task })
  if (cache.size > 128) cache.delete(cache.keys().next().value)
  const icon = await task
  if (!icon && cache.get(request.url)?.task === task) cache.delete(request.url)
  return icon
}

export async function loadRenderMaterials(ctx: Context, config: Config, ids: OutfitIds = {}) {
  const icons: RenderIcons = {}
  const [logo] = await Promise.all([
    loadProjectLogo(ctx, config),
    ...outfitSlots.map(async slot => {
      const request = iconRequest(config, slot, ids[slot], 'medium')
      if (!request) return
      const icon = await localIcon(ctx, config, request)
      if (icon) icons[slot] = icon
    }),
  ])
  return { logo: logo?.buffer, icons }
}
