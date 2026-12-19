import { Context, h } from 'koishi'
import type { Config } from '../config'
import { renderFastapiCover } from '../gen/gen_image_api'
import { renderHeightTakumi } from '../gen/gen_image_takumi'
import { hasAppendTakumiImageButtonMode, normalizeQQButtonModes } from '../qq/button'
import { toMarkdownCover } from '../qq/cover'
import { fitImageDimensionsByWidth, formatHeightImageMarkdown, getImageDimensions } from '../qq/image'
import { buildHeightKeyboard } from '../qq/keyboard'
import { notifyQQButtonSkip } from '../qq/notify'
import { isQQOfficialSession, resolveQQMarkdownImageUrl, sendQQMarkdownWithGuard } from '../qq/sender'
import { resolveRuntimeFontPath } from '../utils/fonts'
import { loadProjectLogo } from '../utils/project_logo'
import { buildCommandAliases, buildCommandName, registerHeightCommand } from './common'

/**
 * ⚡ 注册 Takumi wasm 出图命令。
 */
export function registerTakumiCommand(ctx: Context, config: Config) {
  registerHeightCommand(
    ctx,
    config,
    buildCommandName(config, config.takumiCommandSuffix),
    '光遇身高查询（Takumi wasm 出图）',
    buildCommandAliases(config, config.takumiCommandSuffix),
    '⏳ 正在查询并渲染 Takumi 图片，请稍等...',
    async (result, elapsed, commandOptions, session) => {
      const coverPromise = config.takumiShowApiCover ? renderFastapiCover(ctx, config, result) : Promise.resolve(null)
      const image = await renderHeightTakumi(result, {
        logo: (await loadProjectLogo(ctx, config))?.buffer,
        width: config.takumiWidth,
        darkMode: commandOptions.enableDarkMode ?? config.takumiDarkMode,
        fontPath: config.useCustomFont ? resolveRuntimeFontPath(ctx, config.takumiFontPath) : '',
      })
      const coverBuffer = await coverPromise
      const buttonModes = normalizeQQButtonModes(config)
      const shouldAppendButton = hasAppendTakumiImageButtonMode(buttonModes)

      if (isQQOfficialSession(session)) {
        if (config.qqMarkdownEmbedTakumiImage) {
          try {
            const imageUrl = await resolveQQMarkdownImageUrl(ctx, config, image, 'png')
            const cover = coverBuffer ? await toMarkdownCover(ctx, config, coverBuffer) : null
            const dimensions = fitImageDimensionsByWidth(
              getImageDimensions(image),
              { maxWidth: 900, fallback: { width: Math.min(config.takumiWidth, 900), height: 1200 } },
            )
            const footers = [
              config.takumiShowRenderInfo ? `📊 Takumi 渲染耗时：${elapsed}ms` : undefined,
              config.outfitFeedbackNotice || undefined,
            ]
            await sendQQMarkdownWithGuard(
              ctx,
              session,
              config,
              formatHeightImageMarkdown('🌌 光崽身高装扮查询', imageUrl, dimensions.width, dimensions.height, footers, cover || undefined),
              shouldAppendButton ? buildHeightKeyboard(config) : null,
              'takumi-image',
            )
            return
          } catch (error) {
            ctx.logger.warn('QQ Markdown 图片托管失败，改发普通图片。%s', error)
          }
        } else if (shouldAppendButton) {
          await notifyQQButtonSkip(ctx, session, config, 'append-takumi-image 需要 qqMarkdownEmbedTakumiImage 开启。')
        }
      }

      const message: (string | h)[] = [
        ...(coverBuffer ? [h.image(coverBuffer, 'image/jpeg')] : []),
        h.image(image, 'image/png'),
      ]
      if (config.takumiShowRenderInfo) {
        message.push(`\n📊 Takumi 渲染耗时：${elapsed}ms`)
      }
      if (config.outfitFeedbackNotice) {
        message.push(`\n${config.outfitFeedbackNotice}`)
      }
      return message
    },
  )
}
