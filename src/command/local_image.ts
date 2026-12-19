import { h, type Context, type Session } from 'koishi'
import type { Config } from '../config'
import type { HeightResult } from '../types'
import { resolveMarkdownCover } from '../qq/cover'
import { fitImageDimensionsByWidth, formatHeightImageMarkdown, getImageDimensions } from '../qq/image'
import { buildHeightKeyboard } from '../qq/keyboard'
import { notifyQQButtonSkip } from '../qq/notify'
import { isQQOfficialSession, sendQQMarkdownWithGuard } from '../qq/sender'
import { resolveQQMarkdownImageUrl, type QQMarkdownImageType } from '../qq/storage'
import { loadRenderMaterials } from '../services/api/icon'
import { renderFastapiCover } from '../services/api/render'

interface LocalImageOptions {
  kind: 'pptr' | 'takumi'
  imageType: QQMarkdownImageType
  width: number
  embed: boolean
  showCover: boolean
  appendButton: boolean
  info?: string
  render: (materials: Awaited<ReturnType<typeof loadRenderMaterials>>) => Promise<Buffer>
}

export async function localImageReply(ctx: Context, config: Config, session: Session, result: HeightResult, options: LocalImageOptions) {
  const qq = isQQOfficialSession(session, config)
  const markdown = qq && options.embed
  let pending: Promise<Buffer | null> | undefined
  const download = () => pending ??= renderFastapiCover(ctx, config, result)
  // 封面与本地素材并行。直连时只有 Markdown 发送失败、需要改发普通图片才下载封面。
  if (options.showCover && (!markdown || config.qqMarkdownApiImageStorageMode !== 'origin')) void download()
  const materials = await loadRenderMaterials(ctx, config, result.data.outfitIds)
  const image = await options.render(materials)
  const footers = [options.info, config.outfitFeedbackNotice].filter(Boolean)
  if (markdown) {
    try {
      const url = await resolveQQMarkdownImageUrl(ctx, config, config.qqMarkdownLocalImageStorageMode, image, options.imageType)
      const cover = options.showCover ? await resolveMarkdownCover(ctx, config, result, download) : null
      const { width, height } = fitImageDimensionsByWidth(getImageDimensions(image), {
        maxWidth: 900, fallback: { width: Math.min(options.width, 900), height: 1200 },
      })
      const content = formatHeightImageMarkdown('🌌 光崽身高装扮查询', url, width, height, footers, cover ?? undefined)
      const keyboard = options.appendButton ? buildHeightKeyboard(config) : null
      if (await sendQQMarkdownWithGuard(ctx, session, config, content, keyboard, options.kind + '-image')) return
    } catch (error) {
      ctx.logger.warn('QQ Markdown 图片托管失败，改发普通图片。%s', error)
    }
  } else if (qq && options.appendButton) {
    await notifyQQButtonSkip(ctx, session, config, `append-${options.kind}-image 需要开启对应的 QQ Markdown 内联图片选项。`)
  }
  const cover = options.showCover ? await download() : null
  return [
    ...(cover ? [h.image(cover, 'image/jpeg')] : []),
    h.image(image, 'image/' + options.imageType),
    ...footers.map(text => '\n' + text),
  ]
}
