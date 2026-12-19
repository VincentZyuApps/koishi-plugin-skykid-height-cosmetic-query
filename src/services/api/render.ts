import type { Context } from 'koishi'
import type { Config } from '../../config'
import { logInfo } from '../../utils/logger'
import { requestApi } from './client'
import { buildImageApiUrl } from './urls'
import type { BackgroundChoice } from './background'
import type { HeightResult } from '../../types'
import { outfitSlots, normalizeOutfitId } from '../../outfit'
import { numberText } from '../../gen/gen_text'

export interface RenderHeightApiOptions {
  baseUrl: string
  path: string
  width: number
  height: number
  showOutfitName: boolean
  extraQueryParams?: string
  background?: BackgroundChoice
}

/**
 * 🌐 调用外部 Pillow 后端，把查询结果渲染成图片。
 */
export async function renderHeightApi(
  ctx: Context,
  config: Config,
  result: HeightResult,
  options: RenderHeightApiOptions = buildHeightApiRenderOptions(config),
  retries = 0,
): Promise<Buffer> {
  const url = buildHeightApiRenderUrl(result, options)

  logInfo(ctx, config, `🌐 请求外部身高出图 API：${url.origin}${url.pathname}`)
  const image = await requestApi(config, request => ctx.http.get<ArrayBuffer>(url.href, {
    ...request, responseType: 'arraybuffer', headers: { Accept: 'image/jpeg' },
  }), retries)
  const buffer = Buffer.from(image)
  if (buffer.length < 4 || buffer.readUInt16BE(0) !== 0xffd8) throw new Error('外部出图 API 未返回 JPEG 图片')
  return buffer
}

/**
 * 🧩 从插件配置构建 FastAPI 出图参数。
 */
export function buildHeightApiRenderOptions(config: Config): RenderHeightApiOptions {
  return {
    baseUrl: config.imageApiBaseUrl,
    path: config.imageApiPath,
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
    return await renderHeightApi(ctx, config, result, buildHeightApiRenderOptions(config), 2)
  } catch (error) {
    logInfo(
      ctx,
      config,
      `🖼️ FastAPI 封面获取失败，回退为不带封面的原始样式：${error instanceof Error ? error.message : String(error)}`,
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

  // 部位和完整数字 ID 共同定位装扮。中文名只用于展示。
  for (const slot of outfitSlots) {
    const id = normalizeOutfitId(data.outfitIds?.[slot])
    if (!id) continue
    params.set(`${slot}_id`, id)
    if (options.showOutfitName) params.set(`${slot}-txt_name`, 'true')
  }

  applyExtraQueryParams(params, options.extraQueryParams)
  if (options.background !== undefined) {
    // 只覆盖本次主图，保留地址和额外参数中的其他样式。
    for (const key of ['bg', 'bg_index', 'bg_id', 'bg_color']) params.delete(key)
    if (options.background !== 'random') params.set('bg_index', String(options.background))
  }
  return url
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
