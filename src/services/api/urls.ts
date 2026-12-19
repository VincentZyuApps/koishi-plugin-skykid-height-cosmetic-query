import type { Config } from '../../config'

export function buildImageApiUrl(baseUrl: string, path: string): URL {
  const normalizedBaseUrl = String(baseUrl || 'http://127.0.0.1:60704').trim().replace(/\/+$/, '')
  const normalizedPath = String(path || '/img/render').trim()
  if (/^https?:\/\//i.test(normalizedPath)) return new URL(normalizedPath)
  return new URL(normalizedPath.replace(/^\/+/, ''), `${normalizedBaseUrl}/`)
}

export function projectLogoUrl(config: Config): string {
  try {
    const base = config.imageApiBaseUrl?.trim()
    return /^https?:\/\//i.test(base) ? buildImageApiUrl(base, '/img/logo.png').href : ''
  } catch {
    return ''
  }
}
