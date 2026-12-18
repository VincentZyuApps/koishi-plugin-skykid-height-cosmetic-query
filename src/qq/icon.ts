import { Context } from 'koishi'
import type { Config, QQMarkdownCosmeticIconSizeType } from '../config'
import { QQ_MARKDOWN_IMAGE_STORAGE_MODE } from '../config'
import { uploadQQMarkdownImageViaAssets } from './assets'
import { fetchIcon, iconRequest, readIcon } from './cache'
import { ICON_CACHE_ROUTE, resolveQQMarkdownImagePublicBaseUrl } from './server'
import { logInfo } from '../utils/logger'

export const COSMETIC_ICON_PIXEL_MAP: Record<QQMarkdownCosmeticIconSizeType, number> = {
  minimal: 10,
  small: 36,
  medium: 48,
  large: 96,
  xlarge: 192,
  original: 64,
}

/**
 * 🎨 获取或生成装扮单品的 QQ Markdown 内联图标 URL。
 */
export async function resolveCosmeticIconUrl(
  ctx: Context,
  config: Config,
  item: string,
  outfitId: string | undefined,
  size: QQMarkdownCosmeticIconSizeType = 'minimal',
): Promise<string> {
  const request = iconRequest(config, item, outfitId, size)
  if (!request) return ''
  const timestamp = config.qqMdCosmeticIconTimestampBuster ? `&t=${Math.floor(Date.now() / 1000)}` : ''
  if (!config.qqMarkdownEmbedApiImageProxy) return request.url + timestamp
  try {
    if (config.qqMarkdownImageStorageMode === QQ_MARKDOWN_IMAGE_STORAGE_MODE.ASSETS) {
      const { buffer } = await fetchIcon(ctx, request)
      return await uploadQQMarkdownImageViaAssets(ctx, config, buffer, 'png')
    }
    const base = resolveQQMarkdownImagePublicBaseUrl(ctx, config)
    if (!base || !(ctx as any).server) return ''
    // 关闭缓存时仅在腾讯下载时拉取一次。
    if (config.qqMdCosmeticIconCacheEnabled) await readIcon(ctx, config, request)
    return base + ICON_CACHE_ROUTE + request.suffix + timestamp
  } catch (error) {
    logInfo(ctx, config, `单品图标获取失败，保留文字：${error instanceof Error ? error.message : String(error)}`)
    return ''
  }
}

/**
 * 🖼️ 组装单个装扮的 QQ Markdown 图标前缀。
 */
export function formatCosmeticIconMarkdown(label: string, iconUrl: string, sizeName: QQMarkdownCosmeticIconSizeType = 'minimal'): string {
  if (!iconUrl) return ''
  const px = COSMETIC_ICON_PIXEL_MAP[sizeName] || 10
  return `![${label} #${px}px #${px}px](${iconUrl}) `
}
