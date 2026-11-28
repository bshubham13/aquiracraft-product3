type RGB = [number, number, number]

function color(a: RGB, b: RGB, t: number) {
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`
}

export function randomFrom(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function ridge(x: number, band: number) {
  const a = x * (8 + band * 0.85) + band * 1.84
  return Math.sin(a) * .050 + Math.sin(a * 2.43 + .9) * .026 + Math.sin(a * 5.77) * .011 + Math.sin(a * 12.17) * .005 + Math.sin(a * 28.5) * .0025
}

function pine(g: CanvasRenderingContext2D, x: number, y: number, h: number, random: () => number) {
  const w = h * (.115 + random() * .055)
  g.fillRect(x - h * .014, y - h * .5, h * .029, h * .52)
  g.beginPath()
  g.moveTo(x, y - h)
  for (let i = 1; i <= 7; i++) {
    const t = i / 7
    g.lineTo(x + w * t * .38, y - h + h * (t - .12))
    g.lineTo(x + w * t * (.82 + random() * .3), y - h + h * t)
  }
  for (let i = 7; i >= 1; i--) {
    const t = i / 7
    g.lineTo(x - w * t * (.82 + random() * .3), y - h + h * t)
    g.lineTo(x - w * t * .38, y - h + h * (t - .12))
  }
  g.closePath()
  g.fill()
}

export function paintLandscape(g: CanvasRenderingContext2D, w: number, h: number, dawn: number, small: boolean) {
  const random = randomFrom(28349)
  const moonX = w * (small ? .82 : .851)
  const moonY = h * (small ? .625 : .17)
  const short = Math.min(w, h)
  const night = g.createLinearGradient(0, 0, w * .18, h)
  night.addColorStop(0, color([23, 22, 37], [58, 48, 77], dawn))
  night.addColorStop(.43, color([36, 35, 55], [117, 86, 109], dawn))
  night.addColorStop(.76, color([83, 63, 83], [208, 146, 137], dawn))
  night.addColorStop(1, color([52, 43, 66], [165, 117, 131], dawn))
  g.fillStyle = night
  g.fillRect(0, 0, w, h)

  g.save()
  g.translate(w * .78, h * .82)
  g.scale(1, .38)
  const glow = g.createRadialGradient(0, 0, 0, 0, 0, w * .65)
  glow.addColorStop(0, `rgba(248,160,132,${.6 + dawn * .17})`)
  glow.addColorStop(.36, 'rgba(189,124,133,.35)')
  glow.addColorStop(1, 'rgba(151,102,136,0)')
  g.fillStyle = glow
  g.fillRect(-w, -h * 3, w * 2, h * 6)
  g.restore()

  // Stars use the same sky coordinates on every visit.
  const stars = Math.round(w * h / 2200)
  for (let i = 0; i < stars; i++) {
    const x = random() * w, y = random() * h * .85, bright = random()
    g.fillStyle = `rgba(250,222,201,${(.2 + bright * .65) * (1 - dawn * .8)})`
    const radius = .32 + bright * .63
    g.beginPath()
    g.arc(x, y, radius, 0, Math.PI * 2)
    g.fill()
    if (bright > .955 && x > w * .4) {
      g.fillRect(x - 2.2, y - .3, 4.4, .6)
      g.fillRect(x - .3, y - 2.2, .6, 4.4)
    }
  }

  // A sliver of warm lunar light, with earthshine visible on the dark side.
  const mr = Math.max(12, short * .037)
  const halo = g.createRadialGradient(moonX, moonY, 0, moonX, moonY, mr * 4.7)
  halo.addColorStop(0, 'rgba(255,218,176,.16)')
  halo.addColorStop(1, 'rgba(255,218,176,0)')
  g.fillStyle = halo
  g.fillRect(moonX - mr * 5, moonY - mr * 5, mr * 10, mr * 10)
  g.save()
  g.translate(moonX, moonY)
  g.rotate(-.52)
  g.fillStyle = 'rgba(193,161,165,.12)'
  g.beginPath()
  g.arc(0, 0, mr, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = '#f2d4b7'
  g.beginPath()
  g.arc(0, 0, mr, -Math.PI * .5, Math.PI * .5)
  g.bezierCurveTo(mr * .89, mr * .73, mr * .89, -mr * .73, 0, -mr)
  g.fill()
  g.restore()

  // The rings are centered behind the receiver, like a signal travelling across the valley.
  const sx = w * (small ? .53 : .75), sy = h * (small ? .78 : .62)
  g.lineWidth = .8
  for (let i = 0; i < 4; i++) {
    g.strokeStyle = `rgba(227,183,179,${.095 - i * .013})`
    g.beginPath()
    g.arc(sx, sy, short * (.25 + i * .143), 0, Math.PI * 2)
    g.stroke()
  }

  if (dawn > .5) {
    const x = w * (small ? .23 : .915), y = h * .69, r = short * .066
    const sun = g.createRadialGradient(x, y, r * .7, x, y, r * 4.8)
    sun.addColorStop(0, '#ffe1b0')
    sun.addColorStop(.12, '#f4bc9e')
    sun.addColorStop(1, 'rgba(248,181,147,0)')
    g.fillStyle = sun
    g.fillRect(x - r * 5, y - r * 5, r * 10, r * 10)
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = '#fee2b7'; g.fill()
  }

  const bands: [number, RGB, RGB][] = [
    [.70, [107, 82, 99], [180, 127, 138]], [.77, [86, 68, 89], [150, 110, 131]],
    [.835, [68, 55, 76], [114, 88, 113]], [.9, [48, 41, 62], [79, 67, 91]], [.963, [33, 30, 44], [53, 47, 65]],
  ]
  bands.forEach(([level, duskColor, dawnColor], i) => {
    const heightAt = (x: number) => h * (level + ridge(x / w, i) * (small ? .57 : 1))
    g.fillStyle = color(duskColor, dawnColor, dawn)
    g.beginPath()
    g.moveTo(-4, h + 2)
    for (let x = -4; x <= w + 4; x += 3) g.lineTo(x, heightAt(x))
    g.lineTo(w + 4, h + 2)
    g.closePath()
    g.fill()
    if (i >= 2) {
      const spacing = i === 2 ? 4 : i === 3 ? 6 : 10
      for (let x = -5; x < w + 8; x += spacing * (.4 + random())) {
        const edge = Math.pow(Math.abs(x / w - .7), 2) * 2
        const height = h * (.006 + random() * .014 + edge * .018) * (i - 1)
        pine(g, x, heightAt(x) + 1, height, random)
      }
    }
  })
  // Taller silhouettes frame the station at the edge of the hillside.
  g.fillStyle = color([29, 27, 40], [47, 42, 59], dawn)
  for (let i = 0; i < 20; i++) {
    const x = w * (.90 + random() * .13)
    pine(g, x, h * 1.035, h * (.095 + random() * .19) * (small ? .74 : 1), random)
  }

  const shade = g.createLinearGradient(0, 0, small ? w * 1.7 : w, 0)
  shade.addColorStop(0, 'rgba(22,20,30,.97)')
  shade.addColorStop(.27, 'rgba(22,20,30,.90)')
  shade.addColorStop(.48, 'rgba(22,20,30,.35)')
  shade.addColorStop(.76, 'rgba(22,20,30,0)')
  if (!small) {
    g.fillStyle = shade
    g.fillRect(0, 0, w, h)
  }
}
