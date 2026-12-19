import type { Context } from 'koishi'
import type { Config } from '../config'
import type { HeightResult } from '../types'
import { buildHeightApiRenderOptions, buildHeightApiRenderUrl, renderFastapiCover } from '../services/api/render'
import { logInfo } from '../utils/logger'
import { fitImageDimensionsByWidth, getImageDimensions, type MarkdownCoverImage } from './image'
import { resolveQQMarkdownImageUrl } from './storage'

/** 主图与封面共用托管策略。直连只拼 URL，普通消息回退时才需要取图。 */
export async function resolveMarkdownApiImage(
  ctx: Context,
  config: Config,
  result: HeightResult,
  download: () => Promise<Buffer | null>,
  options = buildHeightApiRenderOptions(config),
): Promise<MarkdownCoverImage | null> {
  const mode = config.qqMarkdownApiImageStorageMode
  const fit = { maxWidth: 900, fallback: { width: 900, height: 506 } }
  if (mode === 'origin') {
    const url = buildHeightApiRenderUrl(result, options)
    const width = Number(url.searchParams.get('bg_x'))
    const height = Number(url.searchParams.get('bg_y'))
    return { url: url.href, ...fitImageDimensionsByWidth({ width, height }, fit) }
  }
  const buffer = await download()
  if (!buffer) return null
  const url = await resolveQQMarkdownImageUrl(ctx, config, mode, buffer, 'jpeg')
  return { url, ...fitImageDimensionsByWidth(getImageDimensions(buffer), fit) }
}

export async function resolveMarkdownCover(
  ctx: Context,
  config: Config,
  result: HeightResult,
  download = () => renderFastapiCover(ctx, config, result),
): Promise<MarkdownCoverImage | null> {
  try {
    return await resolveMarkdownApiImage(ctx, config, result, download)
  } catch (error) {
    logInfo(ctx, config, `🖼️ FastAPI 封面托管失败，已省略封面：${error instanceof Error ? error.message : String(error)}`)
    return null
  }
}

/**
 * 🧾 生成 QQ Markdown 封面图片行。
 */
export function formatMarkdownCover(cover?: MarkdownCoverImage | null): string {
  if (!cover) return ''
  return `![${cover.alt || '封面'} #${cover.width}px #${cover.height}px](${cover.url})`
}
