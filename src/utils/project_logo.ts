import type { Context } from 'koishi'
import { Jimp } from 'jimp'
import type { Config } from '../config'

export interface ProjectLogo {
  url: string
  buffer: Buffer
}

const pngSignature = Buffer.from('89504e470d0a1a0a', 'hex')
const cache = new WeakMap<Config, {
  url: string
  expires: number
  task: Promise<ProjectLogo | undefined>
}>()

/** 只取同一后端提供的固定缩略图，避免把错误页或损坏的图片交给本地渲染器。 */
async function fetchLogo(ctx: Context, url: string): Promise<ProjectLogo> {
  const data = await ctx.http.get<ArrayBuffer>(url, { responseType: 'arraybuffer', timeout: 1500 })
  const buffer = Buffer.from(data)
  if (buffer.length < 33 || buffer.length > 256 * 1024 || !buffer.subarray(0, 8).equals(pngSignature)
    || buffer.toString('ascii', 12, 16) !== 'IHDR'
    || buffer.readUInt32BE(16) !== 192 || buffer.readUInt32BE(20) !== 192) {
    throw new Error('项目 Logo 格式错误')
  }
  await Jimp.read(buffer)
  return { url, buffer }
}

/** 每个插件实例合并并发，成功保留一分钟。过期或失败时不使用旧图。 */
export function loadProjectLogo(ctx: Context, config: Config): Promise<ProjectLogo | undefined> {
  const base = String(config.imageApiBaseUrl || '').trim().replace(/\/+$/, '')
  if (!/^https?:\/\//i.test(base)) return Promise.resolve(undefined)
  const url = base + '/img/logo.png'
  const previous = cache.get(config)
  if (previous?.url === url && previous.expires > Date.now()) return previous.task

  const task = fetchLogo(ctx, url).catch(() => {
    if (cache.get(config)?.task === task) cache.delete(config)
    if (config.verboseConsoleLog) ctx.logger?.info('未能获取项目 Logo，沿用原有标题。')
    return undefined
  })
  cache.set(config, { url, expires: Date.now() + 60_000, task })
  return task
}

export function logoDataUri(buffer: Buffer): string {
  return 'data:image/png;base64,' + buffer.toString('base64')
}
