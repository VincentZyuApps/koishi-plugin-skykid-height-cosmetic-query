import type { Context } from 'koishi'
import type { Config } from '../config'
import type { HeightResult } from '../types'
import { formatMarkdownCover, resolveMarkdownCover } from '../qq/cover'
import { formatCosmeticIconMarkdown, resolveCosmeticIconUrl } from '../qq/icon'
import { formatDate, generateHeightRows, outfitLabels } from './gen_text'

const heightLabels = ['体型值', '身高值', '当前身高', '最高身高', '最矮身高']

/**
 * 💫 生成 QQ Markdown 格式风格内容。
 */
export async function generateQqMdStyle(
  ctx: Context,
  config: Config,
  result: HeightResult,
  feedbackNotice?: string,
): Promise<string> {
  const rows = generateHeightRows(result)
  const get = (label: string) => rows.find(([key]) => key === label)?.[1] || '未知'
  const outfitData = (result.data.outfit || {}) as Record<string, string | undefined>
  const coverMarkdown = config.qqMdStyleShowApiCover
    ? formatMarkdownCover(await resolveMarkdownCover(ctx, config, result))
    : ''

  const outfitLines: string[] = []
  if (typeof outfitData === 'object' && Object.keys(outfitData).length) {
    for (const [key, label] of outfitLabels) {
      const rawVal = outfitData[key]
      const displayVal = rows.find(([itemLabel]) => itemLabel === label)?.[1] || '未知'
      let iconPrefix = ''
      if (config.qqMdStyleShowCosmeticIcon) {
        const iconUrl = await resolveCosmeticIconUrl(ctx, config, key, rawVal, config.qqMdCosmeticIconSize)
        iconPrefix = formatCosmeticIconMarkdown(label, iconUrl, config.qqMdCosmeticIconSize)
      }
      outfitLines.push(`- ${iconPrefix}**${escapeMarkdown(label)}**：${escapeMarkdown(displayVal)}`)
    }
  }

  return [
    '# 🌌 光崽身高装扮查询',
    '',
    ...(coverMarkdown ? [coverMarkdown, ''] : []),
    ...(result.dryRun ? ['> 🧪 假数据测试模式，仅用于测试输出样式，不是真实查询结果。', ''] : []),
    `> ✅ ${escapeMarkdown(result.message)}`,
    `> 🕒 ${escapeMarkdown(formatDate(result.queriedAt))}`,
    '',
    '## 🧾 身份信息',
    '',
    `- **好友码**：${escapeMarkdown(get('好友码'))}`,
    `- **UUID**：${escapeMarkdown(get('UUID'))}`,
    '',
    '## 📏 身高信息',
    '',
    `#### 当前身高`,
    `**${escapeMarkdown(get('当前身高'))}**`,
    '',
    ...heightLabels
      .filter((label) => label !== '当前身高')
      .flatMap((label) => [
        `- **${escapeMarkdown(label)}**：\`${escapeInlineCode(get(label))}\``,
      ]),
    '',
    ...(outfitLines.length ? [
      '## 🧢 装扮信息',
      '',
      ...outfitLines,
      '',
    ] : []),
    result.dryRun
      ? '> 🧪 这是假数据，仅用于测试输出样式。'
      : '> ⚠️ 默认 action=delete，会消费一次性好友码；数据仅供参考。',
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
