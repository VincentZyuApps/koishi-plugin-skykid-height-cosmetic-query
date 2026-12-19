const test = require('node:test')
const assert = require('node:assert/strict')
require('./register-ts.cjs')
const { Config } = require('../src/config')
const { resolveQueryTargetCode } = require('../src/command/common')
const { normalizeFriendCode, queryHeight } = require('../src/query')
const { usage } = require('../src/usage')

async function prompt(reply, overrides = {}) {
  const config = { ...Config({}), ...overrides }
  let message
  const session = {
    async send(text) { message = text },
    async prompt(ms) {
      assert.equal(ms, config.promptTimeout * 1000)
      return reply
    },
  }
  const result = await resolveQueryTargetCode({}, session, config, undefined, '测身高.text')
  return { message, result }
}

test('无参查询优先提示截图和链接，好友码示例符合校验且标明接口失效', async () => {
  const url = 'https://sky.thatg.co/o=example'
  const { message, result } = await prompt(url)
  assert.equal(result.code, url)
  assert.match(message, /30 秒.*\n.*二维码截图.*\n.*https:\/\/sky\.thatg\.co\/o=.*\n.*好友码.*1A2B-3C4D-5E6F.*API 已失效/)
  assert.match(message, /取消.*0/)
  assert.equal(normalizeFriendCode('1A2B3C4D5E6F'), '1A2B-3C4D-5E6F')
  assert.match(usage, /1A2B-3C4D-5E6F.*1A2B3C4D5E6F/)
  await assert.rejects(queryHeight({}, {}, '123-456'), /1A2B-3C4D-5E6F.*API 已失效.*二维码/)
})

test('二维码里的好友码与文字共用 12 位格式校验', async t => {
  const qr = require('../src/utils/qrcode')
  const decode = t.mock.method(qr, 'fetchAndDecodeQrCode', async () => '1A2B-3C4D-5E6F')
  const image = '<img src="https://example.org/qr.png"/>'
  assert.equal((await prompt(image)).result.code, '1A2B-3C4D-5E6F')
  decode.mock.mockImplementation(async () => '123-456')
  assert.equal((await prompt(image)).result.code, null)
})

test('提示跟随超时、退出词与交互开关', async () => {
  const { message, result } = await prompt('STOP', { promptTimeout: 45, promptExitWords: ['stop'] })
  assert.match(message, /45 秒/)
  assert.match(message, /发送「stop」即可退出/)
  assert.equal(result.cancelled, true)
  assert.equal((await prompt('0')).result.cancelled, true)
  assert.match((await prompt(undefined)).result.error, /超时/)
  const direct = await prompt(undefined, { enablePromptInput: false })
  assert.equal(direct.message, undefined)
  assert.match(direct.result.error, /测身高\.text.*\n.*API 已失效/)
})
