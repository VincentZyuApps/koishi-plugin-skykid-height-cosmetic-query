import { Context, h } from 'koishi'
import type { Config } from '../config'
import { buildHeightApiRenderOptions, renderHeightApi } from '../services/api/render'
import { resolveBackground } from '../services/api/background'
import { hasAppendApiImageButtonMode, normalizeQQButtonModes } from '../qq/button'
import { resolveMarkdownApiImage } from '../qq/cover'
import { formatHeightImageMarkdown } from '../qq/image'
import { buildHeightKeyboard } from '../qq/keyboard'
import { notifyQQButtonSkip } from '../qq/notify'
import { isQQOfficialSession, sendQQMarkdownWithGuard } from '../qq/sender'
import { buildCommandAliases, buildCommandName, registerHeightCommand } from './common'

/**
 * 🌐 注册外部 Fastapi Pillow 后端出图命令。
 */
export function registerApiCommand(ctx: Context, config: Config) {
  registerHeightCommand(
    ctx,
    config,
    buildCommandName(config, config.apiCommandSuffix),
    '光遇身高查询（外部 Fastapi Pillow画图后端出图）',
    buildCommandAliases(config, config.apiCommandSuffix),
    '⏳ 正在查询并调用外部 API 出图，请稍等...',
    async (result, elapsed, commandOptions, session) => {
      const options = { ...buildHeightApiRenderOptions(config), background: commandOptions.background }
      // 托管或发送失败时复用同一个 Promise，避免重新下载或开启第二轮超时。
      let pending: Promise<Buffer> | undefined
      const download = () => pending ??= renderHeightApi(ctx, config, result, options)
      const buttonModes = normalizeQQButtonModes(config)
      const shouldAppendButton = hasAppendApiImageButtonMode(buttonModes)

      if (isQQOfficialSession(session, config)) {
        if (config.qqMarkdownEmbedApiImage) {
          try {
            const image = await resolveMarkdownApiImage(ctx, config, result, download, options)
            const footers = [
              config.imageApiShowRenderInfo ? `📊 API 出图总耗时：${elapsed}ms` : undefined,
              config.outfitFeedbackNotice || undefined,
            ]
            if (image && await sendQQMarkdownWithGuard(
              ctx,
              session,
              config,
              formatHeightImageMarkdown('🌌 光崽身高装扮查询', image.url, image.width, image.height, footers),
              shouldAppendButton ? buildHeightKeyboard(config) : null,
              'api-image',
            )) return
          } catch (error) {
            ctx.logger.warn('QQ Markdown 图片托管失败，改发普通图片。%s', error)
          }
        } else if (shouldAppendButton) {
          await notifyQQButtonSkip(ctx, session, config, 'append-api-image 需要 qqMarkdownEmbedApiImage 开启。')
        }
      }

      const image = await download()
      const message: (string | h)[] = [h.image(image, 'image/jpeg')]
      if (config.imageApiShowRenderInfo) {
        message.push(`\n📊 API 出图总耗时：${elapsed}ms`)
      }
      if (config.outfitFeedbackNotice) {
        message.push(`\n${config.outfitFeedbackNotice}`)
      }
      return message
    },
    {
      allowBackground: true,
      async guard(_session, options) {
        try {
          options.background = await resolveBackground(ctx, config, options.bgIndex, options.bgColor)
        } catch (error) {
          return '⚠️ ' + (error as Error).message
        }
      },
    },
  )
}
