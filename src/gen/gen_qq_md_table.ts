import type { Context } from 'koishi'
import type { Config } from '../config'
import type { HeightResult } from '../types'
import { formatMarkdownCover, resolveMarkdownCover } from '../qq/cover'
import { formatCosmeticIconMarkdown, resolveCosmeticIconUrl } from '../qq/icon'
import { markdownQueryTitle } from '../qq/logo'
import { formatDate, getHeightView } from './gen_text'

/**
 * 📊 生成 QQ Markdown 表格模式内容。
 */
export async function generateQqMdTable(
  ctx: Context,
  config: Config,
  result: HeightResult,
  feedbackNotice?: string,
): Promise<string> {
  const view = getHeightView(result)
  const title = markdownQueryTitle(ctx, config)
  const basicRows = [...view.identityRows, ...view.heightRows]
  const cover = config.qqMdTableShowApiCover
    ? resolveMarkdownCover(ctx, config, result)
    : null

  const outfitTableRows = await Promise.all(view.outfits.map(async ({ slot, label, id, value }) => {
    const iconUrl = config.qqMdTableShowCosmeticIcon && id
      ? await resolveCosmeticIconUrl(ctx, config, slot, id, config.qqMdCosmeticIconSize)
      : ''
    const iconPrefix = formatCosmeticIconMarkdown(label, iconUrl, config.qqMdCosmeticIconSize)
    return `| ${escapeTableCell(label)} | ${iconPrefix}${escapeTableCell(value)} |`
  }))

  const coverMarkdown = formatMarkdownCover(await cover)
  return [
    await title,
    '',
    ...(coverMarkdown ? [coverMarkdown, ''] : []),
    ...(result.dryRun ? ['> 🧪 假数据测试模式，仅用于测试输出样式，不是真实查询结果。', ''] : []),
    `> ✅ 状态：${escapeMarkdown(result.message)}`,
    `> 🕒 查询时间：${escapeMarkdown(formatDate(result.queriedAt))}`,
    '',
    '## 📏 身高信息',
    '',
    '| 项目 | 内容 |',
    '| --- | --- |',
    ...basicRows.map(([label, value]) => `| ${escapeTableCell(label)} | ${escapeTableCell(value)} |`),
    '',
    ...(outfitTableRows.length ? [
      '## 🧢 装扮信息',
      '',
      '| 部位 | 装扮 |',
      '| --- | --- |',
      ...outfitTableRows,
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
 * 🧼 转义 Markdown 表格单元格。
 */
function escapeTableCell(value: string) {
  return escapeMarkdown(value).replace(/\n/g, '<br/>')
}
