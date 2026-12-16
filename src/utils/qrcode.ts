import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import type { Context } from 'koishi'
import { Jimp } from 'jimp'
import jsQR from 'jsqr'
import { prepareZXingModule, readBarcodes, type ReaderOptions } from 'zxing-wasm/reader'

const MAX_JSQR_FULL_DIM = 2400
const MAX_JSQR_UPSCALE_DIM = 3200
const MAX_ZXING_FULL_DIM = 3200
const MAX_TILE_DIM = 2000
const CENTER_CROP_RATIO = 0.72

const ZXING_READER_OPTIONS: ReaderOptions = {
  formats: ['QRCode'],
  tryHarder: true,
  tryRotate: true,
  tryInvert: true,
  tryDownscale: true,
  tryDenoise: true,
  maxNumberOfSymbols: 1,
}

interface ImageRegion {
  x: number
  y: number
  width: number
  height: number
}

interface QrImageData {
  data: Uint8ClampedArray
  width: number
  height: number
}

type LoadedImage = Awaited<ReturnType<typeof Jimp.read>>

let zxingPromise: Promise<boolean> | null = null
let zxingUnavailable = false

function renderRegion(image: LoadedImage, region: ImageRegion, scale: number): QrImageData {
  const imageWidth = image.bitmap.width
  const imageHeight = image.bitmap.height
  const sx = Math.max(0, Math.round(region.x))
  const sy = Math.max(0, Math.round(region.y))
  const sw = Math.max(1, Math.min(imageWidth - sx, Math.round(region.width)))
  const sh = Math.max(1, Math.min(imageHeight - sy, Math.round(region.height)))
  const targetW = Math.max(1, Math.round(sw * scale))
  const targetH = Math.max(1, Math.round(sh * scale))

  let output = image
  if (sx !== 0 || sy !== 0 || sw !== imageWidth || sh !== imageHeight) {
    output = output.clone().crop({ x: sx, y: sy, w: sw, h: sh }) as LoadedImage
  }
  if (targetW !== output.bitmap.width || targetH !== output.bitmap.height) {
    output = output.resize({ w: targetW, h: targetH }) as LoadedImage
  }

  return {
    data: new Uint8ClampedArray(output.bitmap.data),
    width: output.bitmap.width,
    height: output.bitmap.height,
  }
}

function centerRegion(width: number, height: number, ratio: number): ImageRegion {
  const cropWidth = Math.max(1, Math.round(width * ratio))
  const cropHeight = Math.max(1, Math.round(height * ratio))
  return {
    x: Math.floor((width - cropWidth) / 2),
    y: Math.floor((height - cropHeight) / 2),
    width: cropWidth,
    height: cropHeight,
  }
}

function axisPositions(size: number, tileSize: number, count: number): number[] {
  if (count <= 1 || tileSize >= size) return [0]
  const max = size - tileSize
  return Array.from({ length: count }, (_, index) => Math.round((max * index) / (count - 1)))
}

function buildTileRegions(width: number, height: number): ImageRegion[] {
  const maxDim = Math.max(width, height)
  const grid = maxDim <= 2200 ? 2 : maxDim <= 4800 ? 3 : 4
  const fraction = grid === 2 ? 0.62 : grid === 3 ? 0.45 : 0.35
  const tileWidth = Math.max(1, Math.round(width * fraction))
  const tileHeight = Math.max(1, Math.round(height * fraction))
  const xs = axisPositions(width, tileWidth, grid)
  const ys = axisPositions(height, tileHeight, grid)
  const regions: ImageRegion[] = []
  for (const y of ys) {
    for (const x of xs) {
      regions.push({ x, y, width: tileWidth, height: tileHeight })
    }
  }
  return regions
}

function readJsQr(data: QrImageData): string {
  try {
    const result = jsQR(data.data, data.width, data.height, { inversionAttempts: 'attemptBoth' })
    return result?.data?.trim() || ''
  } catch {
    return ''
  }
}

async function ensureZxingReader(ctx?: Context): Promise<boolean> {
  if (zxingUnavailable) return false
  if (!zxingPromise) {
    zxingPromise = (async () => {
      const nodeRequire = createRequire(__filename)
      const wasmPath = nodeRequire.resolve('zxing-wasm/reader/zxing_reader.wasm')
      const wasmBytes = readFileSync(wasmPath)
      const wasmBinary = wasmBytes.buffer.slice(wasmBytes.byteOffset, wasmBytes.byteOffset + wasmBytes.byteLength) as ArrayBuffer
      await prepareZXingModule({
        overrides: { wasmBinary },
        fireImmediately: true,
      })
      return true
    })()
    try {
      await zxingPromise
    } catch (err) {
      zxingPromise = null
      zxingUnavailable = true
      ctx?.logger.warn(`[qrcode] zxing-wasm 初始化失败，已跳过深度识别: ${err instanceof Error ? err.message : String(err)}`)
      return false
    }
  }
  return zxingPromise
}

async function readZxing(data: QrImageData, ctx?: Context): Promise<string> {
  if (!(await ensureZxingReader(ctx))) return ''
  try {
    const results = await readBarcodes(data as unknown as ImageData, ZXING_READER_OPTIONS)
    return results.find((item) => item.text && item.text.trim())?.text.trim() || ''
  } catch (err) {
    ctx?.logger.warn(`[qrcode] zxing-wasm 识别失败: ${err instanceof Error ? err.message : String(err)}`)
    return ''
  }
}

/**
 * 从图片 Buffer 中解析二维码数据
 * @param buffer 图片文件二进制数据
 * @param ctx 可选的 Koishi 上下文，用于调试日志
 * @returns 二维码包含的字符串内容，若未识别到则返回 null
 */
export async function decodeQrFromImageBuffer(buffer: Buffer, ctx?: Context): Promise<string | null> {
  try {
    const image = await Jimp.read(buffer)
    const width = image.bitmap.width
    const height = image.bitmap.height
    const maxDim = Math.max(width, height)
    if (!maxDim) return null

    const fullRegion: ImageRegion = { x: 0, y: 0, width, height }

    // A1：整图原生/有界分辨率
    const fullScale = Math.min(1, MAX_JSQR_FULL_DIM / maxDim)
    let text = readJsQr(renderRegion(image, fullRegion, fullScale))
    if (text) return logSuccess(text, ctx)

    // A2：居中裁剪，排除截图背景与卡片边框干扰
    const cropped = centerRegion(width, height, CENTER_CROP_RATIO)
    const croppedScale = Math.min(1, MAX_JSQR_FULL_DIM / Math.max(cropped.width, cropped.height))
    text = readJsQr(renderRegion(image, cropped, croppedScale))
    if (text) return logSuccess(text, ctx)

    // A3：整图放大，提高小模块二维码的可读性
    const upscale = Math.min(1.6, MAX_JSQR_UPSCALE_DIM / maxDim)
    if (upscale > fullScale * 1.15) {
      text = readJsQr(renderRegion(image, fullRegion, upscale))
      if (text) return logSuccess(text, ctx)
    }

    // B1：zxing-wasm 整图兜底（旋转/反色/降噪），按需加载本地 wasm
    const zxingFullScale = Math.min(1, MAX_ZXING_FULL_DIM / maxDim)
    text = await readZxing(renderRegion(image, fullRegion, zxingFullScale), ctx)
    if (text) return logSuccess(text, ctx)

    // A4 + B2：重叠分块，覆盖不在中心、尺寸很小或拍屏场景
    const tiles = buildTileRegions(width, height)
    for (const tile of tiles) {
      const tileScale = Math.min(1.6, MAX_TILE_DIM / Math.max(tile.width, tile.height))
      const tileData = renderRegion(image, tile, tileScale)
      text = await readZxing(tileData, ctx)
      if (text) return logSuccess(text, ctx)
      text = readJsQr(tileData)
      if (text) return logSuccess(text, ctx)
    }

    return null
  } catch (err) {
    ctx?.logger.warn(`[qrcode] 解析图片二维码失败: ${err instanceof Error ? err.message : String(err)}`)
    return null
  }
}

function logSuccess(text: string, ctx?: Context): string {
  ctx?.logger.debug(`[qrcode] 成功从图片解析到二维码数据: ${text}`)
  return text
}

/**
 * 从网络或本地 URL 下载图片并提取二维码数据
 * @param ctx Koishi 上下文（用于网络请求与日志）
 * @param url 图片 URL
 * @returns 二维码内容，若无法下载或解析失败返回 null
 */
export async function fetchAndDecodeQrCode(ctx: Context, url: string): Promise<string | null> {
  try {
    ctx.logger.debug(`[qrcode] 正在下载图片以解析二维码: ${url}`)
    const arrayBuffer = await ctx.http.get<ArrayBuffer>(url, {
      responseType: 'arraybuffer',
      timeout: 15000,
    })
    const buffer = Buffer.from(arrayBuffer)
    return await decodeQrFromImageBuffer(buffer, ctx)
  } catch (err) {
    ctx.logger.warn(`[qrcode] 下载图片失败 (${url}): ${err instanceof Error ? err.message : String(err)}`)
    return null
  }
}
