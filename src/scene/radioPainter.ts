import { randomFrom } from './landscape'

type Paint = string | CanvasGradient
const tau = Math.PI * 2

export function paintRadio(g: CanvasRenderingContext2D, frequency: number, lit: boolean, withIndicators = true) {
  const random = randomFrom(7478)
  const gradient = (x: number, y: number, x2: number, y2: number, stops: string[]) => {
    const fill = g.createLinearGradient(x, y, x2, y2)
    stops.forEach((v, i) => fill.addColorStop(i / (stops.length - 1), v))
    return fill
  }
  const box = (x: number, y: number, w: number, h: number, r: number, fill: Paint, stroke?: Paint, lineWidth = 1) => {
    g.beginPath()
    g.roundRect(x, y, w, h, r)
    g.fillStyle = fill
    g.fill()
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lineWidth; g.stroke() }
  }
  const line = (x: number, y: number, x2: number, y2: number, width: number, fill: Paint) => {
    g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.strokeStyle = fill; g.lineWidth = width; g.stroke()
  }
  const oval = (x: number, y: number, rx: number, ry: number, fill: Paint) => {
    g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, tau); g.fillStyle = fill; g.fill()
  }
  const label = (s: string, x: number, y: number, font: string, fill: string, align: CanvasTextAlign = 'left') => {
    g.fillStyle = fill; g.textAlign = align; g.font = font; g.fillText(s, x, y)
  }

  g.save()
  g.translate(320, 385)
  g.scale(1, .105)
  const shadow = g.createRadialGradient(0, 0, 20, 0, 0, 298)
  shadow.addColorStop(0, 'rgba(12,9,18,.82)')
  shadow.addColorStop(.65, 'rgba(16,12,20,.49)')
  shadow.addColorStop(1, 'rgba(16,12,20,0)')
  g.fillStyle = shadow; g.fillRect(-300, -300, 600, 600)
  g.restore()

  // All the hardware shares the perspective of the front baffle.
  g.save()
  g.transform(1, -.055, .012, .97, 61, 177)
  g.lineCap = 'round'

  // Telescopic aerial, ferrules and ball tip.
  line(399, -14, 529, -139, 6.2, '#594752')
  for (let i = 0; i < 3; i++) {
    const t = i / 3, e = (i + 1) / 3
    const x = 399 + 130 * t, y = -14 - 125 * t, x2 = 399 + 130 * e, y2 = -14 - 125 * e
    line(x, y, x2, y2, 5.6 - i * 1.25, '#8d827e')
    line(x - .9, y - .9, x2 - .9, y2 - .9, 1.8 - i * .35, '#e4cfbb')
    line(x2 - 1.6, y2 + 1.5, x2, y2, 6.1 - i, '#6d6468')
  }
  oval(530, -140, 3.9, 3.9, gradient(527, -143, 533, -137, ['#ffddbc', '#91817f', '#493840']))

  // A stitched leather handle with a highlight on its folded top edge.
  const strap = (dx: number, dy: number, width: number, ink: Paint) => {
    g.beginPath()
    g.moveTo(111 + dx, -11 + dy); g.lineTo(111 + dx, -56 + dy)
    g.quadraticCurveTo(111 + dx, -78 + dy, 133 + dx, -78 + dy)
    g.lineTo(316 + dx, -78 + dy); g.quadraticCurveTo(336 + dx, -78 + dy, 336 + dx, -58 + dy)
    g.lineTo(336 + dx, -15 + dy); g.strokeStyle = ink; g.lineWidth = width; g.stroke()
  }
  strap(6, -3, 17, '#4b2f31')
  strap(4, -5, 15, gradient(0, -90, 0, -4, ['#e4a67c', '#9b644f', '#8a584d']))
  strap(0, 0, 14, gradient(0, -86, 0, -5, ['#ba8264', '#8d594a', '#61403d']))
  g.setLineDash([2.2, 3.3]); strap(0, -.8, .95, '#dcaa83'); g.setLineDash([])

  // Rubber feet and the thick, rounded walnut enclosure.
  box(29, 211, 83, 25, 7.5, gradient(0, 215, 0, 237, ['#231e23', '#4b3940', '#231c24']))
  box(367, 211, 76, 24, 7, gradient(0, 215, 0, 237, ['#211c23', '#4a383d', '#251d24']))
  const wood = gradient(0, -23, 280, 263, ['#edb38c', '#c58a6c', '#a46653', '#754c47', '#4a3439'])
  for (let layer = 32; layer >= 0; layer--) {
    box(layer * 1.04, -layer * .63, 459, 225, 24, wood)
  }
  g.save()
  g.beginPath(); g.moveTo(444, 0); g.lineTo(491, -10); g.lineTo(491, 190); g.quadraticCurveTo(490, 207, 454, 220); g.closePath(); g.clip()
  for (let i = 0; i < 100; i++) {
    const x = 435 + random() * 70
    line(x, random() * -15, x + random() * 2, 174 + random() * 54, random() * 1.8, i % 2 ? 'rgba(255,213,163,.12)' : 'rgba(59,33,39,.16)')
  }
  g.restore()
  // Chrome handle brackets and the raised row of preset switches.
  for (const x of [111, 336]) {
    oval(x + 3, -10.8, 18, 4.1, '#7c564b')
    box(x - 8, -21, 20, 10, 2.5, gradient(x - 8, 0, x + 12, 0, ['#735d56', '#f2cba1', '#998071', '#755b50']))
    oval(x + 1.8, -20, 10.3, 2, '#c9a88b')
  }
  oval(401, -13.6, 15, 5.4, '#8e6b60')
  oval(400, -17.5, 11.8, 6, gradient(390, -23, 412, -12, ['#f2cda7', '#8d8178', '#4a4144']))
  for (let i = 0; i < 5; i++) {
    const x = 157 + i * 24
    box(x, -10, 21, 8 + (i === 0 ? 0 : 2), 2.5, '#765a50')
    box(x + 2, -12, 19.5, 6, 2, i === 0 ? '#b87a63' : '#dec1a0', '#a7846f', .6)
    line(x + 4, -11, x + 18, -11, .7, '#f2d9ba')
  }

  // Bevelled ivory faceplate, with fine bakelite grain.
  box(0, 0, 459, 225, 24, gradient(0, 0, 458, 225, ['#f2cfa7', '#c79470', '#926956']), '#704e47', 1.2)
  box(3, 2.5, 453, 219.5, 21.8, gradient(0, -15, 427, 260, ['#f4dcba', '#ecd0ac', '#dcba94', '#c19a78']), '#f5d6af', 1.2)
  box(8, 7, 443, 210, 18.5, gradient(100, 0, 300, 242, ['#e7c7a1', '#edd1b1', '#ddbc95', '#c6a17e']), '#b69274', .85)
  for (let i = 0; i < 3500; i++) {
    const x = 13 + random() * 431, y = 13 + random() * 198
    g.fillStyle = i % 2 ? 'rgba(93,65,51,.084)' : 'rgba(255,249,210,.2)'
    g.fillRect(x, y, random() * 1.1 + .15, .6)
  }

  // Recessed amber tuning glass with two calibrated scales and a moving needle.
  box(20, 18, 417, 53, 7, '#b29373', '#f9dfbb', 1.5)
  box(21.5, 18.8, 414, 50, 5.5, gradient(0, 19, 0, 69, ['#4c3934', '#7c5942', '#5e4033']), '#765340')
  box(25, 22, 407, 43, 3, gradient(25, 20, 421, 73, lit ? ['#65503d', '#bd9258', '#dcad6c', '#a27a4d', '#5a4639'] : ['#4e4138', '#90754f', '#ad8c5c', '#776147', '#504237']))
  label('FM', 34, 40, 'bold 9px Arial', '#ffe3ae')
  label('MHz', 32, 54, '6px Arial', '#eed1a1')
  for (let i = 0; i <= 100; i++) {
    const x = 61 + i * 3.54
    line(x, 45, x, 45 - (i % 10 === 0 ? 8 : i % 5 === 0 ? 5 : 3), .75, '#f9d89d')
    if (i % 10 === 0) label(String(88 + i / 5), x, 35.5, '7.8px Arial', '#ffe0a6', 'center')
    if (i % 2 === 0) line(x, 49, x, 49 + (i % 10 === 0 ? 5 : 2.5), .7, '#e9c892')
  }
  line(59, 47, 417, 47, .5, '#f8d1a0')
  box(26, 22.8, 405, 12, 2, gradient(0, 22, 0, 36, ['rgba(246,218,179,.22)', 'rgba(255,240,208,0)']))
  line(29, 64, 428, 64, .8, '#e5c79e')

  // Each perforation catches a lower rim of reflected light.
  box(19, 80, 256, 123, 12, '#b2906d', '#fae0bc', 1.4)
  box(21, 81, 253, 120.5, 10.5, gradient(30, 75, 259, 208, ['#d9bd94', '#c9ab84', '#ad8d69']), '#a98a69', .75)
  g.save()
  g.beginPath(); g.roundRect(24, 84, 247, 114, 8); g.clip()
  for (let row = 0; row < 23; row++) {
    for (let col = 0; col < 48; col++) {
      const x = 24 + col * 5.4 + (row % 2 ? 2.7 : 0), y = 84 + row * 5.2
      oval(x, y + .72, 1.8, 1.85, '#ead1ad')
      oval(x, y, 1.73, 1.68, random() > .4 ? '#5d4b3b' : '#6b5440')
      oval(x, y - .45, 1.22, .75, 'rgba(52,44,35,.64)')
    }
  }
  g.restore()

  label('Between Us', 355, 99, 'italic 20px Georgia', '#644c3e', 'center')
  line(292, 108, 420, 108, .65, '#b29577')
  function knob(x: number, y: number) {
    oval(x + 2.5, y + 4.2, 24, 23.5, 'rgba(97,66,49,.32)')
    oval(x, y, 24.5, 24.5, gradient(x - 20, y - 18, x + 20, y + 22, ['#8b725c', '#e4d1b1', '#826755', '#6d5649']))
    oval(x, y - .2, 21.9, 21.8, gradient(x - 14, y - 21, x + 12, y + 18, ['#ffead0', '#b0997f', '#ddc6a6', '#856d5d']))
    for (let i = 0; i < 64; i++) {
      const a = i * tau / 64
      line(x + Math.cos(a) * 18.5, y + Math.sin(a) * 18.5, x + Math.cos(a) * 21, y + Math.sin(a) * 21, .78, i % 2 ? '#e8d4b6' : '#806d5b')
    }
    oval(x - .5, y - .7, 18, 18, gradient(x - 15, y - 19, x + 15, y + 18, ['#fff0d3', '#d7bea0', '#bda185']))
    oval(x - .7, y - .8, 15.4, 15.4, gradient(x - 16, y + 9, x + 9, y - 10, ['#dbc2a0', '#e5ccac', '#f2dcbd']))
  }
  knob(319, 144)
  knob(393, 144)
  label('V O L U M E', 319, 182, '7px Arial', '#765f4d', 'center')
  label('T U N I N G', 393, 182, '7px Arial', '#765f4d', 'center')
  oval(330, 197, 2.3, 2.3, lit ? '#c15d3e' : '#966e56')
  if (lit) oval(329.7, 196.5, 1, 1, '#ffd79b')
  label('FM   •   STEREO', 339, 199.2, '6.4px Arial', '#846c56')
  g.restore()
  if (withIndicators) paintIndicators(g, frequency, lit ? .28 : 0)
}

export function paintIndicators(g: CanvasRenderingContext2D, frequency: number, volume: number) {
  g.save()
  g.transform(1, -.055, .012, .97, 61, 177)
  const needle = 61 + (frequency - 88) / 20 * 354
  g.fillStyle = 'rgba(60,39,34,.55)'
  g.fillRect(needle + 1.1, 25, 1.35, 36)
  g.fillStyle = '#f58d61'
  g.fillRect(needle - .9, 24, 2.15, 37.5)
  const mark = (x: number, angle: number) => {
    g.beginPath()
    g.moveTo(x + Math.cos(angle) * 8, 144 + Math.sin(angle) * 8)
    g.lineTo(x + Math.cos(angle) * 16, 144 + Math.sin(angle) * 16)
    g.strokeStyle = '#715f50'
    g.lineWidth = 2.1
    g.lineCap = 'round'
    g.stroke()
  }
  mark(319, -2.4 + volume * 4.7)
  mark(393, -2.4 + (frequency - 88) / 20 * 4.7)
  g.restore()
}
