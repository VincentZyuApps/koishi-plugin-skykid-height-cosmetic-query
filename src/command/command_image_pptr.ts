import { Context } from 'koishi'
import type { Config } from '../config'
import { renderHeightPptr } from '../gen/gen_image_pptr'
import { hasAppendPptrImageButtonMode, normalizeQQButtonModes } from '../qq/button'
import { resolveRuntimeFontPath } from '../utils/fonts'
import { localImageReply } from './local_image'
import { buildCommandAliases, buildCommandName, registerHeightCommand } from './common'

/**
 * 🖼️ 注册 Puppeteer 截图出图命令。
 */
export function registerPptrCommand(ctx: Context, config: Config) {
  registerHeightCommand(
    ctx,
    config,
    buildCommandName(config, config.pptrCommandSuffix),
    '光遇身高查询（Puppeteer 出图）',
    buildCommandAliases(config, config.pptrCommandSuffix),
    '⏳ 正在查询并渲染 Puppeteer 图片，请稍等...',
    async (result, elapsed, commandOptions, session) => {
      return localImageReply(ctx, config, session, result, {
        kind: 'pptr',
        imageType: config.pptrImageType,
        width: config.pptrWidth,
        showCover: config.pptrShowApiCover,
        embed: config.qqMarkdownEmbedPptrImage,
        appendButton: hasAppendPptrImageButtonMode(normalizeQQButtonModes(config)),
        info: config.pptrShowRenderInfo ? `📊 Puppeteer 渲染耗时：${elapsed}ms | 类型：${config.pptrImageType}` : undefined,
        render: async materials => Buffer.from(await renderHeightPptr(ctx, result, {
          ...materials,
          width: config.pptrWidth,
          deviceScaleFactor: config.pptrDeviceScaleFactor,
          imageType: config.pptrImageType,
          cardColorMode: config.pptrCardColorMode,
          quality: config.pptrQuality,
          fontPath: config.useCustomFont && config.pptrFontPath ? resolveRuntimeFontPath(ctx, config.pptrFontPath) : '',
          darkMode: commandOptions.enableDarkMode ?? false,
        }), 'base64'),
      })
    },
  )
}
