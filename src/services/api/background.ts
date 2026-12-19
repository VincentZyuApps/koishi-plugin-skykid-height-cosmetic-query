import type { Context } from 'koishi'
import type { Config } from '../../config'
import { requestApi } from './client'
import { buildImageApiUrl } from './urls'

export type BackgroundChoice = number | 'random'

/** 在发出直连链接之前就锁定编号，避免腾讯取图、托管和降级重发时重新抽色。 */
export async function resolveBackground(
  ctx: Context, config: Config, index?: string, color?: string,
): Promise<BackgroundChoice | undefined> {
  if (index === undefined && color === undefined) return
  const url = buildImageApiUrl(config.imageApiBaseUrl, '/api/v1/resolve-background')
  if (index !== undefined) {
    const value = index.trim().toLowerCase()
    if (value === 'random' || value === '随机') return 'random'
    if (!/^\d{1,10}$/.test(value) || Number(value) < 1) throw Error('背景编号应为正整数，例如 --bg-index 37')
    url.searchParams.set('bg_index', value)
  } else {
    if (!color?.trim() || color.length > 32) throw Error('请指定背景颜色，例如 --bg-color 蓝色')
    url.searchParams.set('bg_color', color.trim())
  }

  let result: { bg_index: number }
  try {
    result = await requestApi(config, request => ctx.http.get(url.href, { ...request, responseType: 'json' }))
  } catch (error) {
    const err = error as { response?: { status?: number }, status?: number }
    const status = err.response?.status ?? err.status
    if (status === 422) throw Error(index !== undefined ? '背景编号不存在，请换一个编号' : '没有匹配该颜色的背景，请换一种颜色')
    if (status === 404) throw Error('绘图服务未提供背景选择接口，请升级至 0.3.1-beta.17 或更高版本')
    throw Error('暂时无法连接绘图服务选择背景，请稍后重试')
  }
  if (!Number.isSafeInteger(result?.bg_index) || result.bg_index < 1) throw Error('绘图服务返回的背景编号无效')
  return result.bg_index
}
