import { h } from 'koishi'
import type { HeightResult } from '../types'
import { formatDate, getHeightView } from './gen_text'
import { messageTitle, outfitLine, type MessageImages } from './message_images'

/**
 * 📨 使用原生消息节点，装扮名和反馈中的特殊字符始终按文字处理。
 */
export function generateHeightForward(result: HeightResult, feedbackNotice?: string, cover?: Buffer | null, images?: MessageImages) {
  const view = getHeightView(result)

  const message = (name: string, ...content: h[]) =>
    h('message', {}, [h('author', { name }), ...content])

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

  const outfits = view.outfits.flatMap(({ slot, label, value }, index) => [
    ...(index ? [h.text('\n')] : []),
    ...outfitLine(`${label}：${value}`, images?.icons[slot]),
  ])
  return h('message', { forward: true }, [
    ...(cover ? [message('🖼️ 封面', h.image(cover, 'image/jpeg'))] : []),
    message('🌌 光遇身高查询', ...messageTitle(images), h.text(basic)),
    message('📏 身高信息', h.text(heightRows)),
    ...(outfits.length ? [message('🎒 装扮信息', ...outfits)] : []),
    message('⚠️ 说明', h.text(view.notice)),
    ...(feedbackNotice ? [message('📢 标注反馈', h.text(feedbackNotice))] : []),
  ])
}
