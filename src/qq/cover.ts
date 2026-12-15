import type { Context } from 'koishi'
import type { Config } from '../config'
import type { HeightResult } from '../types'
import { renderFastapiCover } from '../gen/gen_image_api'
import { logInfo } from '../utils/logger'
import { fitImageDimensionsByWidth, getImageDimensions, type MarkdownCoverImage } from './image'
import { resolveQQMarkdownImageUrl } from './sender'

/**
 * 🖼️ 获取 FastAPI 封面并转成可供 QQ Markdown 访问的图片信息。
 */
export async function resolveMarkdownCover(
  ctx: Context,
  config: Config,
  result: HeightResult,
): Promise<MarkdownCoverImage | null> {
  const buffer = await renderFastapiCover(ctx, config, result)
  if (!buffer) return null
  return toMarkdownCover(ctx, config, buffer)
}

/**
 * 🔗 将封面 Buffer 上传/缓存为公网 URL；失败返回 null 以省略封面。
 */
export async function toMarkdownCover(
  ctx: Context,
  config: Config,
  buffer: Buffer,
): Promise<MarkdownCoverImage | null> {
  try {
    const url = await resolveQQMarkdownImageUrl(ctx, config, buffer, 'jpeg')
    const dimensions = fitImageDimensionsByWidth(
      getImageDimensions(buffer),
      { maxWidth: 900, fallback: { width: Math.min(config.imageApiWidth, 900), height: config.imageApiHeight } },
    )
    return { url, width: dimensions.width, height: dimensions.height, alt: '封面' }
  } catch (error) {
    logInfo(
      ctx,
      config,
      `🖼️ FastAPI 封面转 QQ Markdown URL 失败，已省略封面：${error instanceof Error ? error.message : String(error)}`,
    )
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
