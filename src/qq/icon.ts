import { Context } from 'koishi'
import type { Config, QQMarkdownCosmeticIconSizeType } from '../config'
import { QQ_MARKDOWN_IMAGE_STORAGE_MODE } from '../config'
import { uploadQQMarkdownImageViaAssets } from './assets'
import {
  ensureCosmeticIconCache,
  fetchCosmeticIconBuffer,
  ICON_CACHE_ROUTE,
  resolveQQMarkdownImagePublicBaseUrl,
} from './server'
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
  const safeItem = String(item || '').trim()
  const safeId = String(outfitId || 'none').trim()
  const safeSize = size || 'minimal'

  if (config.qqMarkdownImageStorageMode === QQ_MARKDOWN_IMAGE_STORAGE_MODE.ASSETS) {
    try {
      const buffer = await fetchCosmeticIconBuffer(ctx, config, safeItem, safeId, safeSize)
      return await uploadQQMarkdownImageViaAssets(ctx, config, buffer, 'png')
    } catch (error) {
      logInfo(
        ctx,
        config,
        `🎨 装扮图标获取失败（已重试 2 次），已省略图标并回退原始样式：${error instanceof Error ? error.message : String(error)}`,
      )
      return ''
    }
  }

  // Server 模式：先确保缓存可用，失败则省略图标，避免 QQ Markdown 出现裂图
  const publicBase = resolveQQMarkdownImagePublicBaseUrl(ctx, config)
  if (!publicBase) return ''
  try {
    await ensureCosmeticIconCache(ctx, config, safeItem, safeId, safeSize)
  } catch (error) {
    logInfo(
      ctx,
      config,
      `🎨 装扮图标获取失败（已重试 2 次），已省略图标并回退原始样式：${error instanceof Error ? error.message : String(error)}`,
    )
    return ''
  }
  const timestampQuery = config.qqMdCosmeticIconTimestampBuster ? `&t=${Math.floor(Date.now() / 1000)}` : ''
  return `${publicBase}${ICON_CACHE_ROUTE}/${encodeURIComponent(safeItem)}/${encodeURIComponent(safeId)}?size=${encodeURIComponent(safeSize)}${timestampQuery}`
}

/**
 * 🖼️ 组装单个装扮的 QQ Markdown 图标前缀。
 */
export function formatCosmeticIconMarkdown(label: string, iconUrl: string, sizeName: QQMarkdownCosmeticIconSizeType = 'minimal'): string {
  if (!iconUrl) return ''
  const px = COSMETIC_ICON_PIXEL_MAP[sizeName] || 10
  return `![${label} #${px}px #${px}px](${iconUrl}) `
}
