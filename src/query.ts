import type { Context } from 'koishi'
import type { Config } from './config'
import type { HeightResult } from './types'
import { isSkyOfflineUrl, decodeSkyOfflineUrl } from './services/offline/decoder'
import { queryHeightByFriendCode, normalizeFriendCode } from './services/friend-code/client'
import { collectOutfitIds } from './outfit'

export { normalizeFriendCode }
export const friendCodePattern = '[A-Za-z0-9]{4}(?:\\s*[-_—－]?\\s*[A-Za-z0-9]{4}){2}'

/**
 * 🔎 统一查询入口：自动识别是否为 `https://sky.thatg.co/o=` 离线扫码链接，否则走传统好友码模式。
 */
export async function queryHeight(ctx: Context, config: Config, rawInput: string): Promise<HeightResult> {
  const input = String(rawInput || '').trim()

  if (isSkyOfflineUrl(input)) {
    return await decodeSkyOfflineUrl(ctx, config, input)
  }

  const result = await queryHeightByFriendCode(ctx, config, input)
  // 旧接口可能只返回显示名。没有原始数字时不反查同名装扮。
  result.source = 'friend'
  result.data.outfitIds = collectOutfitIds(result.data.outfit ?? {})
  return result
}
