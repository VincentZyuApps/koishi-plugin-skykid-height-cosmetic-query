import type { HeightResult } from '../types'
import { isEmptyOutfit, type OutfitSlot } from '../outfit'

export const outfitLabels: [OutfitSlot, string][] = [
  ['body', '裤子'],
  ['hair', '发型'],
  ['mask', '面具'],
  ['wing', '斗篷'],
  ['neck', '项链'],
  ['feet', '鞋子'],
  ['hat', '头饰'],
  ['face', '脸饰'],
  ['prop', '背饰'],
  ['horn', '角饰'],
]

/**
 * 🧾 把任意值转成展示文本，空值使用兜底文案。
 */
export function valueText(value: unknown, fallback = '未知'): string {
  if (value === null || value === undefined || String(value).trim() === '') return fallback
  return String(value)
}

/**
 * 🔢 把身高数值字段转成展示文本。
 */
export function numberText(value: unknown): string {
  if (value === null || value === undefined || String(value).trim() === '') return '未知'
  return String(value)
}

type OutfitRow = ReturnType<typeof getHeightView>['outfits'][number]
export const outfitTag = '🏷️ '

/** 在插入图片前限制可见文字，保留每行对应的部位和完整 ID。 */
export function heightTextLines(result: HeightResult, feedbackNotice?: string, maxLength = Infinity) {
  const data = result.data
  const view = getHeightView(result)
  const lines: (string | OutfitRow)[] = [
    ...(result.dryRun ? ['🧪⚠️ 假数据测试模式：仅用于测试文字格式/图片样式，不是真实查询结果。', '=================='] : []),
    `✅ 状态：${result.message}`,
    '==================',
    `🧾 ${view.codeLabel}：${result.code}`,
    `🆔 UUID：${valueText(data.uuid)}`,
    `🕒 查询时间：${formatDate(result.queriedAt)}`,
    '==================',
    '📏 身高信息',
    `📐 体型值：${numberText(data.body_size)}`,
    `📊 身高值：${numberText(data.height_value)}`,
    `🧍 当前身高：${numberText(data.current_height)}`,
    `⬆️ 最高身高：${numberText(data.max_height)}`,
    `⬇️ 最矮身高：${numberText(data.min_height)}`,
  ]

  if (view.outfitRows.length) {
    lines.push('==================', '🎒 装扮信息')
    lines.push(...view.outfits)
  }
  lines.push('==================', view.notice)

  if (feedbackNotice) {
    lines.push('==================', feedbackNotice)
  }

  const rows: { text: string; outfit?: OutfitRow }[] = []
  for (const line of lines) {
    const outfit = typeof line === 'string' ? undefined : line
    // 先给缺图时使用的标签预留位置，不要在被截断的下一行留下孤立图标。
    if (outfit) maxLength -= outfitTag.length
    if (maxLength <= 0) break
    const content = typeof line === 'string' ? line : `${line.label}：${line.value}`
    const text = content.slice(0, maxLength).replace(/[\uD800-\uDBFF]$/, '')
    if (text) rows.push({ text, outfit })
    maxLength -= content.length + 1
  }
  return rows
}

export function generateHeightText(result: HeightResult, feedbackNotice?: string, maxLength?: number): string {
  return heightTextLines(result, feedbackNotice, maxLength)
    .map(({ text, outfit }) => outfit ? outfitTag + text : text).join('\n')
}

/** 本地出图共用的空槽字色。浅色卡片用深灰，深色卡片用浅灰。 */
export function emptyOutfitColor(dark = false) {
  return dark ? 'rgba(211, 216, 222, 0.72)' : 'rgba(56, 63, 70, 0.72)'
}

/** 展示标签仅负责排版。装扮、身高和身份分开，避免把好友码算作第 11 件装扮。 */
export function getHeightView(result: HeightResult) {
  const { data } = result
  const codeLabel = result.source === 'offline' ? '扫码摘要' : '好友码'
  const uuid = valueText(data.uuid)
  const identityRows: [string, string][] = [[codeLabel, result.code], ['UUID', uuid]]
  const metrics = {
    body_size: numberText(data.body_size),
    height_value: numberText(data.height_value),
    current_height: numberText(data.current_height),
    max_height: numberText(data.max_height),
    min_height: numberText(data.min_height),
  }
  const otherMetrics: [string, string][] = [
    ['体型值', metrics.body_size], ['身高值', metrics.height_value],
    ['最高身高', metrics.max_height], ['最矮身高', metrics.min_height],
  ]
  const heightRows: [string, string][] = [
    ...otherMetrics.slice(0, 2), ['当前身高', metrics.current_height], ...otherMetrics.slice(2),
  ]
  const outfits = outfitLabels.some(([slot]) => data.outfit?.[slot] != null || data.outfitIds?.[slot] != null)
    ? outfitLabels.map(([slot, label]) => {
      const id = data.outfitIds?.[slot]
      const value = valueText(data.outfit?.[slot], id ? `ID ${id}` : '未知')
      const empty = id ? isEmptyOutfit(slot, id) : value === '未穿戴' || value === '未佩戴'
      return { slot, label, id, value, empty }
    })
    : []
  const outfitRows: [string, string][] = outfits.map(({ label, value }) => [label, value])
  const notice = result.dryRun ? '🧪 这是假数据，仅用于测试输出样式。'
    : result.source === 'friend' ? '⚠️ action=delete 会消费一次性好友码。数据仅供参考。'
    : '📌 离线扫码解析，数据仅供参考，请以游戏内实际情况为准。'
  return { codeLabel, uuid, identityRows, metrics, otherMetrics, heightRows, outfits, outfitRows, notice }
}

/**
 * 🕒 按中文环境格式化查询时间。
 */
export function formatDate(date: Date): string {
  return date.toLocaleString('zh-CN', { hour12: false })
}
