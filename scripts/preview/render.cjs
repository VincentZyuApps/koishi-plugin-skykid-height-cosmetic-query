const fs = require('node:fs')
const path = require('node:path')
const { Jimp } = require('jimp')
require('../../test/register-ts.cjs')
const { Config } = require('../../src/config')
const { createDryRunHeightResult } = require('../../src/mock')
const { resolveOutfitNames } = require('../../src/services/api/outfits')
const { renderHeightApi, buildHeightApiRenderOptions } = require('../../src/services/api/render')
const { loadRenderMaterials } = require('../../src/services/api/icon')
const fixtures = require('./fixtures.json')

function findBrowser(explicit) {
  const file = explicit || process.env.PUPPETEER_EXECUTABLE_PATH || [
    ...[process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA]
      .filter(Boolean).flatMap(dir => ['Google/Chrome/Application/chrome.exe', 'Microsoft/Edge/Application/msedge.exe']
        .map(name => path.join(dir, name))),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ].find(name => fs.existsSync(name))
  if (!file || !fs.existsSync(file)) throw Error('未找到 Chrome / Edge，请用 --browser 指定可执行文件')
  return file
}

function example(mode, preset) {
  if (mode === 'dryrun') return createDryRunHeightResult()
  const fixture = fixtures[preset]
  // 只保留身高与装扮，不读取二维码、好友码或原账号 UUID。
  return {
    source: 'offline', code: fixture.title, message: '离线扫码解析成功',
    queriedAt: new Date('2026-12-19T14:30:00+08:00'),
    data: { ...structuredClone(fixture.data), uuid: '已隐藏' },
  }
}

// 预览工具只访问绘图服务，不启动机器人，也不需要 QQ 或 Koishi 的配置文件。
function createRenderer(args) {
  const config = Config({})
  if (args['base-url']) config.imageApiBaseUrl = args['base-url'].replace(/\/+$/, '')
  const base = new URL(config.imageApiBaseUrl)
  if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password || base.search || base.hash) {
    throw Error('--base-url 只接受 HTTP(S) 基础地址，可包含路径前缀')
  }
  const fontPath = path.resolve(args.font || path.join(__dirname, '../../../../data/fonts/LXGWWenKaiMono-Regular.ttf'))
  let browser
  const results = new Map()
  const errors = new Map()

  async function request(url, options, data, includeHeaders = false) {
    const endpoint = new URL(url).pathname
    try {
      const response = await fetch(url, {
        method: data ? 'POST' : 'GET',
        headers: data ? { 'Content-Type': 'application/json' } : options.headers,
        body: data && JSON.stringify(data), signal: options.signal,
      })
      if (!response.ok) throw Object.assign(Error('HTTP ' + response.status), { status: response.status })
      if (includeHeaders) return { data: await response.arrayBuffer(), headers: response.headers }
      return data ? await response.json() : await response.arrayBuffer()
    } catch (err) {
      const message = endpoint + ' ' + (err.cause?.code || err.message)
      errors.set(endpoint, message)
      throw Object.assign(Error(message), { status: err.status })
    }
  }
  const ctx = {
    logger: { info() {} },
    http: Object.assign((url, options) => request(url, options, undefined, true), {
      get: request, post: (url, data, options) => request(url, options, data),
    }),
    puppeteer: { page: () => browser.newPage() },
  }

  async function localData(mode) {
    const result = example(mode, args.preset)
    const warnings = []
    const [names, materials] = await Promise.all([
      resolveOutfitNames(ctx, config, result.data.outfitIds),
      loadRenderMaterials(ctx, config, result.data.outfitIds),
    ])
    const missing = []
    for (const [slot, value] of Object.entries(names)) {
      if (!value || value.startsWith('ID ')) missing.push(slot)
      else result.data.outfit[slot] = value
    }
    if (missing.length) {
      const reason = errors.get(base.pathname.replace(/\/$/, '') + '/api/v1/resolve-outfits')
      warnings.push((reason || '部分名称未解析') + '，采用样本名称 ' + missing.join(', '))
    }
    const absent = Object.keys(result.data.outfitIds).filter(slot => !materials.icons[slot])
    if (absent.length) warnings.push('单品图标不可用，保留文字 ' + absent.join(', '))
    return { result, warnings, materials }
  }

  async function render(mode, kind) {
    if (kind === 'api') {
      const dry = mode === 'dryrun'
      const fixture = fixtures[dry ? '0' : args.preset]
      const options = {
        ...buildHeightApiRenderOptions(config),
        width: dry ? 1280 : 1920, height: dry ? 720 : 1080,
        extraQueryParams: new URLSearchParams({
          bg: fixture.bg, ts_format: dry ? 'DRY RUN' : 'PREVIEW · 12/19 14:30',
        }).toString(),
      }
      const bytes = await renderHeightApi(ctx, config, example(mode, args.preset), options)
      const image = await Jimp.read(bytes)
      if (image.width !== options.width || image.height !== options.height) throw Error('API 返回的图片尺寸与请求不符')
      // /img/render 输出 JPEG；必须真正转码，不能仅修改文件扩展名。
      return { png: await image.getBuffer('image/png'), warnings: [] }
    }

    if (!fs.existsSync(fontPath)) throw Error('找不到霞鹜文楷，请用 --font 指定字体路径')
    if (!results.has(mode)) results.set(mode, localData(mode))
    const data = await results.get(mode)
    const warnings = [...data.warnings]
    if (!data.materials.logo) {
      const reason = errors.get(base.pathname.replace(/\/$/, '') + '/img/logo.png')
      warnings.push((reason || '项目徽标不可用') + '，使用原始标题')
    }
    const options = { ...data.materials, darkMode: Boolean(args.dark), fontPath }
    if (kind === 'pptr') {
      const { renderHeightPptr } = require('../../src/gen/gen_image_pptr')
      browser ??= await require('puppeteer-core').launch({
        executablePath: findBrowser(args.browser), headless: true,
        args: ['--disable-background-networking', '--disable-component-update', '--disable-sync'],
      })
      const result = await renderHeightPptr(ctx, data.result, {
        ...options, width: config.pptrWidth, deviceScaleFactor: config.pptrDeviceScaleFactor,
        imageType: 'png', quality: config.pptrQuality, cardColorMode: 'fixed',
      })
      return { png: Buffer.from(result, 'base64'), warnings }
    }
    const { renderHeightTakumi } = require('../../src/gen/gen_image_takumi')
    const png = await renderHeightTakumi(data.result, { ...options, width: config.takumiWidth })
    return { png, warnings }
  }
  return { render, close: () => browser?.close(), fontPath, backend: config.imageApiBaseUrl }
}

module.exports = { createRenderer, example }
