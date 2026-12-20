const clamp = n => Math.min(1, Math.max(0, n))
const mix = (a, b, k) => a + (b - a) * k
function smooth(a, b, t) {
  const u = clamp((t - a) / (b - a))
  return u * u * (3 - 2 * u)
}

function dot(c, x, y, r, color) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fill()
}

// Pinched sides give the little glints long, tapered points.
function glint(c, x, y, r, tilt, color) {
  if (r < .002) return
  c.save()
  c.translate(x, y)
  c.rotate(tilt)
  c.scale(.82 * r, r)
  c.fillStyle = color
  c.beginPath()
  c.moveTo(0, -1)
  c.quadraticCurveTo(.1, -.1, 1, 0)
  c.quadraticCurveTo(.1, .1, 0, 1)
  c.quadraticCurveTo(-.1, .1, -1, 0)
  c.quadraticCurveTo(-.1, -.1, 0, -1)
  c.fill()
  c.restore()
}

function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color + '88')
  g.addColorStop(1, color + '00')
  dot(c, x, y, r, g)
}

function stars({ctx: c, t, w, em, ruby, count, glyph, accent}) {
  const visible = smooth(0, .085, t) * (1 - smooth(.77, 1, t))
  if (!visible) return
  const span = w / em + .15
  const heights = span < 1.85 ? [0, 1, .16, .91] : [0, .87, .39, .68, .07, 1]
  const last = heights.length - 1
  const travel = clamp((t - .01) / .46)
  const progress = 1 - (1 - travel) ** 1.3
  const depart = smooth(.65, .92, t)
  const points = heights.map((h, i) => [
    (i / last - .5) * span,
    (ruby ? 1.24 : -.73) - .46 * h + .023 * Math.sin(9 * t - i)
  ])

  for (let i = 0; i < count; i++) {
    const u = (i + .5) / count
    const dt = t - (.01 + .46 * (1 - (1 - u) ** (1 / 1.3)))
    const lift = smooth(-.095, .018, dt) * (1 - smooth(.018, .205, dt))
    const bounce = smooth(.105, .205, dt) * (1 - smooth(.205, .315, dt))
    const light = lift * visible
    glyph(i, {
      y: (ruby ? 1 : -1) * em * (.085 * light - .021 * bounce),
      rotate: .043 * light * Math.sin(12 * dt - 1),
      scale: 1 + .057 * light,
      color: `rgb(${219 + light * 35},255,${119 + light * 136})`,
      shadow: `0 0 ${.31 * em}px rgba(157,198,255,${.78 * light})`
    })
  }

  c.save()
  c.scale(em, em)
  c.globalAlpha *= visible
  c.lineCap = 'round'
  let [x, y] = points[0]
  for (let i = 0; i <= last; i++) {
    const [px, py] = points[i]
    const phase = progress * last - i
    if (i) {
      const k = clamp(phase + 1)
      const [ax, ay] = points[i - 1]
      x = mix(ax, px, k)
      y = mix(ay, py, k)
      c.beginPath()
      c.moveTo(ax, ay)
      c.lineTo(x, y)
      c.lineWidth = .076
      c.strokeStyle = '#80abff30'
      c.stroke()
      c.lineWidth = .035
      c.strokeStyle = '#b4d4ffda'
      c.stroke()
    }
    if (phase < 0) break
    const size = (i % 2 ? .072 : .111) + .045 * (1 - smooth(0, .6, phase))
    glow(c, x, y, .16, accent)
    if (i % 2) dot(c, x, y, size * .68, '#f8faff')
    else glint(c, x, y, size, -.16, '#f8faff')
  }

  // A short, bowed ribbon follows the needle. It lifts off the final stitch.
  x += .31 * depart
  y -= .32 * depart
  const flare = smooth(.34, .48, t) * (1 - smooth(.57, .8, t))
  const tail = Math.min(.84, .5 * span) * smooth(.01, .13, t) * (1 - .8 * depart)
  c.globalAlpha *= 1 - depart
  c.beginPath()
  c.moveTo(x, y - .039)
  c.quadraticCurveTo(x - tail * .42, y + .24, x - tail, y + .175)
  c.quadraticCurveTo(x - tail * .38, y + .34, x + .01, y + .025)
  c.fillStyle = '#ffe5a3'
  c.fill()
  glow(c, x, y, .35, '#ffcc73')
  glint(c, x, y, .192 + .083 * flare, .28, '#ffcf75')
  glint(c, x, y, .133 + .066 * flare, .28, '#fffdf1')
  glint(c, x + .21, y - .13, .072 * flare, .12, '#fff1c3')
  glint(c, x - .25, y - .11, .052 * flare, .26, '#e3f4ff')
  c.restore()
}

function moon({ctx: c, t, w, em, ruby, count, ink, glyph, accent}) {
  const visible = smooth(0, .1, t) * (1 - smooth(.81, 1, t))
  if (!visible) return
  const rise = smooth(.045, .4, t)
  const fall = smooth(.68, 1, t)
  const tide = rise - fall
  const dip = smooth(0, .09, t) - smooth(.09, .23, t)
  const float = Math.sin((t - .46) * 10)
  const mx = Math.min(.72, .17 * w / em) + .12 * (t - .5)
  const my = (ruby ? 1.39 : -.68) - (ruby ? .37 : .47) * tide + .036 * float
  const radius = .398 * (.24 + .76 * tide)
  ink({
    y: em * (.035 * dip - .051 * tide),
    rotate: -.024 * tide,
    shadow: `0 0 ${.29 * em}px rgba(255,209,118,${.42 * tide})`
  })
  for (let i = 0; i < count; i++) {
    const wave = Math.sin(9 * t - 2.8 * (i + .5) / count)
    const light = tide * (.86 + .14 * wave)
    glyph(i, {
      y: .028 * em * wave * tide,
      color: `rgb(${219 + light * 36},${255 - light * 14},${119 + light * 51})`
    })
  }
  c.save()
  c.scale(em, em)
  c.globalAlpha *= visible
  c.save()
  c.translate(mx, my)
  c.rotate(-.56 * (1 - rise) + .15 * float + .38 * fall)
  c.scale(radius, radius)
  glow(c, 0, 0, 1.5, accent)
  const gold = c.createLinearGradient(-.35, -.8, .33, 1)
  gold.addColorStop(0, '#fffbe2')
  gold.addColorStop(.65, accent)
  gold.addColorStop(1, '#f6aa56')
  c.fillStyle = gold
  c.beginPath()
  c.moveTo(.12, -.99)
  c.bezierCurveTo(-.57, -.55, -.07, .57, .89, .44)
  c.bezierCurveTo(.52, 1.28, -.76, 1.11, -.97, .17)
  c.bezierCurveTo(-1.12, -.47, -.56, -1.09, .12, -.99)
  c.fill()
  dot(c, -.66, -.16, .108, '#ecad557f')
  dot(c, -.52, -.38, .051, '#ecad5599')
  dot(c, .06, .67, .072, '#ef984ea6')
  c.restore()

  glint(c, mx + .22, my - .115, .112 * tide, -.15, '#fffbd9')
  glint(c, mx - .65, my - .11, .113 * tide * (.86 + .14 * float), .18, accent)
  glint(c, mx + .62, my + .12, .072 * tide, -.12, '#dae4ff')

  // A low bank of cloud glides across the bottom tip as the moon rises.
  c.translate(mx - .51 + .41 * smooth(0, 1, t), (ruby ? 1.395 : -.78) + .018 * float)
  const cloud = c.createLinearGradient(0, -.225, 0, .065)
  cloud.addColorStop(0, '#f3f4ff')
  cloud.addColorStop(1, '#95adea')
  c.fillStyle = cloud
  c.beginPath()
  c.moveTo(-.52, .048)
  c.quadraticCurveTo(-.51, -.055, -.36, -.073)
  c.bezierCurveTo(-.315, -.264, -.07, -.277, -.002, -.11)
  c.quadraticCurveTo(.142, -.18, .225, -.033)
  c.quadraticCurveTo(.404, -.044, .452, .043)
  c.bezierCurveTo(.34, .083, -.35, .09, -.52, .048)
  c.fill()
  c.strokeStyle = '#b7caff'
  c.lineCap = 'round'
  c.lineWidth = .036
  c.beginPath()
  c.moveTo(-.607, .142)
  c.lineTo(-.28, .142)
  c.stroke()
  c.restore()
}

export default [
  {
    id: 'star', color: '#aaccff', duration: 2280,
    words: {
      es: ["estrella", "estrellas", "estrellita", "estrellitas", "lucero", "luceros", "estrella fugaz", "estrellas fugaces", "constelación", "constelaciones"],
      ca: ["estrella", "estrelles", "estel", "estels", "estrelleta", "estrelletes", "estel fugaç", "estels fugaços", "estrella fugaç", "estrelles fugaces", "constel·lació", "constel·lacions"],
      en: ["star", "stars", "starlight", "starry", "starshine", "starfall", "shooting star", "shooting stars", "constellation", "constellations"],
      ja: ["星", "ほし", "星々", "ほしぼし", "流れ星", "ながれぼし", "星座", "せいざ", "星空", "ほしぞら", "星屑", "ほしくず"],
    },
    draw: stars
  },
  {
    id: 'moon', color: '#ffdf8a', duration: 2460,
    words: {
      es: ["luna", "lunas", "lunita", "lunitas", "media luna", "luna llena", "luz de luna", "rayo de luna", "eclipse lunar", "plenilunio", "novilunio"],
      ca: ["lluna", "llunes", "lluneta", "llunetes", "lluna plena", "clar de lluna", "mitja lluna", "eclipsi lunar", "pleniluni", "noviluni"],
      en: ["moon", "moons", "moonlit", "moonlight", "moonbeam", "moonbeams", "lunar", "crescent"],
      ja: ["月", "つき", "三日月", "みかづき", "満月", "まんげつ", "月明かり", "つきあかり", "月明り", "月光", "げっこう", "月夜", "つきよ"],
    },
    draw: moon
  }
]
