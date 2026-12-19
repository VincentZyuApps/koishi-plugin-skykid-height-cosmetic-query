const test = require('node:test')
const assert = require('node:assert/strict')
const { h } = require('koishi')
const { Jimp } = require('jimp')
require('./register-ts.cjs')
const { Config } = require('../src/config')
const { registerTextCommand } = require('../src/command/command_text')
const { registerForwardCommand } = require('../src/command/command_forward')
const { generateHeightForward } = require('../src/gen/gen_forward')
const { createDryRunHeightResult } = require('../src/mock')

const png = size => new Jimp({ width: size, height: size, color: 0x145580ff }).getBuffer('image/png')
const logo = png(192)
const icon = png(48)
const jpeg = Buffer.from('ffd8ffd9', 'hex')
const commands = { text: registerTextCommand, forward: registerForwardCommand }
const images = value => h.select(h.normalize(value), 'img')
const text = value => h.select(h.normalize(value), 'text').map(el => el.attrs.content).join('')

async function run(mode, overrides = {}, { fail = () => false, qq } = {}) {
  const calls = []
  const replies = []
  const config = Config({
    imageApiBaseUrl: 'https://example.org/sky', enableQuote: false, sendRunningTip: false, ...overrides,
  })
  const request = async url => {
    const path = new URL(url).pathname
    calls.push(path)
    if (fail(path)) throw Object.assign(Error('not found'), { status: 404 })
    return path.endsWith('/img/render') ? jpeg : path.endsWith('/logo.png') ? logo : icon
  }
  const http = Object.assign(async url => ({ data: await request(url), headers: new Headers() }), { get: request })
  let action
  commands[mode]({
    http, logger: { info() {}, warn() {} },
    command() { return { alias() {}, option() { return this }, action(fn) { action = fn } } },
  }, config)
  const session = { platform: qq ? 'qq' : 'onebot', bot: {}, qq, send: msg => replies.push(msg) }
  await action({ session, options: { dryRun: true } })
  assert.ok(replies.length <= 1)
  return { msg: replies[0], calls }
}

for (const mode of Object.keys(commands)) {
  test(mode + ' 默认封面在前，正文带徽标和逐件图标，保留中文名和空槽', async () => {
    const { msg, calls } = await run(mode)
    const imgs = images(msg)
    assert.equal(imgs.length, 12)
    assert.match(imgs[0].attrs.src, /^data:image\/jpeg;/)
    assert.equal(calls.filter(path => path.includes('/img/cosmetic/')).length, 10)
    assert.ok(calls.includes('/sky/img/cosmetic/body/3114889986'))
    assert.ok(calls.includes('/sky/img/logo.png'))
    const badge = await Jimp.read(Buffer.from(imgs[1].attrs.src.split(',')[1], 'base64'))
    assert.deepEqual([badge.width, badge.height], [48, 48])
    if (mode === 'forward') {
      assert.equal(msg.attrs.forward, true)
      assert.deepEqual(msg.children.map(node => images(node).length), [1, 1, 0, 10, 0, 0])
    }
    assert.match(text(msg), /光崽身高装扮查询[\s\S]*裤子：音韵季紧身棉裤[\s\S]*项链：未穿戴[\s\S]*角饰：烟花节耳坠/)
    assert.doesNotMatch(text(msg), /🏷️/)
  })

  test(mode + ' 封面和一件单品失败，其余素材仍能使用', async () => {
    const { msg } = await run(mode, {}, { fail: path => path.endsWith('/render') || path.includes('/mask/') })
    assert.equal(images(msg).length, 10)
    assert.match(text(msg), /🏷️ 面具：常驻矮人面具/)
    assert.match(text(msg), /光崽身高装扮查询/)
  })

  test(mode + ' 封面与正文图片可独立关闭，均关闭时不请求图片', async () => {
    const noCover = { [mode + 'ShowApiCover']: false }
    const noInline = { [mode + 'ShowInlineImages']: false }
    assert.equal(images((await run(mode, noCover)).msg).length, 11)
    assert.equal(images((await run(mode, noInline)).msg).length, 1)
    const { msg, calls } = await run(mode, { ...noCover, ...noInline })
    assert.deepEqual(calls, [])
    assert.equal(images(msg).length, 0)
    assert.match(text(msg), /🏷️ 裤子：音韵季紧身棉裤/)
  })
}

test('text 仅限制正文，不截断图片或留下多余图标', async () => {
  const { msg } = await run('text', { textMaxLength: 200 })
  assert.equal(images(msg).length, 2)
  assert.ok(text(msg).length <= 200)
  assert.match(text(msg), /假数据测试模式/)
})

test('forward 把名称和反馈中的标签当作普通文字', () => {
  const result = createDryRunHeightResult()
  result.data.outfit.mask = 'a & <img src="example"/>'
  const msg = generateHeightForward(result, '<at id="all"/>')
  assert.equal(images(msg).length, 0)
  assert.equal(h.select([msg], 'at').length, 0)
  assert.ok(text(msg).includes(result.data.outfit.mask))
})

test('官方 QQ text 直连时用单条 Markdown，拒绝后回退普通封面和文字', async () => {
  let content
  const qq = { sendMessage(_, payload) { content = payload.markdown.content } }
  const { msg, calls } = await run('text', {}, { qq })
  assert.equal(msg, undefined)
  assert.deepEqual(calls, [])
  assert.match(content, /^!\[封面/)
  assert.ok(content.includes('/sky/img/logo.png'))
  assert.equal(content.split('/sky/img/cosmetic/').length, 11)
  assert.ok(content.includes('裤子：音韵季紧身棉裤'))
  qq.sendMessage = () => { throw Error('rejected') }
  const fallback = await run('text', {}, { qq })
  assert.deepEqual(fallback.calls, ['/sky/img/render'])
  assert.equal(images(fallback.msg).length, 1)
  assert.match(text(fallback.msg), /裤子：音韵季紧身棉裤/)
})
