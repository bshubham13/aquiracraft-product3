import { gzipSync, gunzipSync } from 'fflate'

export const limits = { to: 36, from: 36, memory: 280, joke: 180, miss: 220, note: 600, future: 220 }
export type Words = Record<keyof typeof limits, string>
export type Broadcast = Words & { id: string }

export const blankWords: Words = { to: '', from: '', memory: '', joke: '', miss: '', note: '', future: '' }
export const demo: Broadcast = {
  id: '0000004d', to: 'Mira', from: 'Jules',
  memory: 'That laundromat on Maple Street. The rain was coming down sideways and our clothes were already dry. We put in another coin because neither of us wanted to leave.',
  joke: 'A traffic update from the kitchen. Your enormous yellow mug is still blocking two lanes of the dish rack. The authorities refuse to move it.',
  miss: 'The two little taps on my wrist when we’re out walking and you’ve spotted something you want me to see. I still turn to look.',
  note: 'I took the long way home today. The bakery had its lights on, and for half a block I was telling you about my day in my head.\n\nI think that’s what I miss most. All those sentences that used to have somewhere to go.\n\nSo here’s a place for one of them to land. I miss you, Mira. Even on the good days. Especially on the good days.',
  future: 'I’ll meet you outside the corner bakery, before the good cinnamon rolls are gone. Two coffees, one paper bag, and the long way back.',
}

const fields = Object.keys(limits) as (keyof Words)[]
const required: (keyof Words)[] = ['to', 'from', 'memory', 'miss', 'note']
const draftKey = 'aquiracraft.between-us.draft.v1'
const byteLimit = 10000
let tabDraft: { words: Words; step: number } | undefined

export function frequencyFor(id: string) {
  return 89.1 + (parseInt(id.slice(0, 8), 16) % 177) / 10
}

export function makeBroadcast(words: Words): Broadcast {
  const id = Array.from(crypto.getRandomValues(new Uint32Array(3)), part => part.toString(16).padStart(8, '0')).join('')
  return { ...Object.fromEntries(fields.map(key => [key, words[key].trim()])) as Words, id }
}

function validWords(value: unknown): value is Words {
  if (!value || typeof value !== 'object') return false
  return fields.every(key => {
    const word = (value as Partial<Words>)[key]
    return typeof word === 'string' && word.length <= limits[key]
  })
}

export function shareLink(gift: Broadcast) {
  const bytes = new TextEncoder().encode(JSON.stringify(gift))
  if (bytes.length > byteLimit) throw new Error('This broadcast is too long to fit in a link.')
  const packed = gzipSync(bytes, { mtime: 0 })
  const token = btoa(String.fromCharCode(...packed)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  const url = new URL(window.location.href)
  url.search = ''
  url.hash = `fm=1.${token}`
  return url.href
}

function crc32(bytes: Uint8Array) {
  let crc = -1
  for (const byte of bytes) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1))
  }
  return (crc ^ -1) >>> 0
}

export function openBroadcast(hash: string): Broadcast | null {
  if (hash.length > 10000) return null
  const match = /^#fm=1\.([A-Za-z0-9_-]+)$/.exec(hash)
  if (!match) return null
  try {
    const packed = Uint8Array.from(atob(match[1].replace(/-/g, '+').replace(/_/g, '/')), char => char.charCodeAt(0))
    if (packed.length < 18) return null
    const footer = new DataView(packed.buffer, packed.byteOffset + packed.length - 8, 8)
    const size = footer.getUint32(4, true)
    if (!size || size > byteLimit) return null
    const bytes = gunzipSync(packed, { out: new Uint8Array(size) })
    if (crc32(bytes) !== footer.getUint32(0, true)) return null
    const gift: unknown = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
    if (!validWords(gift) || !('id' in gift) || typeof gift.id !== 'string' || !/^[0-9a-f]{8}(?:[0-9a-f]{16})?$/.test(gift.id)) return null
    if (!required.every(key => gift[key].trim())) return null
    return { ...Object.fromEntries(fields.map(key => [key, gift[key]])) as Words, id: gift.id }
  } catch {
    return null
  }
}

export function readDraft(): { words: Words; step: number } {
  if (tabDraft) return tabDraft
  try {
    const draft = JSON.parse(localStorage.getItem(draftKey) || 'null')
    if (draft && validWords(draft.words)) {
      const step = Number.isInteger(draft.step) ? Math.min(2, Math.max(0, draft.step)) : 0
      return { words: draft.words, step }
    }
  } catch { /* The studio also works with browser storage disabled. */ }
  return { words: { ...blankWords }, step: 0 }
}

export function saveDraft(words: Words, step: number) {
  try {
    localStorage.setItem(draftKey, JSON.stringify({ words, step }))
    tabDraft = undefined
    return true
  } catch {
    tabDraft = { words: { ...words }, step }
    return false
  }
}
