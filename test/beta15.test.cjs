const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { Jimp } = require('jimp')
require('./register-ts.cjs')
const { Config } = require('../src/config')
const { requestApi } = require('../src/services/api/client')
const { loadRenderMaterials } = require('../src/services/api/icon')
const { renderFastapiCover, renderHeightApi } = require('../src/services/api/render')
const { resolveOutfitNames } = require('../src/services/api/outfits')
const { createDryRunHeightResult } = require('../src/mock')
const { generateQqMdStyle } = require('../src/gen/gen_qq_md_style')
const { generateQqMdTable } = require('../src/gen/gen_qq_md_table')
const { registerQQMarkdownImageServerRoute } = require('../src/qq/server')
const { resolveMarkdownApiImage } = require('../src/qq/cover')
const { localImageReply } = require('../src/command/local_image')
const { registerApiCommand } = require('../src/command/command_image_api')
const logger = { info() {}, warn() {} }
const api = 'https://api.example.org/sky'
const result = createDryRunHeightResult()
const jpeg = Buffer.from('ffd8ffd9', 'hex')
const png = size => new Jimp({ width: size, height: size, color: 0xff2200ff }).getBuffer('image/png')

test('本地渲染只弱化空槽名，已有 ID 时按部位判定，未知和无面保留原样', () => {
  const { getHeightView, emptyOutfitColor } = require('../src/gen/gen_text')
  const sample = createDryRunHeightResult()
  const { outfits } = getHeightView(sample)
  assert.deepEqual(outfits.filter(item => item.empty).map(item => item.slot), ['neck', 'feet', 'face'])
  sample.data.outfitIds = { mask: '4267756678', body: '3599986885', hair: '1740771042', neck: '0' }
  sample.data.outfit = { body: '未知装扮', mask: '无面', hair: '光头', feet: '未穿戴', neck: '未穿戴' }
  const changed = getHeightView(sample).outfits
  assert.deepEqual(changed.filter(item => item.empty).map(item => item.slot), ['neck', 'feet'])
  assert.notEqual(emptyOutfitColor(true), emptyOutfitColor(false))
})

test('两个托管单选框各自独立，旧配置不影响默认值', () => {
  const cfg = Config({ imageApiTimeout: 60, qqMarkdownEmbedApiImageProxy: true, qqMarkdownImageStorageMode: 'assets' })
  assert.equal(cfg.imageApiTimeoutMs, 9999)
  assert.equal(cfg.qqMarkdownApiImageStorageMode, 'origin')
  assert.equal(cfg.qqMarkdownLocalImageStorageMode, 'server')
  assert.throws(() => Config({ qqMarkdownLocalImageStorageMode: 'origin' }))
  const options = Object.values(JSON.parse(JSON.stringify(Config)).refs).flatMap(item => Object.keys(item.dict || {}))
  assert.deepEqual(options.filter(key => /^imageApiTimeout/.test(key)), ['imageApiTimeoutMs'])
  assert.ok(!options.includes('qqMarkdownImageStorageMode') && !options.includes('qqMarkdownEmbedApiImageProxy'))
})

test('封面快速失败可重试，等待间隔扣减预算，格式错误和 404 不重试', async () => {
  const cfg = Config({ imageApiTimeoutMs: 2400 })
  const budgets = []
  const ctx = { logger, http: { get: async (_, opt) => {
    budgets.push(opt.timeout)
    if (budgets.length < 3) throw Object.assign(Error('temporary'), { response: { status: 503 } })
    return jpeg
  } } }
  assert.deepEqual(await renderFastapiCover(ctx, cfg, result), jpeg)
  assert.equal(budgets.length, 3)
  assert.ok(budgets[0] <= 2400 && budgets[1] < budgets[0] - 150 && budgets[2] < budgets[1] - 150)
  let calls = 0
  ctx.http.get = async () => { calls++; throw Object.assign(Error('missing'), { response: { status: 404 } }) }
  assert.equal(await renderFastapiCover(ctx, cfg, result), null)
  ctx.http.get = async () => { calls++; return Buffer.from('<html>') }
  assert.equal(await renderFastapiCover(ctx, cfg, result), null)
  assert.equal(calls, 2)
})

test('卡住的请求到期中止，剩余时间不足时不等待下一轮', async () => {
  let calls = 0, signal
  const cfg = { imageApiTimeoutMs: 75 }
  await assert.rejects(requestApi(cfg, options => {
    calls++
    signal = options.signal
    return new Promise(() => {})
  }, 2), /75 ms/)
  assert.ok(signal.aborted)
  await assert.rejects(requestApi(cfg, async () => { calls++; throw Error('failed') }, 2), /failed/)
  assert.equal(calls, 2)
})

test('查名、主图、封面、Logo 和图标使用同一超时配置，渲染素材合并并发且不依赖托管服务', async () => {
  const config = Config({ imageApiBaseUrl: api, imageApiTimeoutMs: 4321, qqMarkdownApiImageStorageMode: 'assets' })
  const requests = []
  const logo = await png(192), icon = await png(48)
  const http = async (url, opt) => {
    requests.push([url, opt])
    return { data: icon, headers: new Headers({ 'x-outfit-status': url.includes('/mask/') ? 'missing' : 'ok' }) }
  }
  http.get = async (url, opt) => { requests.push([url, opt]); return url.endsWith('logo.png') ? logo : jpeg }
  http.post = async (url, _, opt) => { requests.push([url, opt]); return { code: 200, data: { body: '测试' } } }
  const ctx = { http, logger }
  const ids = { body: '123', mask: '123', hair: '无编号' }
  const load = () => loadRenderMaterials(ctx, config, ids)
  const [a, b] = await Promise.all([load(), load()])
  assert.deepEqual(a, { logo, icons: { body: icon } })
  assert.deepEqual(a, b)
  assert.equal((await resolveOutfitNames(ctx, config, { body: '123' })).body, '测试')
  await renderFastapiCover(ctx, config, result)
  await renderHeightApi(ctx, config, result)
  assert.equal(requests.length, 6)
  for (const [url, opt] of requests) {
    assert.ok(url.startsWith(api + '/'))
    assert.ok(opt.timeout > 4000 && opt.timeout <= 4321 && opt.signal instanceof AbortSignal)
  }
})

test('origin 直接生成主图、封面、标题与十个图标的 URL，尺寸按最终参数计算', async () => {
  const cfg = Config({ imageApiBaseUrl: api, imageApiExtraQueryParams: 'bg_x=1500&bg_y=500' })
  let count = 0
  const http = () => { count++; throw Error('unexpected request') }
  http.get = http
  const ctx = { logger, http }
  const image = await resolveMarkdownApiImage(ctx, cfg, result, http)
  assert.equal(image.width, 900)
  assert.equal(image.height, 300)
  for (const generate of [generateQqMdStyle, generateQqMdTable]) {
    const md = await generate(ctx, cfg, result)
    assert.ok(md.includes(image.url) && md.includes(api + '/img/logo.png'))
    assert.equal(md.split(api + '/img/cosmetic/').length, 11)
  }
  assert.equal(count, 0)
})

test('六组托管组合分别处理本地成品和封面，仅按需注册路由', async t => {
  const baseDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sky-modes-'))
  t.after(() => fs.rmSync(baseDir, { recursive: true, force: true }))
  const origins = { origin: api, server: 'https://host.example.org', assets: 'https://assets.example.org' }
  const logo = await png(192)
  const sample = { ...result, data: { ...result.data, outfitIds: {} } }
  for (const backend of ['origin', 'server', 'assets']) for (const local of ['server', 'assets']) {
    const config = Config({
      imageApiBaseUrl: api, qqMarkdownApiImageStorageMode: backend, qqMarkdownLocalImageStorageMode: local,
    })
    let content, downloads = 0
    const routes = []
    const ctx = {
      baseDir, logger,
      server: { config: { selfUrl: origins.server }, get: p => routes.push(p) },
      assets: { upload: async (_, name) => origins.assets + '/' + name },
      http: { get: async url => { if (url.endsWith('logo.png')) return logo; downloads++; return jpeg } },
    }
    registerQQMarkdownImageServerRoute(ctx, config)
    assert.equal(routes.length, backend === 'server' ? 3 : local === 'server' ? 1 : 0)
    const session = { platform: 'qq', bot: {}, qq: { sendMessage: (_, msg) => { content = msg.markdown.content } } }
    const reply = await localImageReply(ctx, config, session, sample, {
      kind: 'takumi', imageType: 'png', showCover: true, embed: true, width: 880, appendButton: false,
      render: async materials => { assert.deepEqual(materials.logo, logo); return logo },
    })
    assert.equal(reply, undefined)
    const images = content.split('\n').filter(line => line.startsWith('!['))
    assert.equal(images.length, 2)
    assert.ok(images[0].includes(origins[backend] + '/'))
    assert.ok(images[1].includes(origins[local] + '/'))
    assert.equal(downloads, backend === 'origin' ? 0 : 1)
  }
})

test('QQ 发送失败时复用主图，下载失败不再获取第二遍', async () => {
  let action, downloads = 0, fail = false
  const ctx = {
    logger,
    command() { return { alias() {}, option() { return this }, action(fn) { action = fn } } },
    http: { get: async () => { downloads++; if (fail) throw Error('offline'); return jpeg } },
    assets: { upload: async () => 'https://example.org/main.jpeg' },
  }
  const config = Config({ qqMarkdownApiImageStorageMode: 'assets', enableQuote: false, sendRunningTip: false })
  registerApiCommand(ctx, config)
  const replies = []
  const session = { platform: 'qq', bot: {}, send: m => replies.push(m), qq: { sendMessage() { throw Error('rejected') } } }
  await action({ session, options: { dryRun: true } })
  assert.equal(downloads, 1)
  assert.equal(replies[0][0].type, 'img')
  fail = true
  await action({ session, options: { dryRun: true } })
  assert.equal(downloads, 2)
  assert.match(String(replies[1]), /offline/)
})
