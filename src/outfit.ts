export const outfitSlots = ['body', 'hair', 'mask', 'wing', 'neck', 'feet', 'hat', 'face', 'prop', 'horn'] as const
export type OutfitSlot = typeof outfitSlots[number]
export type OutfitIds = Partial<Record<OutfitSlot, string>>

// 不能按 _None 后缀或图标推断，常驻光头、无面和无翼都是有效装扮。
const emptyIds: Record<string, string> = {
  face: '3599986885', feet: '1532093990', hat: '1470462579',
  horn: '3680499229', neck: '3800884691', prop: '2035109393',
}

export function normalizeOutfitId(value: unknown): string {
  if (typeof value !== 'number' && typeof value !== 'string') return ''
  const id = String(value).trim()
  if (!/^-?\d{1,10}$/.test(id)) return ''
  const n = Number(id)
  if (n < -2147483648 || n > 4294967295) return ''
  return n === -1 ? '0' : String(n >>> 0)
}

export function isEmptyOutfit(slot: string, id: string): boolean {
  return id === '0' || emptyIds[slot] === id
}

export function collectOutfitIds(raw: Record<string, unknown> = {}): OutfitIds {
  const ids: OutfitIds = {}
  for (const slot of outfitSlots) {
    const value = raw[slot]
    const id = normalizeOutfitId(Array.isArray(value) ? value[0]
      : value && typeof value === 'object' && 'id' in value ? value.id : value)
    if (id) ids[slot] = id
  }
  return ids
}
