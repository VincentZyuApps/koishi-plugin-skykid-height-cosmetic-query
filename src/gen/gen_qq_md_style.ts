import type { Context } from 'koishi'
import type { Config } from '../config'
import type { HeightResult } from '../types'
import { formatMarkdownCover, resolveMarkdownCover } from '../qq/cover'
import { formatCosmeticIconMarkdown, resolveCosmeticIconUrl } from '../qq/icon'
import { markdownQueryTitle } from '../qq/logo'
import { formatDate, getHeightView } from './gen_text'

/**
 * 💫 生成 QQ Markdown 格式风格内容。
 */
export async function generateQqMdStyle(
  ctx: Context,
  config: Config,
  result: HeightResult,
  feedbackNotice?: string,
): Promise<string> {
  const view = getHeightView(result)
  const title = markdownQueryTitle(ctx, config)
  const cover = config.qqMdStyleShowApiCover
    ? resolveMarkdownCover(ctx, config, result)
    : null

  const outfitLines = await Promise.all(view.outfits.map(async ({ slot, label, id, value }) => {
    const iconUrl = config.qqMdStyleShowCosmeticIcon && id
      ? await resolveCosmeticIconUrl(ctx, config, slot, id, config.qqMdCosmeticIconSize)
      : ''
    const iconPrefix = formatCosmeticIconMarkdown(label, iconUrl, config.qqMdCosmeticIconSize)
    return `- ${iconPrefix}**${escapeMarkdown(label)}**：${escapeMarkdown(value)}`
  }))

  const coverMarkdown = formatMarkdownCover(await cover)
  return [
    await title,
    '',
    ...(coverMarkdown ? [coverMarkdown, ''] : []),
    ...(result.dryRun ? ['> 🧪 假数据测试模式，仅用于测试输出样式，不是真实查询结果。', ''] : []),
    `> ✅ ${escapeMarkdown(result.message)}`,
    `> 🕒 ${escapeMarkdown(formatDate(result.queriedAt))}`,
    '',
    '## 🧾 身份信息',
    '',
    `- **${view.codeLabel}**：${escapeMarkdown(result.code)}`,
    `- **UUID**：${escapeMarkdown(view.uuid)}`,
    '',
    '## 📏 身高信息',
    '',
    `#### 当前身高`,
    `**${escapeMarkdown(view.metrics.current_height)}**`,
    '',
    ...view.otherMetrics.map(([label, value]) => `- **${escapeMarkdown(label)}**：\`${escapeInlineCode(value)}\``),
    '',
    ...(outfitLines.length ? [
      '## 🧢 装扮信息',
      '',
      ...outfitLines,
      '',
    ] : []),
    `> ${view.notice}`,
    ...(feedbackNotice ? ['', `> ${escapeMarkdown(feedbackNotice)}`] : []),
  ].join('\n')
}

/**
 * 🧼 转义普通 Markdown 文本。
 */
function escapeMarkdown(value: string) {
  return String(value).replace(/[\\`*_{}[\]()#+\-.!|>]/g, '\\$&')
}

/**
 * 🧼 转义 inline code 文本。
 */
function escapeInlineCode(value: string) {
  return String(value).replace(/`/g, '\\`')
}
