import type { HeightResult } from '../types'
import { formatDate, getHeightView } from './gen_text'

/**
 * 📨 生成 OneBot 合并转发 XML 消息。
 */
export function generateHeightForward(result: HeightResult, feedbackNotice?: string, coverDataUrl?: string): string {
  const view = getHeightView(result)

  /**
   * 🧱 拼接单条合并转发节点。
   */
  const addMessage = (authorName: string, content: string) => `
    <message>
      <author name="${escapeAttr(authorName)}"/>
      ${escapeText(content)}
    </message>`

  const basic = [
    ...(result.dryRun ? ['🧪⚠️ 假数据测试模式：仅用于测试合并转发格式，不是真实查询结果。'] : []),
    `✅ 状态：${result.message}`,
    `🧾 ${view.codeLabel}：${result.code}`,
    `🆔 UUID：${view.uuid}`,
    `🕒 查询时间：${formatDate(result.queriedAt)}`,
  ].join('\n')

  const heightRows = view.heightRows
    .map(([label, value]) => `📏 ${label}：${value}`)
    .join('\n')

  const outfitRows = view.outfitRows
    .map(([label, value]) => `🏷️ ${label}：${value}`)
    .join('\n')

  const cover = coverDataUrl
    ? `
    <message>
      <author name="🖼️ 封面"/>
      <img src="${escapeAttr(coverDataUrl)}"/>
    </message>`
    : ''

  const messages = [
    cover,
    addMessage('🌌 光遇身高查询', basic),
    addMessage('📏 身高信息', heightRows),
    outfitRows ? addMessage('🎒 装扮信息', outfitRows) : '',
    addMessage('⚠️ 说明', view.notice),
    feedbackNotice ? addMessage('📢 标注反馈', feedbackNotice) : '',
  ].filter(Boolean).join('\n')

  return `<message forward>\n${messages}\n</message>`
}

/**
 * 🧼 转义 XML 文本内容。
 */
function escapeText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/**
 * 🔐 转义 XML 属性内容。
 */
function escapeAttr(value: string): string {
  return escapeText(value).replace(/"/g, '&quot;')
}
