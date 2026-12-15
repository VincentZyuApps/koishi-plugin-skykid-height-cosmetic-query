import type { Context } from 'koishi'
import type { Config } from '../config'
import { logInfo } from '../utils/logger'
import { retryAsync } from '../utils/retry'
import type { HeightResult } from '../types'
import { numberText } from './gen_text'

export interface RenderHeightApiOptions {
  baseUrl: string
  path: string
  timeout: number
  width: number
  height: number
  showOutfitName: boolean
  extraQueryParams?: string
}

const outfitParams: [string, string][] = [
  ['body', 'body_name'],
  ['hair', 'hair_name'],
  ['mask', 'mask_name'],
  ['wing', 'wing_name'],
  ['neck', 'neck_name'],
  ['feet', 'feet_name'],
  ['hat', 'hat_name'],
  ['face', 'face_name'],
  ['prop', 'prop_name'],
  ['horn', 'horn_name'],
]

/**
 * 🌐 调用外部 Pillow 后端，把查询结果渲染成图片。
 */
export async function renderHeightApi(
  ctx: Context,
  config: Config,
  result: HeightResult,
  options: RenderHeightApiOptions,
): Promise<Buffer> {
  const url = buildHeightApiRenderUrl(result, options)

  const timeout = Math.max(1000, clampInteger(options.timeout, 60, 1, 300) * 1000)
  logInfo(ctx, config, `🌐 请求外部身高出图 API：${url.origin}${url.pathname}`, `🔗 API 出图 URL: ${url.toString()}`)
  const image = await ctx.http.get<ArrayBuffer>(url.toString(), {
    responseType: 'arraybuffer',
    timeout,
    headers: {
      Accept: 'image/jpeg,image/*;q=0.9,*/*;q=0.8',
    },
  })
  const buffer = Buffer.from(image)
  if (!buffer.length) throw new Error('外部出图 API 返回空图片')
  return buffer
}

/**
 * 🧩 从插件配置构建 FastAPI 出图参数。
 */
export function buildHeightApiRenderOptions(config: Config): RenderHeightApiOptions {
  return {
    baseUrl: config.imageApiBaseUrl,
    path: config.imageApiPath,
    timeout: config.imageApiTimeout,
    width: config.imageApiWidth,
    height: config.imageApiHeight,
    showOutfitName: config.imageApiShowOutfitName,
    extraQueryParams: config.imageApiExtraQueryParams,
  }
}

/**
 * 🖼️ 获取 FastAPI 附加封面；失败最多重试 2 次，最终失败返回 null 以便回退原始样式。
 */
export async function renderFastapiCover(
  ctx: Context,
  config: Config,
  result: HeightResult,
): Promise<Buffer | null> {
  try {
    return await retryAsync(() => renderHeightApi(ctx, config, result, buildHeightApiRenderOptions(config)), 2)
  } catch (error) {
    logInfo(
      ctx,
      config,
      `🖼️ FastAPI 封面获取失败（已重试 2 次），回退为不带封面的原始样式：${error instanceof Error ? error.message : String(error)}`,
    )
    return null
  }
}

/**
 * 🔗 只拼接外部 Pillow 后端出图 URL，不发起 HTTP 请求。
 */
export function buildHeightApiRenderUrl(result: HeightResult, options: RenderHeightApiOptions): URL {
  const url = buildImageApiUrl(options.baseUrl, options.path)
  const params = url.searchParams
  const data = result.data

  params.set('bg_x', String(clampInteger(options.width, 1920, 1, 3840)))
  params.set('bg_y', String(clampInteger(options.height, 1080, 1, 2160)))
  params.set('currentHeight_txt', numberText(data.current_height))
  params.set('scale_txt', numberText(data.body_size))
  params.set('height_txt', numberText(data.height_value))
  params.set('minHeight_txt', numberText(data.min_height))
  params.set('maxHeight_txt', numberText(data.max_height))

  if (data.outfit && typeof data.outfit === 'object') {
    for (const [sourceKey, paramKey] of outfitParams) {
      const value = data.outfit[sourceKey]
      if (!hasText(value)) continue
      params.set(paramKey, stripEmoji(String(value)))
      if (options.showOutfitName) params.set(`${sourceKey}-txt_name`, 'true')
    }
  }

  applyExtraQueryParams(params, options.extraQueryParams)
  return url
}

/**
 * 🔗 拼出外部出图 API 的完整 URL。
 */
function buildImageApiUrl(baseUrl: string, path: string): URL {
  const normalizedBaseUrl = String(baseUrl || 'http://127.0.0.1:60704').replace(/\/+$/, '')
  const normalizedPath = String(path || '/img/render').trim()
  if (/^https?:\/\//i.test(normalizedPath)) return new URL(normalizedPath)
  return new URL(normalizedPath.startsWith('/') ? normalizedPath : `/${normalizedPath}`, `${normalizedBaseUrl}/`)
}

/**
 * 🧩 把用户额外 query 参数覆盖写入 URLSearchParams。
 */
function applyExtraQueryParams(params: URLSearchParams, extraQueryParams?: string): void {
  const extra = String(extraQueryParams || '').trim().replace(/^\?/, '')
  if (!extra) return
  for (const [key, value] of new URLSearchParams(extra)) {
    if (key) params.set(key, value)
  }
}

/**
 * 🔢 把配置值转换成整数并限制范围。
 */
function clampInteger(value: unknown, fallback: number, min: number, max: number): number {
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.max(min, Math.min(max, Math.trunc(number)))
}

/**
 * ✅ 判断字段是否有可传给出图 API 的文本。
 */
function hasText(value: unknown): boolean {
  return value !== null && value !== undefined && String(value).trim() !== ''
}

/**
 * 🧹 去掉文字中的 emoji，避免部分图片后端字体不支持。
 */
function stripEmoji(value: string): string {
  return value
    .replace(/\p{Extended_Pictographic}/gu, '')
    .replace(/[\uFE0E\uFE0F\u200D]/g, '')
    .trim()
}
