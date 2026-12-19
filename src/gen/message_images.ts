import { h, type Context } from 'koishi'
import { Jimp } from 'jimp'
import type { Config } from '../config'
import type { HeightResult } from '../types'
import { loadRenderMaterials, type RenderIcons } from '../services/api/icon'
import { outfitTag } from './gen_text'

export interface MessageImages {
  logo?: Buffer
  icons: RenderIcons
}

/** 普通消息不依赖公网托管。缩小徽标的实际像素，避免适配器忽略显示尺寸。 */
export async function loadMessageImages(ctx: Context, config: Config, result: HeightResult): Promise<MessageImages> {
  const { logo, icons } = await loadRenderMaterials(ctx, config, result.data.outfitIds)
  if (!logo) return { icons }
  const badge = await Jimp.read(logo)
  return { logo: await badge.resize({ w: 48, h: 48 }).getBuffer('image/png'), icons }
}

export const messageHeading = ' 光崽身高装扮查询\n'

export function messageTitle(images?: MessageImages): h[] {
  return images?.logo ? [h.image(images.logo, 'image/png'), h.text(messageHeading)] : []
}

export function outfitLine(text: string, icon?: Buffer): h[] {
  return icon ? [h.image(icon, 'image/png'), h.text(' ' + text)] : [h.text(outfitTag + text)]
}
