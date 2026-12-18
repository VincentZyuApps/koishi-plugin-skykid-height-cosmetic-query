// 在 Koishi 开发工作区运行 node --test test/beta9.test.cjs，无需 QQ 账号。
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const ts = require('typescript')
require.extensions['.ts'] = (mod, file) => {
  const compiled = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  })
  mod._compile(compiled.outputText, file)
}
const { Config } = require('../src/config')
const { createDryRunHeightResult } = require('../src/mock')
const { decodeSkyOfflineUrl } = require('../src/services/offline/decoder')
const { getHeightView, generateHeightText } = require('../src/gen/gen_text')
const { generateHeightForward } = require('../src/gen/gen_forward')
const { buildHeightApiRenderUrl, buildHeightApiRenderOptions } = require('../src/gen/gen_image_api')
const { generateQqMdStyle } = require('../src/gen/gen_qq_md_style')
const { generateQqMdTable } = require('../src/gen/gen_qq_md_table')
const { renderHeightPptr } = require('../src/gen/gen_image_pptr')
const { renderHeightTakumi } = require('../src/gen/gen_image_takumi')
const { resolveCosmeticIconUrl } = require('../src/qq/icon')
const { iconRequest, readIcon } = require('../src/qq/cache')
const { registerQQMarkdownImageServerRoute } = require('../src/qq/server')
const { buildHeightKeyboard } = require('../src/qq/keyboard')
const { sendQQMarkdown } = require('../src/qq/markdown')
const logger = { info() {}, warn() {} }
const defaults = Config({})
const base = 'https://example.org/sky'
const config = { ...defaults, imageApiBaseUrl: base, qqMarkdownEmbedApiImageProxy: false }
const mock = createDryRunHeightResult()

test('六种封面、API 和 QQ Markdown 默认开启，默认键盘跟随指令', () => {
  const covers = Object.keys(defaults).filter(k => k.endsWith('ShowApiCover'))
  assert.equal(covers.length, 6)
  for (const key of [...covers, 'enableApiCommand', 'enableQqMdTableCommand', 'enableQqMdStyleCommand',
    'qqMarkdownHelpCommand', 'qqMarkdownEmbedApiImage', 'qqMarkdownEmbedPptrImage', 'qqMarkdownEmbedTakumiImage',
    'qqMarkdownEmbedApiImageProxy', 'qqMdCosmeticIconCacheEnabled']) assert.equal(defaults[key], true, key)
  assert.equal(defaults.qqMarkdownImageMaxFiles, 50)
  assert.equal(defaults.qqMdCosmeticIconCacheTtlMinutes, 1440)
  const keyboard = buildHeightKeyboard({ ...config, enableApiCommand: false, textCommandSuffix: '文字' })
  assert.doesNotMatch(JSON.stringify(keyboard), /\.api"/)
  assert.match(JSON.stringify(keyboard), /\.文字"/)
})

test('扫码查名失败仍能用数字 ID 出图，正确处理空槽和有符号 ID', async () => {
  const data = Buffer.from(JSON.stringify({ h: 0.6, s: 0, b: [-1180077310], fc: [3599986885], ht: [0] }))
  const payload = Buffer.concat([Buffer.from([0xf0, data.length - 15]), data]).toString('base64url')
  const ctx = { logger, http: { post: async () => { throw Error('offline') } } }
  const result = await decodeSkyOfflineUrl(ctx, config, 'https://sky.thatg.co/o=' + payload)
  assert.deepEqual(result.data.outfitIds, { body: '3114889986', face: '3599986885', hat: '0' })
  assert.equal(result.data.outfit.body, 'ID 3114889986')
  assert.equal(result.data.outfit.hat, '未穿戴')
  assert.doesNotMatch(generateHeightText(result), /action=delete/)
  const url = buildHeightApiRenderUrl(result, buildHeightApiRenderOptions(config))
  assert.equal(url.pathname, '/sky/img/render')
  assert.equal(url.searchParams.get('body_id'), '3114889986')
  assert.equal(url.searchParams.get('hat_id'), '0')
  assert.equal(url.searchParams.has('body_name'), false)
})

test('身份与十个部位分开，普通转发封面在前，Puppeteer 和 Takumi 能渲染', async () => {
  assert.equal(getHeightView(mock).outfitRows.length, 10)
  assert.match(generateHeightText(mock), /紧身棉裤/)
  const forward = generateHeightForward(mock, '', 'data:image/jpeg;base64,ABCD')
  assert.ok(forward.indexOf('<img') < forward.indexOf(mock.code))
  assert.equal(forward.split(mock.code).length, 2)
  let html = ''
  const page = { setContent: async s => { html = s }, setViewport() {}, waitForSelector() {},
    evaluate: async () => 1000, screenshot() { return '' }, close() {} }
  await renderHeightPptr({ puppeteer: { page: () => page } }, mock, { width: 900, imageType: 'png' })
  assert.equal(html.split(mock.code).length, 2)
  assert.match(html, /10 项/)
  const png = await renderHeightTakumi(mock, { width: 900, darkMode: false })
  assert.equal(png.readUInt32BE(0), 0x89504e47)
})

test('两个 Markdown 直连使用完整 ID，中文只展示，纯名输入不会生成图标 URL', async () => {
  const direct = { ...config, qqMdStyleShowApiCover: false, qqMdTableShowApiCover: false }
  for (const render of [generateQqMdStyle, generateQqMdTable]) {
    const md = await render({}, direct, mock)
    assert.ok(md.includes(base + '/img/cosmetic/body/3114889986?size=small'))
    assert.match(md, /紧身棉裤/)
    assert.equal((md.match(/img\/cosmetic\//g) || []).length, 10)
  }
  assert.equal(await resolveCosmeticIconUrl({}, config, 'body', '紧身棉裤'), '')
  assert.equal(iconRequest(config, '../', '1', 'small'), null)
  assert.equal(iconRequest(config, 'body', '1', '../'), null)
  assert.notEqual(iconRequest(config, 'body', '1', 'small').filename, iconRequest(config, 'feet', '1', 'small').filename)
})

test('server 缓存支持合并并发、过期、零 TTL、关闭和缺图不落盘', async t => {
  const baseDir = fs.mkdtempSync(path.join(os.tmpdir(), 'icon-test-'))
  t.after(() => fs.rmSync(baseDir, { recursive: true, force: true }))
  let calls = 0, status = 'ok'
  const ctx = { baseDir, logger, http: async () => {
    calls++
    return { data: Buffer.from('89504e470d0a1a0a', 'hex'), headers: new Headers({ 'x-outfit-status': status }) }
  } }
  const request = iconRequest(config, 'body', '956064331', 'small')
  const run = options => readIcon(ctx, { ...defaults, ...options }, request)
  await Promise.all([run(), run(), run()])
  assert.equal(calls, 1)
  const file = path.join(baseDir, 'cache/skykid-height-cosmetic-query/icons', request.filename)
  fs.utimesSync(file, 1, 1)
  await run({ qqMdCosmeticIconCacheTtlMinutes: 0 })
  assert.equal(calls, 1)
  await run()
  assert.equal(calls, 2)
  fs.unlinkSync(file)
  assert.equal((await run({ qqMdCosmeticIconCacheEnabled: false })).maxAge, 0)
  assert.ok(!fs.existsSync(file))
  status = 'missing'
  assert.equal((await run()).maxAge, 0)
  assert.ok(!fs.existsSync(file))
  const routes = {}
  ctx.server = { get: (p, handler) => { routes[p] = handler }, config: { selfUrl: 'https://example.org' } }
  const off = { ...defaults, qqMdCosmeticIconCacheEnabled: false }
  registerQQMarkdownImageServerRoute(ctx, off)
  await resolveCosmeticIconUrl(ctx, off, 'body', '956064331')
  assert.equal(calls, 4)
  const koa = { params: { item: 'body', id: '956064331' }, query: {}, set(k, v) { this[k] = v } }
  await routes['/skykid-height-cosmetic-query/icon/:item/:id'](koa)
  assert.equal(calls, 5)
  assert.equal(koa['Cache-Control'], 'no-store')
})

test('原生 Markdown 不附加普通文字，键盘保持 QQ 要求的包装', async () => {
  let sent
  const keyboard = buildHeightKeyboard(config)
  await sendQQMarkdown({ bot: {}, qq: { sendMessage: (_, data) => { sent = data } } }, 'hi', keyboard, true)
  assert.deepEqual(sent, { msg_type: 2, markdown: { content: 'hi' }, keyboard: { content: keyboard } })
})
