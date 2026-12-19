import type { Context } from 'koishi'
import type { Config } from '../config'
import { projectLogoUrl } from '../services/api/urls'
import { loadProjectLogo, type ProjectLogo } from '../services/api/logo'
import { uploadQQMarkdownImageViaAssets } from './assets'
import { PROJECT_LOGO_ROUTE, resolveQQMarkdownImagePublicBaseUrl } from './server'

// 只在当前 Logo 的内存缓存周期内复用上传结果。
const uploads = new WeakMap<ProjectLogo, Promise<string>>()

// assets 没有统一的取消接口。上传迟迟未返回时，让正文先发出。
async function uploadLogo(ctx: Context, config: Config, logo: ProjectLogo): Promise<string> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<string>(resolve => {
    timer = setTimeout(() => resolve(''), 1500)
  })
  try {
    return await Promise.race([uploadQQMarkdownImageViaAssets(ctx, config, logo.buffer, 'png'), timeout])
  } catch {
    return ''
  } finally {
    clearTimeout(timer)
  }
}

async function logoUrl(ctx: Context, config: Config, logo: ProjectLogo) {
  if (config.qqMarkdownApiImageStorageMode === 'assets') {
    let upload = uploads.get(logo)
    if (!upload) {
      upload = uploadLogo(ctx, config, logo).then(url => {
        if (!url) uploads.delete(logo)
        return url
      })
      uploads.set(logo, upload)
    }
    return upload
  }
  const base = resolveQQMarkdownImagePublicBaseUrl(ctx, config)
  return base && (ctx as any).server ? base + PROJECT_LOGO_ROUTE : ''
}

/** 用于文字和两种 Markdown 指令的标题。Puppeteer 和 Takumi 已在图片内绘制徽标。 */
export async function markdownQueryTitle(ctx: Context, config: Config): Promise<string> {
  const direct = config.qqMarkdownApiImageStorageMode === 'origin'
  const logo = direct ? undefined : await loadProjectLogo(ctx, config)
  const url = direct ? projectLogoUrl(config) : logo ? await logoUrl(ctx, config, logo) : ''
  const badge = /^https?:\/\/[^\s()<>]+$/i.test(url) ? `![光崽 #36px #36px](${url})` : '🌌'
  return `# ${badge} 光崽身高装扮查询`
}
