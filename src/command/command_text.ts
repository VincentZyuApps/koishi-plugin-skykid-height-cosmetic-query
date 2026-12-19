import { Context, h } from 'koishi'
import type { Config } from '../config'
import { renderFastapiCover } from '../services/api/render'
import { generateHeightText, heightTextLines, outfitTag } from '../gen/gen_text'
import { loadMessageImages, messageHeading, messageTitle, outfitLine } from '../gen/message_images'
import { formatMarkdownCover, resolveMarkdownCover } from '../qq/cover'
import { formatCosmeticIconMarkdown, resolveCosmeticIconUrl } from '../qq/icon'
import { markdownQueryTitle } from '../qq/logo'
import { isQQOfficialSession, sendQQMarkdownWithGuard } from '../qq/sender'
import { buildCommandAliases, buildCommandName, registerHeightCommand } from './common'

/**
 * 📝 正文保持可复制，封面、徽标和单品图标独立获取。
 */
export function registerTextCommand(ctx: Context, config: Config) {
  registerHeightCommand(
    ctx,
    config,
    buildCommandName(config, config.textCommandSuffix),
    '光遇身高查询（文字与装扮图标）',
    buildCommandAliases(config, config.textCommandSuffix),
    '⏳ 正在查询身高信息，请稍等...',
    async (result, _elapsed, _options, session) => {
      let pending: Promise<Buffer | null> | undefined
      const download = () => pending ??= renderFastapiCover(ctx, config, result)
      const qq = isQQOfficialSession(session, config)
      if (config.textShowInlineImages && qq) {
        // 官方适配器遇到图片会分开发送。用一条 Markdown 保持每个图标紧挨对应的文字。
        const rows = heightTextLines(result, config.outfitFeedbackNotice, config.textMaxLength - messageHeading.length)
        const [cover, title, lines] = await Promise.all([
          config.textShowApiCover ? resolveMarkdownCover(ctx, config, result, download) : null,
          markdownQueryTitle(ctx, config),
          Promise.all(rows.map(async ({ text, outfit }) => {
            const url = outfit?.id ? await resolveCosmeticIconUrl(ctx, config, outfit.slot, outfit.id, config.qqMdCosmeticIconSize) : ''
            const prefix = outfit ? formatCosmeticIconMarkdown(outfit.label, url, config.qqMdCosmeticIconSize) || outfitTag : ''
            return prefix + text.replace(/[\\`*_{}[\]()#+\-.!|>=]/g, '\\$&')
          })),
        ])
        const content = [formatMarkdownCover(cover), title, ...lines].filter(Boolean).join('\n')
        if (await sendQQMarkdownWithGuard(ctx, session, config, content, null, 'text')) return
      }

      const [cover, images] = await Promise.all([
        config.textShowApiCover ? download() : null,
        config.textShowInlineImages && !qq ? loadMessageImages(ctx, config, result) : undefined,
      ])
      const message = cover ? [h.image(cover, 'image/jpeg')] : []
      if (!images) {
        message.push(h.text(generateHeightText(result, config.outfitFeedbackNotice, config.textMaxLength)))
        return message
      }
      message.push(...messageTitle(images))
      const remaining = config.textMaxLength - (images.logo ? messageHeading.length : 0)
      for (const [i, { text, outfit }] of heightTextLines(result, config.outfitFeedbackNotice, remaining).entries()) {
        if (i) message.push(h.text('\n'))
        if (outfit) message.push(...outfitLine(text, images.icons[outfit.slot]))
        else message.push(h.text(text))
      }
      return message
    },
  )
}
