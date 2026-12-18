// 光遇身高与装扮出图 API 连通性测试 (Node.js 版)
// 覆盖 4 个公开接口：/、/img/render、/img/cosmetic/{item}/{outfit_id}、/api/v1/resolve-outfits

const http = require('http')
const https = require('https')

const GREEN = '\u001b[92m'
const RED = '\u001b[91m'
const CYAN = '\u001b[96m'
const MAGENTA = '\u001b[95m'
const BOLD = '\u001b[1m'
const RESET = '\u001b[0m'

const OUTFIT_ID = '956064331'
const RENDER_PATH =
  '/img/render?body_id=956064331&bg_x=1920&bg_y=1080' +
  '&currentHeight_txt=7.00000' +
  '&scale_txt=1.23456' +
  '&height_txt=0.5' +
  '&minHeight_txt=0.2' +
  '&maxHeight_txt=1.0'

const PUBLIC_LINES = {
  'CF 保护主线路 (推荐)': 'https://cf-skykid-height-cosmetic-image.vincentzyu233.cn',
  '国内直连备用线路': 'https://skykid-height-cosmetic-image.vincentzyu233.cn',
}

const stats = { total: 0, ok: 0, fail: 0 }

function colorTime(seconds) {
  if (seconds < 0.5) return `${GREEN}${seconds.toFixed(3)}s${RESET}`
  if (seconds < 1.0) return `${CYAN}${seconds.toFixed(3)}s${RESET}`
  return `${MAGENTA}${seconds.toFixed(3)}s${RESET}`
}

function result(ok, emoji, label, elapsed, detail) {
  stats.total += 1
  stats[ok ? 'ok' : 'fail'] += 1
  const tag = ok ? `${GREEN}✅ 通过${RESET}` : `${RED}❌ 失败${RESET}`
  console.log(`  ${tag}  ${emoji} ${label}  (${colorTime(elapsed)})`)
  if (detail) {
    for (const line of String(detail).split('\n')) {
      console.log(`    ${line}`)
    }
  }
}

function doRequest(url, method = 'GET', body = null) {
  return new Promise((resolve) => {
    const start = Date.now()
    const target = new URL(url)
    const lib = target.protocol === 'http:' ? http : https
    const payload = body === null ? null : Buffer.from(JSON.stringify(body), 'utf8')
    const headers = { 'User-Agent': 'Mozilla/5.0' }
    if (payload) {
      headers['Content-Type'] = 'application/json'
      headers['Content-Length'] = payload.length
      headers.Accept = 'application/json'
    }
    const req = lib.request(target, { method, headers, timeout: 30000 }, (res) => {
      const chunks = []
      res.on('data', (chunk) => chunks.push(chunk))
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          contentType: String(res.headers['content-type'] || ''),
          buffer: Buffer.concat(chunks),
          elapsed: (Date.now() - start) / 1000,
          err: null,
        })
      })
    })
    req.on('timeout', () => req.destroy(new Error('请求超时')))
    req.on('error', (err) => {
      resolve({ status: null, contentType: '', buffer: Buffer.alloc(0), elapsed: (Date.now() - start) / 1000, err: err.message })
    })
    if (payload) req.write(payload)
    req.end()
  })
}

async function testHome(base) {
  const { status, contentType, buffer, elapsed, err } = await doRequest(`${base}/`)
  if (err) return result(false, '🏠', '文档入口', elapsed, err)
  const ok = status === 200 && contentType.toLowerCase().includes('text/html') && buffer.length > 0
  result(ok, '🏠', '文档入口', elapsed, `HTTP ${status}, ${contentType}, ${buffer.length} bytes`)
}

async function testRender(base) {
  const { status, contentType, buffer, elapsed, err } = await doRequest(`${base}${RENDER_PATH}`)
  if (err) return result(false, '🖼️', '渲染 JPEG 图片', elapsed, err)
  const isJpeg = buffer.length >= 2 && buffer[0] === 0xff && buffer[1] === 0xd8
  const ok = status === 200 && contentType.toLowerCase().includes('image/jpeg') && isJpeg
  result(ok, '🖼️', '渲染 JPEG 图片', elapsed, `HTTP ${status}, ${contentType}, ${buffer.length} bytes`)
}

async function testCosmetic(base) {
  const url = `${base}/img/cosmetic/body/${OUTFIT_ID}?size=small`
  const { status, contentType, buffer, elapsed, err } = await doRequest(url)
  if (err) return result(false, '🎨', '装扮缩略图 PNG', elapsed, err)
  const isPng = buffer.length >= 4 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47
  const ok = status === 200 && contentType.toLowerCase().includes('image/png') && isPng
  result(ok, '🎨', '装扮缩略图 PNG', elapsed, `HTTP ${status}, ${contentType}, ${buffer.length} bytes`)
}

async function testResolve(base) {
  const { status, buffer, elapsed, err } = await doRequest(`${base}/api/v1/resolve-outfits`, 'POST', {
    items: { body: OUTFIT_ID },
  })
  if (err) return result(false, '🏷️', '装扮名称解析', elapsed, err)
  let data = null
  try {
    data = JSON.parse(buffer.toString('utf8'))
  } catch (e) {
    data = null
  }
  const ok = status === 200 && data && data.code === 200 && data.data && typeof data.data === 'object'
  let detail = `HTTP ${status}, code=${data ? data.code : null}`
  if (data && data.data && typeof data.data === 'object') {
    detail += `, body=${data.data.body}`
  }
  result(ok, '🏷️', '装扮名称解析', elapsed, detail)
}

async function runLine(name, base) {
  console.log(`\n${BOLD}${MAGENTA}${'='.repeat(60)}${RESET}`)
  console.log(`${BOLD}${MAGENTA}  🚀 ${name}${RESET}`)
  console.log(`${BOLD}${MAGENTA}  🌐 ${base}${RESET}`)
  console.log(`${BOLD}${MAGENTA}${'='.repeat(60)}${RESET}`)
  await testHome(base)
  await testRender(base)
  await testCosmetic(base)
  await testResolve(base)
}

function getLines() {
  const override = (process.env.SKYKID_API_BASE || '').trim().replace(/\/+$/, '')
  if (override) return { 自定义线路: override }
  return PUBLIC_LINES
}

async function main() {
  console.log(`\n${BOLD}${CYAN}测试装扮 ID：${OUTFIT_ID}${RESET}`)
  for (const [name, base] of Object.entries(getLines())) {
    await runLine(name, base)
  }

  const color = stats.fail === 0 ? GREEN : RED
  console.log(`\n${BOLD}${'='.repeat(60)}${RESET}`)
  console.log(`${BOLD}  ${color}汇总: ${stats.ok}/${stats.total} 通过，${stats.fail} 失败${RESET}`)
  console.log(`${BOLD}${'='.repeat(60)}${RESET}\n`)
  process.exitCode = stats.fail === 0 ? 0 : 1
}

main()
