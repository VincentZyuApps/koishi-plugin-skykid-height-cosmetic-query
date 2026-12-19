const fs = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { parseArgs } = require('node:util')
const { createInterface } = require('node:readline/promises')
const { spawn } = require('node:child_process')
const { modes, renderers, manual, output, docs, filename, checked, write, inspect, batchId, readBatch, replace } = require('./preview/files.cjs')
const fixtures = require('./preview/fixtures.json')
const { version } = require('../package.json')
const root = path.resolve(__dirname, '..')

function openPage(file) {
  const uri = pathToFileURL(file).href
  const [command, ...args] = process.platform === 'win32' ? ['rundll32.exe', 'url.dll,FileProtocolHandler', uri]
    : process.platform === 'darwin' ? ['open', uri] : ['xdg-open', uri]
  const proc = spawn(command, args, { detached: true, stdio: 'ignore', windowsHide: true })
  proc.on('error', err => console.warn('请手动打开对比页', err.message))
  proc.unref()
}

function options(argv) {
  const { values } = parseArgs({ args: argv, options: {
    mode: { type: 'string', default: 'all' }, renderer: { type: 'string', default: 'all' },
    preset: { type: 'string', default: '1' }, open: { type: 'boolean' },
    light: { type: 'boolean' }, dark: { type: 'boolean' },
    'base-url': { type: 'string' }, browser: { type: 'string' }, font: { type: 'string' },
  } })
  if (![...modes, 'all'].includes(values.mode)) throw Error('--mode 支持 dryrun、live、all')
  if (![...renderers, 'all'].includes(values.renderer)) throw Error('--renderer 支持 pptr、takumi、api、all')
  if (!['1', '2', '3'].includes(values.preset)) throw Error('--preset 支持 1、2、3')
  if (values.light && values.dark) throw Error('同时预览两种主题时，请省略 --light 和 --dark')
  values.theme = values.dark ? 'dark' : values.light ? 'light' : 'both'
  return values
}

async function generate(dir, args, renderer) {
  const tasks = modes.flatMap(mode => renderers.map(kind => ({ mode, kind })))
    .filter(({ mode, kind }) => (args.mode === 'all' || mode === args.mode) &&
      (args.renderer === 'all' || kind === args.renderer))
  const manifest = checked(dir, output + '/manifest.json')
  const page = checked(dir, output + '/index.html')
  const images = []
  const batch = {
    version, created: new Date().toISOString(), state: 'running', images,
    preset: fixtures[args.preset].title, theme: args.theme, backend: renderer.backend,
  }
  // 生成中断时不能继续套用上一次的确认。
  write(manifest, JSON.stringify(batch))
  console.log('SkyKid ' + version + ' · ' + tasks.length + ' 张原生预览 · ' + renderer.backend)
  if (args.theme === 'both' && args.renderer !== 'api') console.log('Puppeteer / Takumi · 左侧白天，右侧黑夜，每组拼为一张 PNG')
  let success = 0
  for (const { mode, kind } of tasks) {
    const file = filename(mode, kind)
    const item = { file, mode, kind }
    const start = Date.now()
    images.push(item)
    try {
      const old = checked(dir, docs + '/' + file)
      const target = checked(dir, output + '/' + file)
      if (fs.existsSync(old)) item.before = await inspect(fs.readFileSync(old))
      const { png, warnings } = await renderer.render(mode, kind)
      const after = await inspect(png, true)
      write(target, png)
      item.after = after
      item.warnings = warnings
      success++
      console.log('✓ [' + images.length + '/' + tasks.length + '] ' + file + '  ' + after.width + '×' + after.height)
      for (const warning of warnings) console.warn('  ⚠ ' + file + '  ' + warning)
    } catch (err) {
      item.error = err.message || String(err)
      console.error('✗ [' + images.length + '/' + tasks.length + '] ' + file + '  ' + item.error)
    }
    item.ms = Date.now() - start
  }
  batch.state = success === tasks.length ? 'complete' : 'failed'
  batch.id = batchId(batch)
  const font = path.relative(path.dirname(page), renderer.fontPath).replaceAll('\\', '/')
  const html = fs.readFileSync(path.join(__dirname, 'preview/compare.html'), 'utf8')
    .replace('/*BATCH*/', () => JSON.stringify({ ...batch, font }).replaceAll('<', '\\u003c'))
  write(page, html)
  write(manifest, JSON.stringify(batch, null, 2) + '\n')
  console.log('\n成功 ' + success + '/' + tasks.length + ' · 失败 ' + (tasks.length - success)
    + ' · 有警告 ' + images.filter(i => i.warnings?.length).length + ' · 批次 ' + batch.id)
  console.log('对比页 ' + page)
  console.log('\n请开发者手动重新截图以下 8 张 QQ / OneBot 消息图，不计入自动生成数量：')
  for (const mode of modes) for (const kind of manual) console.log('  ' + docs + '/' + filename(mode, kind))
  if (args.open) openPage(page)
  return batch
}

async function confirmBatch(argv) {
  const { values } = parseArgs({ args: argv, options: { confirm: { type: 'string' } } })
  const batch = readBatch(root)
  console.log('待确认批次 ' + batch.id + ' · ' + batch.created + ' · ' + batch.version)
  for (const item of batch.images) {
    console.log(item.before.sha256 === item.after.sha256 ? '不变' : '覆盖', docs + '/' + item.file)
    for (const warning of item.warnings) console.warn('  ⚠ ' + warning)
  }
  let approval = values.confirm
  if (!approval) {
    if (!process.stdin.isTTY) throw Error('非交互环境需要开发者明确确认本批次，未写入正式图片')
    const rl = createInterface({ input: process.stdin, output: process.stdout })
    try {
      const answer = await rl.question('确认已审核对比页？输入 REPLACE ' + batch.id + ' 覆盖以上图片，回车取消：')
      if (answer !== 'REPLACE ' + batch.id) return console.log('已取消')
      approval = batch.id
    } finally {
      rl.close()
    }
  }
  console.log('已覆盖 ' + await replace(root, batch, approval) + ' 张图片')
}

async function main([action, ...argv]) {
  if (argv.includes('--help') || argv.includes('-h')) {
    console.log(action === 'replace'
      ? 'yarn preview:replace-preview-images\n请先审核 temp/preview/index.html。经开发者确认后按提示输入 REPLACE 和批次号。'
      : 'yarn preview:generate-preview-images [--open] [--light|--dark] [--mode dryrun|live|all] [--renderer pptr|takumi|api|all]\n'
        + '  [--preset 1|2|3] [--base-url URL] [--font PATH] [--browser PATH]\n'
        + '默认生成 6 张图片至 temp/preview/。Puppeteer 和 Takumi 默认左白天、右黑夜，FastAPI 保持单图。')
    return
  }
  if (action === 'replace') return confirmBatch(argv)
  if (action !== 'generate') throw Error('请选择 generate 或 replace')
  const args = options(argv)
  process.env.TZ = 'Asia/Shanghai'
  const renderer = require('./preview/render.cjs').createRenderer(args)
  try {
    const batch = await generate(root, args, renderer)
    if (batch.state !== 'complete') process.exitCode = 1
  } finally {
    await renderer.close()
  }
}

if (require.main === module) main(process.argv.slice(2)).catch(err => {
  console.error('预览任务停止：' + err.message)
  process.exitCode = 1
})

module.exports = { options, generate }
