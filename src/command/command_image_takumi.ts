import { Context } from 'koishi'
import type { Config } from '../config'
import { renderHeightTakumi } from '../gen/gen_image_takumi'
import { hasAppendTakumiImageButtonMode, normalizeQQButtonModes } from '../qq/button'
import { resolveRuntimeFontPath } from '../utils/fonts'
import { localImageReply } from './local_image'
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
      return localImageReply(ctx, config, session, result, {
        kind: 'takumi',
        imageType: 'png',
        width: config.takumiWidth,
        showCover: config.takumiShowApiCover,
        embed: config.qqMarkdownEmbedTakumiImage,
        appendButton: hasAppendTakumiImageButtonMode(normalizeQQButtonModes(config)),
        info: config.takumiShowRenderInfo ? `📊 Takumi 渲染耗时：${elapsed}ms` : undefined,
        render: materials => renderHeightTakumi(result, {
          ...materials,
          width: config.takumiWidth,
          darkMode: commandOptions.enableDarkMode ?? config.takumiDarkMode,
          fontPath: config.useCustomFont ? resolveRuntimeFontPath(ctx, config.takumiFontPath) : '',
        }),
      })
    },
  )
}
