const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const http = require('node:http')
const { Jimp } = require('jimp')
const { generate, options } = require('../scripts/preview.cjs')
const { readBatch, replace, docs, output, filename, batchId, manual, modes } = require('../scripts/preview/files.cjs')
const { createRenderer, example, renderThemes } = require('../scripts/preview/render.cjs')

const makePng = color => new Jimp({ width: 30, height: 20, color }).getBuffer('image/png')

test('Puppeteer 装扮名左对齐，长名称不再均分两行', async () => {
  const { renderHeightPptr } = require('../src/gen/gen_image_pptr')
  let html
  const page = { setContent(value) { html = value }, setViewport() {}, waitForSelector() {},
    evaluate: () => 1000, screenshot: () => '', close() {} }
  await renderHeightPptr({ puppeteer: { page: () => page } }, example('live', '3'), { width: 880, imageType: 'png' })
  const rule = html.match(/\.gear-value\{([^}]+)\}/)[1]
  assert.match(rule, /text-align:\s*left/)
  assert.doesNotMatch(rule, /balance|nowrap/)
  assert.match(html, /我的世界村民方块面具/)
})

test('Takumi 窄图遇到长名称时向下扩展，连续英文也能换行', async t => {
  const { renderHeightTakumi } = require('../src/gen/gen_image_takumi')
  const { fontPath } = createRenderer({ preset: '3' })
  if (!fs.existsSync(fontPath)) return t.skip('需要工作区的霞鹜文楷字体')
  const sample = example('live', '3')
  const opts = { width: 480, fontPath, darkMode: false, icons: { mask: await makePng(0x159cc4ff) } }
  const render = async () => Jimp.read(await renderHeightTakumi(sample, opts))
  const normal = await render()
  sample.data.outfit.mask = 'SkyCosmetic'.repeat(12)
  const long = await render()
  assert.equal(long.width, normal.width)
  assert.ok(long.height > normal.height)
})

test('本地预览默认左浅右深，保留两侧原尺寸，单主题只渲染一次', async () => {
  const day = await makePng(0xf0f7ffff)
  const night = await makePng(0x12213aff)
  const calls = []
  const render = async dark => { calls.push(dark); return dark ? night : day }
  const pair = await Jimp.read(await renderThemes(options([]).theme, render))
  assert.deepEqual([pair.width, pair.height], [60, 20])
  for (const x of [0, 29]) assert.equal(pair.getPixelColor(x, 19), 0xf0f7ffff)
  for (const x of [30, 59]) assert.equal(pair.getPixelColor(x, 0), 0x12213aff)
  assert.deepEqual(calls, [false, true])
  assert.equal(await renderThemes(options(['--light']).theme, render), day)
  assert.equal(await renderThemes(options(['--dark']).theme, render), night)
  assert.deepEqual(calls, [false, true, false, true])
  assert.throws(() => options(['--light', '--dark']), /请省略/)
})

test('夜间渲染失败或两图尺寸不一致时，不输出半张预览', async () => {
  const day = await makePng(0xffffffff)
  await assert.rejects(renderThemes('both', async dark => {
    if (dark) throw Error('night failed')
    return day
  }), /night failed/)
  const small = await new Jimp({ width: 29, height: 20 }).getBuffer('image/png')
  await assert.rejects(renderThemes('both', async dark => dark ? small : day), /尺寸不一致/)
})

async function sandbox(t) {
  // 此处的 docs 只位于本次测试专属的临时目录。
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sky-preview-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  const before = await makePng(0xffab32ff)
  const after = await makePng(0x0bbffbff)
  const target = file => path.join(dir, docs, file)
  for (const mode of modes) {
    fs.mkdirSync(target(mode), { recursive: true })
    for (const kind of ['pptr', 'takumi', 'api', ...manual]) fs.writeFileSync(target(filename(mode, kind)), before)
  }
  const renderer = { fontPath: path.join(dir, 'test.ttf'), backend: 'local', render: async () => ({ png: after, warnings: [] }) }
  const logs = []
  for (const key of ['log', 'warn', 'error']) t.mock.method(console, key, (...msg) => logs.push(msg.join(' ')))
  return { dir, renderer, before, after, target, logs }
}

test('三种原生图各两张，八个消息截图仅打印提醒，生成前后正式目录一致', async t => {
  const { dir, renderer, target, before, logs } = await sandbox(t)
  const batch = await generate(dir, options([]), renderer)
  assert.equal(batch.theme, 'both')
  assert.equal(batch.images.length, 6)
  assert.equal(readBatch(dir).id, batch.id)
  assert.match(logs.join('\n'), /成功 6\/6/)
  for (const mode of modes) {
    for (const kind of ['pptr', 'takumi', 'api', ...manual]) {
      const file = filename(mode, kind)
      assert.deepEqual(fs.readFileSync(target(file)), before)
      if (manual.includes(kind)) {
        assert.equal(fs.existsSync(path.join(dir, output, file)), false)
        assert.ok(logs.some(line => line.includes(file)))
      }
    }
  }
  assert.throws(() => options(['--renderer', 'text']))
  assert.throws(() => options(['--preset', '4']))
  assert.equal(example('live', '1').data.uuid, '已隐藏')
  assert.equal(example('live', '2').data.outfitIds.body, '3359163064')
  assert.equal(example('live', '3').data.outfitIds.body, '1796000040')
})

test('API 返回 503 时报告失败文件，继续下一组，拒绝写回', async t => {
  const { dir, logs, renderer } = await sandbox(t)
  const server = http.createServer((req, res) => { res.writeHead(503); res.end() })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  const args = options(['--base-url', 'http://127.0.0.1:' + server.address().port])
  const api = createRenderer(args)
  const batch = await generate(dir, args, {
    ...api, render: (mode, kind) => kind === 'api' ? api.render(mode, kind) : renderer.render(),
  })
  assert.equal(batch.state, 'failed')
  assert.match(logs.join('\n'), /成功 4\/6 · 失败 2/)
  for (const mode of modes) assert.ok(logs.some(line => line.includes(filename(mode, 'api')) && line.includes('HTTP 503')))
  assert.throws(() => readBatch(dir), /不完整/)
})

test('只接受已审核批次，任一图被修改都阻止整批替换', async t => {
  const { dir, renderer, before, after, target } = await sandbox(t)
  const batch = await generate(dir, options(['--renderer', 'pptr']), renderer)
  await assert.rejects(replace(dir, batch, 'bad'), /确认/)
  const [one, two] = batch.images
  const source = path.join(dir, output, two.file)
  fs.writeFileSync(source, before)
  await assert.rejects(replace(dir, batch, batch.id), /有变化/)
  assert.deepEqual(fs.readFileSync(target(one.file)), before)
  fs.writeFileSync(source, after)
  fs.writeFileSync(target(two.file), after)
  await assert.rejects(replace(dir, batch, batch.id), /有变化/)
  fs.writeFileSync(target(two.file), before)
  assert.equal(await replace(dir, batch, batch.id), 2)
  assert.deepEqual(fs.readFileSync(target(one.file)), after)
  assert.deepEqual(fs.readFileSync(path.join(dir, 'temp/preview-backups', batch.id, one.file)), before)
  assert.deepEqual(fs.readFileSync(target(filename('live', 'text'))), before)
})

test('即便清单摘要匹配也禁止写入手工截图或其他路径', async t => {
  const { dir, renderer } = await sandbox(t)
  const batch = await generate(dir, options(['--mode', 'live']), renderer)
  delete batch.id
  for (const file of [filename('live', 'forward'), '../other.png']) {
    batch.images[0].file = file
    fs.writeFileSync(path.join(dir, output, 'manifest.json'), JSON.stringify({ id: batchId(batch), ...batch }))
    assert.throws(() => readBatch(dir), /原生预览/)
  }
})
