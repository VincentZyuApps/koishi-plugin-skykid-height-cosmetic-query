import fs from 'fs'
import type { Context } from 'koishi'
import {} from 'koishi-plugin-puppeteer'
import type { HeightResult } from '../types'
import type { RenderIcons } from '../services/api/icon'
import { pngDataUri } from '../services/api/logo'
import { emptyOutfitColor, formatDate, getHeightView } from './gen_text'
import { skyIllustration } from './pptr_sky'

/**
 * 🖼️ 使用 Puppeteer 打开 HTML 并截图成图片。
 */
export async function renderHeightPptr(
  ctx: Context,
  result: HeightResult,
  options: {
    width: number
    logo?: Buffer
    icons?: RenderIcons
    deviceScaleFactor?: number
    imageType: 'png' | 'jpeg' | 'webp'
    cardColorMode?: 'solid' | 'fixed' | 'random'
    quality: number
    fontPath?: string
    darkMode?: boolean
  },
): Promise<string> {
  if (!ctx.puppeteer) throw new Error('Puppeteer 服务未启用')
  const page = await ctx.puppeteer.page()
  try {
    const html = generateHtml(result, options)
    const deviceScaleFactor = clampNumber(options.deviceScaleFactor, 2.5, 0.5, 5)
    await page.setViewport({ width: options.width, height: 800, deviceScaleFactor })
    await page.setContent(html)
    await page.waitForSelector('body', { timeout: 10000 })
    const height = await page.evaluate(async () => {
      await document.fonts.ready
      // 自定义字体与系统字体的数字宽度不同，双位数和负值也应整行显示。
      document.querySelectorAll<HTMLElement>('.height-value, .metric-value').forEach(el => {
        if (el.scrollWidth <= el.clientWidth) return
        const size = parseFloat(getComputedStyle(el).fontSize)
        el.style.fontSize = size * (el.clientWidth - 1) / el.scrollWidth + 'px'
      })
      return Math.ceil(document.body.getBoundingClientRect().height)
    })
    await page.setViewport({ width: options.width, height, deviceScaleFactor })
    const screenshotOptions: any = { encoding: 'base64', type: options.imageType }
    if (options.imageType !== 'png') screenshotOptions.quality = options.quality
    return await page.screenshot(screenshotOptions)
  } finally {
    await page.close()
  }
}

/**
 * 🧱 把查询结果拼成 Puppeteer 截图用的完整 HTML。
 */
function generateHtml(result: HeightResult, options: Parameters<typeof renderHeightPptr>[2]): string {
  const view = getHeightView(result)
  const dark = Boolean(options.darkMode)
  const { current_height, min_height, max_height, height_value, body_size } = view.metrics
  const position = heightPosition(current_height, min_height, max_height)
  const number = (value: string, decimals = 5) => escapeHtml(compactNumber(value, decimals))
  const fontFace = options.fontPath && fs.existsSync(options.fontPath)
    ? `@font-face{font-family:'CustomFont';src:url(data:font/truetype;charset=utf-8;base64,${fs.readFileSync(options.fontPath).toString('base64')}) format('truetype');}`
    : ''
  const outfitHtml = view.outfits.map(({ slot, label, id, value, empty }) => {
    const tone = empty ? 'empty' : resolveTone(options.cardColorMode || 'random', slot + '|' + (id || value))
    const icon = options.icons?.[slot]
    return `<div class="gear">
      <div class="gear-icon tone-${tone}">${icon
        ? `<img src="${pngDataUri(icon)}" alt="">`
        : escapeHtml(empty ? '∅' : firstChar(label))}</div>
      <div class="gear-copy">
        <div class="gear-label">${escapeHtml(label)}</div>
        <div class="gear-value${empty ? ' is-empty' : ''}">${escapeHtml(value)}</div>
      </div>
    </div>`
  }).join('')

  return `<!doctype html>
<html lang="zh-CN" class="${dark ? 'dark' : 'light'}">
<head>
<meta charset="utf-8">
<style>
${fontFace}
*{box-sizing:border-box}
:root{
  font-size:clamp(12px,1.81818vw,29px);
  --pad:4.8vw;
  --paper:#f8fbfd;--ink:#193955;--muted:#526f86;--accent:#155c83;--gold:#dc8a24;--line:#d9e6ee;
  --sky-left:#e3f4fc;--sky-right:#89c3e6;--cloud:#fffbed;--cloud-shadow:#c3dfef;
}
:root.dark{
  --paper:#121f35;--ink:#edf5ff;--muted:#adc1de;--accent:#ffdd93;--gold:#ffd27b;--line:#2a405b;
  --sky-left:#12263f;--sky-right:#374484;--cloud:#8799c4;--cloud-shadow:#293d64;
}
body{margin:0;background:var(--paper);color:var(--ink);font-family:${fontFace ? "'CustomFont'," : ''}"Microsoft YaHei",sans-serif;line-height:1.3;overflow-wrap:anywhere}
.dry-banner{padding:.6rem;background:#ffedc5;color:#773e0b;font-weight:bold;text-align:center}
.hero{position:relative;isolation:isolate;overflow:hidden;padding:1.9rem var(--pad) 1rem;
  background:linear-gradient(transparent 44%,var(--paper) 99%),linear-gradient(115deg,var(--sky-left) 16%,var(--sky-right))}
.sky{position:absolute;bottom:-.7rem;right:0;width:53%;z-index:-1;mask-image:linear-gradient(to right,transparent,#000 30%)}
.header,.brand,.identity,.section-head,.range,footer{display:flex;align-items:center}
.header,.section-head,.range,footer{justify-content:space-between}
.header{align-items:flex-start;gap:1rem}
.brand{gap:.8rem;min-width:0}
.brand-badge{display:grid;place-items:center;flex:none;width:3.9rem;height:3.9rem;color:var(--accent);font-weight:bold;filter:drop-shadow(0 2px 4px #35577344)}
.brand-badge img{width:100%;height:100%;object-fit:contain}
.title{font-weight:bold;font-size:2rem;letter-spacing:.04em}
.subtitle,time,.metric-label,.range,.identity,.gear-label,footer,.count{color:var(--muted)}
.subtitle{margin-top:.12rem;font-size:.95rem}
time{color:var(--ink);font-weight:bold;font-size:.96rem;white-space:nowrap;line-height:2.2}
.stats{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);align-items:center;gap:2.5vw;margin:1.95rem 0 1.6rem;width:54%}
.current,.metrics{min-width:0}
.current-label{font-size:1.18rem;letter-spacing:.12em;font-weight:bold}
.height-value,.metric-value{white-space:nowrap;font-weight:bold}
.height-value{margin-top:.32rem;line-height:1;font-size:8.8vw;color:var(--accent)}
.metrics{border-left:1px solid color-mix(in srgb,var(--ink) 22%,transparent);padding-left:2.5vw;display:grid;grid-template-columns:minmax(0,1fr);gap:.65rem}
.metric-label{font-size:.92rem}
.metric-value{font-size:1.53rem;line-height:1.14}
.scale{width:52%;min-height:3.1rem}
.ruler{position:relative;height:1rem;background:repeating-linear-gradient(90deg,currentColor 0 1px,transparent 1px calc(100% / 48)) 0 100% / 100% .44rem no-repeat;
  color:color-mix(in srgb,var(--ink) 42%,transparent);border-bottom:1px solid currentColor;border-right:1px solid currentColor}
.ruler::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,currentColor 0 1px,transparent 1px calc(100% / 12))}
.marker{position:absolute;bottom:0;width:2px;height:1.42rem;background:var(--gold);transform:translateX(-50%)}
.marker::before{content:"";position:absolute;width:.72rem;height:.72rem;top:-.22rem;left:50%;transform:translateX(-50%) rotate(45deg);background:var(--gold);box-shadow:0 0 0 2px var(--paper)}
.range{margin-top:.55rem;font-size:.95rem;gap:.7rem}
.range b{color:var(--ink);font-size:1.11rem}
.identity{padding:.5rem var(--pad) 1.35rem;gap:.5rem 2rem;font-size:.93rem;flex-wrap:wrap}
.identity span{min-width:0}
.identity b{margin-right:.65rem;color:var(--ink)}
section,footer{margin:0 var(--pad);border-top:1px solid var(--line)}
.section-head{padding:1.45rem 0 .6rem}
h2{margin:0;font-size:1.6rem;letter-spacing:.07em;display:flex;align-items:center;gap:.62rem}
h2::before{content:"";width:1.1rem;height:1.48rem;background:var(--gold);clip-path:polygon(50% 0,64% 36%,100% 50%,64% 64%,50% 100%,36% 64%,0 50%,36% 36%)}
.count{font-size:1rem}
.gear-grid{--gutter:2.2vw;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));column-gap:var(--gutter)}
.gear{position:relative;grid-column:span 2;min-width:0;display:flex;align-items:center;gap:1.4vw;padding:.92rem 0}
.gear:nth-child(n+4){border-top:1px solid var(--line)}
.gear:nth-child(n+7){grid-column:span 3}
/* 前六项每行三列，其余每行两列。竖线只出现在列间隙中央。 */
.gear:nth-child(-n+6):not(:nth-child(3n+1))::before,.gear:nth-child(n+7):nth-child(even)::before{
  content:"";position:absolute;top:50%;left:calc(var(--gutter) / -2);transform:translate(-50%,-50%);
  width:1px;height:4.4vw;border-radius:1px;background:var(--ink);opacity:.15}
.gear-icon{flex:none;width:6.15vw;aspect-ratio:1;display:grid;place-items:center;overflow:hidden;isolation:isolate;border-radius:21%;color:white;font-size:1.5rem;font-weight:bold}
.gear-icon img{width:100%;mix-blend-mode:screen;filter:contrast(1.4)}
.tone-0{background:#466a89}
.tone-1{background:#476b91}
.tone-2{background:#457c80}
.tone-3{background:#796895}
.tone-4{background:#916359}
.tone-empty{background:#929faf;opacity:.6}
.dark .tone-empty{background:#52627b;opacity:.75}
.gear-copy{min-width:0;container-type:inline-size;flex:1}
.gear-label{font-size:.95rem;margin-bottom:.27rem}
/* 优先排满首行，尽量避免末行只剩一个字。 */
.gear-value{font-size:clamp(1rem,10.8cqi,1.17rem);font-weight:bold;text-align:left;word-break:break-all;text-wrap:pretty}
.gear-value.is-empty{font-size:.91rem;font-weight:normal;color:${emptyOutfitColor(dark)}}
footer{padding:1.15rem 0 1.35rem;gap:1rem;font-size:.9rem}
.stars{color:var(--gold);letter-spacing:.2em;white-space:nowrap}
@media(max-width:660px){
  :root{--pad:4vw}
  .hero{padding-top:1.5rem}
  .title{font-size:3.75vw}
  .brand-badge{width:7vw;height:7vw}
  .stats,.scale{width:56%}
  .metric-value{font-size:2.9vw}
  .range{font-size:2vw}
  .range b{font-size:2.32vw}
  .gear-grid{--gutter:2vw}
  .gear{gap:1.1vw}
  .gear-value{font-size:1.08rem}
  .identity{column-gap:1rem}
}
</style>
</head>
<body>
${result.dryRun ? '<div class="dry-banner">DRY RUN · 假数据测试模式，仅用于测试图片样式，不是真实查询结果</div>' : ''}
<main>
  <div class="hero">
    ${skyIllustration(dark)}
    <div class="header">
      <div class="brand">
        <div class="brand-badge">${options.logo ? `<img src="${pngDataUri(options.logo)}" alt="SKY">` : 'SKY'}</div>
        <div>
          <div class="title">光崽身高装扮查询</div>
          <div class="subtitle">${escapeHtml(result.message)}</div>
        </div>
      </div>
      <time>${escapeHtml(formatDate(result.queriedAt))}</time>
    </div>
    <div class="stats">
      <div class="current">
        <div class="current-label">当前身高</div>
        <div class="height-value">${number(current_height)}</div>
      </div>
      <div class="metrics">
        <div><div class="metric-label">身高值</div><div class="metric-value">${number(height_value)}</div></div>
        <div><div class="metric-label">体型值</div><div class="metric-value">${number(body_size, 6)}</div></div>
      </div>
    </div>
    <div class="scale">
      ${position === null ? '' : `<div class="ruler"><i class="marker" style="left:${position}%"></i></div>`}
      <div class="range">
        <span>最矮身高 <b>${number(min_height)}</b></span>
        <span>最高身高 <b>${number(max_height)}</b></span>
      </div>
    </div>
  </div>
  <div class="identity">
    <span><b>${view.codeLabel}</b>${escapeHtml(result.code)}</span>
    <span><b>UUID</b>${escapeHtml(view.uuid)}</span>
  </div>
  ${outfitHtml ? `<section>
    <div class="section-head"><h2>装扮信息</h2><div class="count">${view.outfits.length} 项</div></div>
    <div class="gear-grid">${outfitHtml}</div>
  </section>` : ''}
  <footer><span>${escapeHtml(view.notice)}</span><span class="stars">✦ ✧ ✦</span></footer>
</main>
</body>
</html>`
}

/** 从最矮到最高。游戏中的数值通常随身高增加而减小。 */
function heightPosition(current: string, shortest: string, tallest: string): number | null {
  const [value, start, end] = [current, shortest, tallest].map(Number)
  if (![value, start, end].every(Number.isFinite) || start === end) return null
  return clampNumber((value - start) / (end - start) * 100, 0, 0, 100)
}

/**
 * 🧼 转义 HTML 文本，避免内容破坏页面结构。
 */
function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

/**
 * 🔢 压缩小数显示，去掉无意义的尾随 0。
 */
function compactNumber(value: string, decimals: number): string {
  const raw = value.trim()
  const number = Number(raw)
  if (!Number.isFinite(number)) return value
  if (!raw.includes('.') && !/[eE]/.test(raw)) return raw
  return number
    .toFixed(decimals)
    .replace(/(\.\d*?[1-9])0+$/, '$1')
    .replace(/\.0+$/, '')
}

/**
 * 📏 把数值限制在指定范围内。
 */
function clampNumber(value: unknown, fallback: number, min: number, max: number): number {
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.max(min, Math.min(max, number))
}

/**
 * 🎨 根据字符串稳定计算图标色调索引。
 */
function toneIndex(value: string): number {
  let hash = 2166136261
  for (const char of value) {
    hash ^= char.codePointAt(0) || 0
    hash = Math.imul(hash, 16777619)
  }
  return Math.abs(hash) % 4
}

/**
 * 🎛️ 根据配色模式决定当前图标使用哪个色调。
 */
function resolveTone(mode: 'solid' | 'fixed' | 'random', stableKey: string): number {
  if (mode === 'solid') return 0
  if (mode === 'random') return 1 + Math.floor(Math.random() * 4)
  return 1 + toneIndex(stableKey)
}

/**
 * 🔤 获取标签首字符，用作装扮小标记。
 */
function firstChar(value: string): string {
  return Array.from(value)[0] || '?'
}
