import type { Broadcast } from './broadcast'
import { frequencyFor } from './broadcast'
import { paintLandscape } from './scene/landscape'
import { paintRadio } from './scene/radioPainter'

function wrap(g: CanvasRenderingContext2D, value: string, width: number) {
  const lines: string[] = []
  for (const para of value.split('\n')) {
    let line = ''
    for (const word of para.split(/\s+/u)) {
      if (line && g.measureText(`${line} ${word}`).width > width) { lines.push(line); line = '' }
      for (const char of word) {
        if (g.measureText(line + char).width > width) { lines.push(line); line = '' }
        line += char
      }
      line += ' '
    }
    lines.push(line.trimEnd())
  }
  return lines
}

export async function saveStationCard(gift: Broadcast) {
  await document.fonts.ready
  const canvas = document.createElement('canvas')
  canvas.width = 1000
  const g = canvas.getContext('2d')
  if (!g) throw new Error('Canvas unavailable')
  const width = 840, freq = frequencyFor(gift.id)
  g.font = '40px "Instrument Serif", Georgia, serif'
  const moment = wrap(g, gift.future || gift.miss, width)
  g.font = '32px "Instrument Serif", Georgia, serif'
  const signature = wrap(g, `From ${gift.from}, for ${gift.to}`, width)
  canvas.height = 860 + moment.length * 49 + signature.length * 39
  paintLandscape(g, 1000, 515, 1, false)
  g.save(); g.translate(468, 154); g.scale(.77, .77); paintRadio(g, freq, true); g.restore()
  g.fillStyle = '#f2d5b8'; g.font = '18px monospace'
  g.fillText('A Q U I R A C R A F T', 60, 69)
  g.fillStyle = '#f8eada'; g.font = '94px "Instrument Serif", Georgia, serif'
  g.fillText('Between', 60, 232)
  g.font = 'italic 94px "Instrument Serif", Georgia, serif'; g.fillStyle = '#f0b18f'
  g.fillText('Us FM.', 60, 320)
  g.fillStyle = '#ebd9bd'; g.fillRect(0, 515, 1000, canvas.height - 515)
  g.fillStyle = '#705345'; g.font = '18px monospace'
  g.fillText('YOUR STATION CARD', 80, 584)
  g.textAlign = 'right'; g.fillText(`FM ${freq.toFixed(1)} MHz`, 920, 584); g.textAlign = 'left'
  g.strokeStyle = '#a98d75'; g.setLineDash([4, 7]); g.beginPath(); g.moveTo(80, 612); g.lineTo(920, 612); g.stroke(); g.setLineDash([])
  g.fillStyle = '#5c443c'; g.font = '17px monospace'; g.fillText(gift.future ? 'WHEN WE MEET AGAIN' : 'WHAT I MISS', 80, 674)
  g.fillStyle = '#352a2e'; g.font = '40px "Instrument Serif", Georgia, serif'
  moment.forEach((line, i) => g.fillText(line, 80, 740 + i * 49, width))
  g.fillStyle = '#745746'; g.font = '32px "Instrument Serif", Georgia, serif'
  signature.forEach((line, i) => g.fillText(line, 80, 800 + moment.length * 49 + i * 39, width))
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('Image unavailable')
  const url = URL.createObjectURL(blob)
  const download = document.createElement('a')
  download.href = url; download.download = `between-us-fm-${freq.toFixed(1)}.png`
  document.body.append(download); download.click(); download.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 60000)
}
