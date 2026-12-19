// node --test test/*.test.cjs，无需联网或 QQ 账号。
const test = require('node:test')
const assert = require('node:assert/strict')
const { Jimp } = require('jimp')
require('./register-ts.cjs')
const { Config } = require('../src/config')
const { createDryRunHeightResult } = require('../src/mock')
const { loadProjectLogo } = require('../src/services/api/logo')
const { generateQqMdStyle } = require('../src/gen/gen_qq_md_style')
const { generateQqMdTable } = require('../src/gen/gen_qq_md_table')
const { renderHeightPptr } = require('../src/gen/gen_image_pptr')
const { renderHeightTakumi } = require('../src/gen/gen_image_takumi')
const { PROJECT_LOGO_ROUTE, registerQQMarkdownImageServerRoute } = require('../src/qq/server')
const { markdownQueryTitle } = require('../src/qq/logo')

const base = 'https://example.org/sky'
const config = {
  ...Config({}), imageApiBaseUrl: base + '/', qqMdStyleShowApiCover: false, qqMdTableShowApiCover: false,
  qqMdStyleShowCosmeticIcon: false, qqMdTableShowCosmeticIcon: false,
}
const mock = createDryRunHeightResult()
const original = '# 🌌 光崽身高装扮查询'
const logger = { info() {} }
const badge = url => '# ![光崽 #36px #36px](' + url + ') 光崽身高装扮查询'
const png = new Jimp({ width: 192, height: 192, color: 0xff2200ff }).getBuffer('image/png')

test('合并并发，按实例和后端地址隔离，过期后不展示旧图', async t => {
  const opt = { ...config }
  let calls = 0
  const ctx = { logger, http: { get: async (url, options) => {
    calls++
    assert.equal(url, opt.imageApiBaseUrl.replace(/\/+$/, '') + '/img/logo.png')
    assert.ok(options.timeout > 9900 && options.timeout <= 9999)
    return png
  } } }
  const [first, second] = await Promise.all([loadProjectLogo(ctx, opt), loadProjectLogo(ctx, opt)])
  assert.equal(first.buffer.length, (await png).length)
  assert.equal(second, first)
  assert.equal(await loadProjectLogo(ctx, opt), first)
  assert.equal(calls, 1)
  assert.notEqual(await loadProjectLogo(ctx, { ...opt }), first)
  opt.imageApiBaseUrl = 'https://other.example.org/'
  assert.equal((await loadProjectLogo(ctx, opt)).url, 'https://other.example.org/img/logo.png')
  assert.equal(calls, 3)
  const later = Date.now() + 31 * 60_000
  t.mock.method(Date, 'now', () => later)
  ctx.http.get = async () => { calls++; throw Error('timeout') }
  assert.equal(await loadProjectLogo(ctx, opt), undefined)
  assert.equal(calls, 4)
})

test('直连标题保留路径前缀，关闭单品和封面时也只出现一次', async () => {
  const ctx = { logger, http: { get: () => png } }
  const opt = { ...config, qqMarkdownApiImageStorageMode: 'origin' }
  for (const render of [generateQqMdStyle, generateQqMdTable]) {
    const md = await render(ctx, opt, mock)
    assert.equal(md.split('\n')[0], badge(base + '/img/logo.png'))
    assert.equal(md.match(/!\[/g).length, 1)
    assert.match(md, /紧身棉裤/)
  }
})

test('旧版、超时、错误页、损坏或尺寸不符的 PNG 均保留原有 Markdown 标题', async () => {
  const tiny = await new Jimp({ width: 24, height: 24 }).getBuffer('image/png')
  for (const bytes of [null, Buffer.from('<html>'), tiny, (await png).subarray(0, 50)]) {
    const ctx = { logger, server: { config: { selfUrl: 'https://cdn.example.org' } }, http: { get: async () => { if (!bytes) throw Error('404'); return bytes } } }
    for (const render of [generateQqMdStyle, generateQqMdTable]) {
      const md = await render(ctx, { ...config, qqMarkdownApiImageStorageMode: 'server' }, mock)
      assert.equal(md.split('\n')[0], original)
      assert.match(md, /紧身棉裤/)
    }
  }
})

test('server 的固定 URL 不落盘，关闭中转时不注册，后端不可用时不缓存错误', async () => {
  const routes = {}
  const ctx = { logger, http: { get: () => png }, server: {
    get: (path, handle) => { routes[path] = handle }, config: { selfUrl: 'https://public.example.org/' },
  } }
  const opt = { ...config, qqMarkdownApiImageStorageMode: 'server' }
  registerQQMarkdownImageServerRoute(ctx, { ...opt, qqMarkdownApiImageStorageMode: 'origin' })
  assert.equal(routes[PROJECT_LOGO_ROUTE], undefined)
  registerQQMarkdownImageServerRoute(ctx, opt)
  assert.equal(await markdownQueryTitle(ctx, opt), badge('https://public.example.org' + PROJECT_LOGO_ROUTE))
  const koa = { set(k, v) { this[k] = v } }
  await routes[PROJECT_LOGO_ROUTE](koa)
  assert.equal(koa.type, 'image/png')
  assert.deepEqual(koa.body, await png)
  assert.equal(koa['Cache-Control'], 'public, max-age=60')
  opt.imageApiBaseUrl = 'https://offline.example.org'
  ctx.http.get = async () => { throw Error('timeout') }
  await routes[PROJECT_LOGO_ROUTE](koa)
  assert.equal(koa.status, 502)
  assert.equal(koa['Cache-Control'], 'no-store')
  assert.equal(await markdownQueryTitle(ctx, opt), original)
})

test('assets 只上传一次，上传失败和服务缺失时使用原始标题', async () => {
  const opt = { ...config, qqMarkdownApiImageStorageMode: 'assets' }
  const ctx = { logger, http: { get: () => png } }
  assert.equal(await markdownQueryTitle(ctx, opt), original)
  let calls = 0
  const url = 'https://cdn.example.org/badge.png'
  ctx.assets = { upload: async data => {
    calls++
    assert.ok(data.startsWith('data:image/png;base64,'))
    return url
  } }
  assert.deepEqual(await Promise.all([markdownQueryTitle(ctx, opt), markdownQueryTitle(ctx, opt)]), [badge(url), badge(url)])
  assert.equal(calls, 1)
  ctx.assets.upload = async () => { throw Error('upload failed') }
  assert.equal(await markdownQueryTitle(ctx, { ...opt }), original)
})

test('assets 上传卡住时保留文字标题，下次请求允许重试', { timeout: 5000 }, async () => {
  const opt = { ...config, qqMarkdownApiImageStorageMode: 'assets' }
  const ctx = { logger, http: { get: () => png }, assets: { upload: () => new Promise(() => {}) } }
  assert.equal(await markdownQueryTitle(ctx, opt), original)
  const url = 'https://cdn.example.org/recovered.png'
  ctx.assets.upload = async () => url
  assert.equal(await markdownQueryTitle(ctx, opt), badge(url))
})

test('两种本地出图使用内嵌 PNG，缺图时 Puppeteer 保留 SKY，Takumi 保留原尺寸', async () => {
  let html
  const page = { setContent: async value => { html = value }, setViewport() {}, waitForSelector() {},
    evaluate: async () => 1000, screenshot() { return '' }, close() {} }
  const ctx = { puppeteer: { page: () => page } }
  const options = { width: 480, imageType: 'png', darkMode: true }
  await renderHeightPptr(ctx, mock, options)
  assert.ok(html.includes('class="brand-badge">SKY<'))
  const fallback = await Jimp.read(await renderHeightTakumi(mock, options))
  const logo = await png
  await renderHeightPptr(ctx, mock, { ...options, logo })
  assert.ok(html.includes('src="data:image/png;base64,' + logo.toString('base64')))
  const output = await Jimp.read(await renderHeightTakumi(mock, { ...options, logo }))
  assert.equal(output.width, fallback.width)
  assert.equal(output.height, fallback.height)
  assert.ok(output.bitmap.data.includes(Buffer.from('ff2200ff'.repeat(20), 'hex')))
})
