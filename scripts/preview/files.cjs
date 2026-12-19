const fs = require('node:fs')
const path = require('node:path')
const { createHash, randomUUID } = require('node:crypto')
const { Jimp } = require('jimp')

const modes = ['dryrun', 'live']
const renderers = ['pptr', 'takumi', 'api']
const manual = ['text', 'forward', 'qqmd-style', 'qqmd-table']
const docs = 'docs/images/preview'
const output = 'temp/preview'
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const filename = (mode, kind) => mode + '/preview.' + mode + '.' + kind + '.png'
const targets = modes.flatMap(mode => renderers.map(kind => filename(mode, kind)))

// 所有路径由固定目录和白名单拼出。拒绝穿过符号链接或目录联接。
function checked(root, relative) {
  let current = root
  for (const part of relative.split('/')) {
    if (!part || part === '..' || /[\\:]/.test(part)) throw Error('非法预览路径')
    current = path.join(current, part)
    if (fs.lstatSync(current, { throwIfNoEntry: false })?.isSymbolicLink()) {
      throw Error('预览路径包含链接 ' + current)
    }
  }
  return current
}

function write(file, bytes) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const temp = file + '.' + randomUUID() + '.tmp'
  fs.writeFileSync(temp, bytes, { flag: 'wx' })
  try {
    fs.renameSync(temp, file)
  } finally {
    if (fs.existsSync(temp)) fs.unlinkSync(temp)
  }
}

async function inspect(bytes, requirePng = false) {
  if (requirePng && !bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) {
    throw Error('生成物不是 PNG')
  }
  const { width, height } = await Jimp.read(bytes)
  return { width, height, bytes: bytes.length, sha256: hash(bytes) }
}

function batchId(batch) {
  return hash(JSON.stringify(batch)).slice(0, 12)
}

function readBatch(root) {
  const { id, ...batch } = JSON.parse(fs.readFileSync(checked(root, output + '/manifest.json'), 'utf8'))
  if (batchId(batch) !== id || batch.state !== 'complete' || !Array.isArray(batch.images) || !batch.images.length) {
    throw Error('批次不完整或清单发生变化，请重新生成')
  }
  const seen = new Set()
  for (const item of batch.images) {
    if (!targets.includes(item.file) || seen.has(item.file) || !item.after || !item.before || item.error) {
      throw Error('仅允许完整成功且已审核的原生预览图')
    }
    seen.add(item.file)
  }
  return { ...batch, id }
}

// 只复制指定批次的原始字节；绝不在开发者确认之后重新渲染。
async function replace(root, batch, approval) {
  const current = readBatch(root)
  if (approval !== current.id || approval !== batch.id) throw Error('确认与当前批次不符')
  const changes = []
  for (const item of current.images) {
    const destination = checked(root, docs + '/' + item.file)
    const previous = fs.readFileSync(destination)
    const next = fs.readFileSync(checked(root, output + '/' + item.file))
    if (hash(previous) !== item.before.sha256 || hash(next) !== item.after.sha256) {
      throw Error(item.file + ' 在预览后有变化，已取消覆盖')
    }
    await inspect(next, true)
    if (!next.equals(previous)) changes.push({ destination, previous, next, file: item.file })
  }
  if (!changes.length) return 0
  const backup = 'temp/preview-backups/' + current.id
  for (const { file, previous } of changes) {
    const target = checked(root, backup + '/' + file)
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, previous, { flag: 'wx' })
  }
  console.log('原图已备份至 ' + backup)
  const written = []
  try {
    for (const change of changes) {
      if (!fs.readFileSync(change.destination).equals(change.previous)) throw Error('正式图片发生变化')
      write(change.destination, change.next)
      written.push(change)
    }
  } catch (error) {
    for (const { destination, previous } of written) write(destination, previous)
    throw error
  }
  return written.length
}

module.exports = { modes, renderers, manual, docs, output, filename, checked, write, inspect, batchId, readBatch, replace }
