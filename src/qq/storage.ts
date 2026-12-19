import type { Context } from 'koishi'
import type { Config, LocalImageStorageMode } from '../config'
import { uploadQQMarkdownImageViaAssets } from './assets'
import { storeQQMarkdownImage } from './server'

export type QQMarkdownImageType = 'png' | 'jpeg' | 'jpg' | 'webp'

/**
 * 🖼️ 把本地图片转换成 QQ Markdown 可访问的公网图片 URL。
 */
export async function resolveQQMarkdownImageUrl(
  ctx: Context,
  config: Config,
  mode: LocalImageStorageMode,
  image: Buffer,
  imageType: QQMarkdownImageType,
) {
  if (mode === 'assets') {
    return uploadQQMarkdownImageViaAssets(ctx, config, image, imageType)
  }
  return storeQQMarkdownImage(ctx, config, image, imageType)
}
