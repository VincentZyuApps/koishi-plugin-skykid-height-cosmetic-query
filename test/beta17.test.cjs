const test = require('node:test')
const assert = require('node:assert/strict')
const { App, Argv } = require('koishi')
require('./register-ts.cjs')
const { Config } = require('../src/config')
const { registerApiCommand } = require('../src/command/command_image_api')
const { resolveBackground } = require('../src/services/api/background')
const { buildHeightApiRenderOptions, buildHeightApiRenderUrl } = require('../src/services/api/render')
const { createDryRunHeightResult } = require('../src/mock')

const base = 'https://example.org/sky'
const config = Config({
  imageApiBaseUrl: base, imageApiPath: '/img/render?bg_id=22&gm=4',
  imageApiExtraQueryParams: 'bg=foo&bg_color=blue&bg_index=18&title_txt=测试',
  enableQuote: false, sendRunningTip: false,
})

test('Koishi 正常解析背景长短选项和扫码链接', () => {
  const app = new App()
  let command
  registerApiCommand({ command(...args) { return command = app.command(...args) } }, config)
  for (const key of ['--bg-index', '--bg', '-b']) {
    const { options, args } = command.parse(Argv.parse('link ' + key + ' 37 -c pink'))
    assert.deepEqual(args, ['link'])
    assert.deepEqual(options, { bgIndex: '37', bgColor: 'pink' })
  }
  assert.equal(command.parse(Argv.parse('--bg-color 蓝色')).options.bgColor, '蓝色')
})

test('指定编号时忽略颜色，无选项和强制随机均不发选图请求', async () => {
  const calls = []
  const ctx = { http: { get: async (url, options) => {
    calls.push(url)
    assert.ok(options.timeout > 0 && options.timeout <= config.imageApiTimeoutMs)
    return { bg_index: 37 }
  } } }
  assert.equal(await resolveBackground(ctx, config), undefined)
  assert.equal(await resolveBackground(ctx, config, 'random', 'blue'), 'random')
  await assert.rejects(resolveBackground(ctx, config, '0', 'blue'), /正整数/)
  await assert.rejects(resolveBackground(ctx, config, ''), /正整数/)
  await assert.rejects(resolveBackground(ctx, config, undefined, ' '), /背景颜色/)
  assert.equal(await resolveBackground(ctx, config, '37', 'unknown'), 37)
  assert.deepEqual(calls, [base + '/api/v1/resolve-background?bg_index=37'])
})

test('本次选图覆盖路径和额外参数中的所有背景预设，保留其他参数及全局配置', () => {
  const options = buildHeightApiRenderOptions(config)
  const params = background => buildHeightApiRenderUrl(createDryRunHeightResult(), { ...options, background }).searchParams
  for (const selection of ['random', 37]) {
    const p = params(selection)
    for (const key of ['bg', 'bg_id', 'bg_color']) assert.equal(p.has(key), false)
    assert.equal(p.get('bg_index'), selection === 37 ? '37' : null)
    assert.equal(p.get('gm'), '4')
    assert.equal(p.get('title_txt'), '测试')
  }
  assert.equal(params().get('bg_index'), '18')
  assert.deepEqual(buildHeightApiRenderOptions(config), options)
})

test('QQ 直连和失败重发锁定同一次按色抽取的编号，错误在扫码前提示', async () => {
  let action, content, bad = false
  const calls = [], replies = []
  const ctx = {
    logger: { info() {}, warn() {} },
    command() { return { alias() {}, option() { return this }, action(fn) { action = fn } } },
    http: { get: async url => {
      calls.push(new URL(url))
      if (bad) throw Object.assign(Error('bad'), { response: { status: 422 } })
      return url.includes('resolve-background') ? { bg_index: 37 } : Buffer.from('ffd8ffd9', 'hex')
    } },
  }
  registerApiCommand(ctx, config)
  const session = {
    platform: 'qq', bot: {}, send: m => replies.push(m),
    qq: { sendMessage(_, msg) { content = msg.markdown.content; throw Error('rejected') } },
  }
  await action({ session, options: { dryRun: true, bgColor: '蓝色' } })
  assert.equal(calls.length, 2)
  assert.equal(calls[0].searchParams.get('bg_color'), '蓝色')
  assert.match(content, /bg_index=37/)
  assert.equal(calls[1].searchParams.get('bg_index'), '37')
  assert.equal(calls[1].searchParams.has('bg_color'), false)
  assert.equal(replies[0][0].type, 'img')
  bad = true
  await action({ session, options: { bgColor: 'bad' } })
  assert.match(replies[1], /没有匹配/)
  assert.equal(calls.length, 3)
})
