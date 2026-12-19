import { Context, h } from 'koishi'
import type { Config } from '../config'
import { renderFastapiCover } from '../services/api/render'
import { generateHeightText } from '../gen/gen_text'
import { buildCommandAliases, buildCommandName, registerHeightCommand } from './common'

/**
 * 📝 注册纯文本身高查询命令。
 */
export function registerTextCommand(ctx: Context, config: Config) {
  registerHeightCommand(
    ctx,
    config,
    buildCommandName(config, config.textCommandSuffix),
    '光遇身高查询（纯文本）',
    buildCommandAliases(config, config.textCommandSuffix),
    '⏳ 正在查询身高信息，请稍等...',
    async (result) => {
      const text = generateHeightText(result, config.outfitFeedbackNotice).slice(0, config.textMaxLength)
      if (!config.textShowApiCover) return text
      const cover = await renderFastapiCover(ctx, config, result)
      return cover ? [h.image(cover, 'image/jpeg'), text] : text
    },
  )
}
