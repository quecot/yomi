const clamp = x => Math.max(0, Math.min(1, x))
function ease(a, b, t) {
  const u = clamp((t - a) / (b - a))
  return u * u * (3 - 2 * u)
}
const pulse = (t, center, width) => Math.exp(-(((t - center) / width) ** 2))
const mixInk = (rgb, amount) => {
  const from = [219, 255, 119]
  return 'rgb(' + rgb.map((n, i) => Math.round(from[i] + (n - from[i]) * amount)).join(',') + ')'
}

function stroke(c, color, width, ...points) {
  c.strokeStyle = color
  c.lineWidth = width
  c.beginPath()
  c.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  c.stroke()
}
function box(c, color, x, y, w, h, r) {
  c.fillStyle = color
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fill()
}
function dot(c, color, x, y, r) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, 2 * Math.PI)
  c.fill()
}

// Each car faces out. Wheels ride the rail while the sprung body floats above them.
function carriage(c, lead, travel, accent) {
  const blue = '#183447'
  box(c, '#456273', .8, -5, 29, 3, 1.5)
  for (const x of [6, 25]) {
    c.save()
    c.translate(x, -2.6)
    c.rotate((lead ? 1 : -1) * travel / 2.6)
    dot(c, '#101e29', 0, 0, 2.9)
    dot(c, '#88a7ad', 0, 0, 1.75)
    stroke(c, blue, 1.05, -.8, 0, .8, 0)
    c.restore()
  }
  const bounce = Math.sin(.42 * travel + (lead ? 0 : 1.4))
  c.translate(0, .37 * bounce)
  c.rotate(.011 * Math.cos(.42 * travel))
  if (lead) {
    // Folding diamond current collector.
    stroke(c, '#a2cdd2', 1, 9, -17, 5.8, -19.5, 10, -22, 14, -19.5, 9, -17)
    stroke(c, '#e4fbec', 1.1, 7, -22, 13, -22)
  }
  box(c, '#77999b', 18, -18.4, 8, 2.7, 1.2)
  box(c, '#a8c5c6', 3.6, -18, 10, 2, 1)
  c.beginPath()
  c.moveTo(2, -17)
  c.lineTo(25.2, -17)
  c.quadraticCurveTo(30, -17, 31, -12)
  c.lineTo(32, -7)
  c.quadraticCurveTo(32.6, -3.7, 29, -3.7)
  c.lineTo(2, -3.7)
  c.quadraticCurveTo(0, -3.7, 0, -6)
  c.lineTo(0, -15)
  c.quadraticCurveTo(0, -17, 2, -17)
  c.fillStyle = '#fff6d9'
  c.fill()
  c.save()
  c.clip()
  c.fillStyle = accent
  c.fillRect(-1, -8.4, 34, 4.8)
  c.fillStyle = '#318e83'
  c.fillRect(-1, -5.1, 34, 1.5)
  box(c, blue, 24.7, -15.3, 8, 6.5, 1.9)
  stroke(c, '#7fc7ca', 1.3, 28.6, -14, 26.9, -10.8)
  c.restore()

  box(c, '#b0d5c5', 9.1, -15.5, 5.7, 11.3, .8)
  for (const x of [2, 10, 16]) {
    box(c, blue, x, -14.7, x === 10 ? 4 : 6.8, 5.1, .95)
  }
  box(c, '#ffce76', lead ? 16.8 : 2.8, -14, 5.2, 3.6, .6)
  stroke(c, '#83bcc3', 1, lead ? 6.7 : 20.7, -13.6, lead ? 5 : 19, -10.8)
  stroke(c, '#6f989b', .72, 12, -15, 12, -4.7)
  box(c, lead ? '#fff8ae' : '#fc7258', 29, -8.2, 3, 2.3, 1)
}

function train({ctx: c, t, w, em, count, ink, glyph, accent}) {
  const unit = em / 28
  const width = w / unit
  const edge = width / 2 + 16
  const s = Math.min(1.06, (edge - 3) / 33)
  const u = 2 * clamp((t - .02) / .92) - 1
  const x = (edge + 33 * s) * u * (.56 + .44 * u * u)
  const alpha = ease(0, .09, t) * ease(1, .89, t)
  if (!alpha) return

  ink({y: unit * (.85 * pulse(t, .07, .04) - .55 * pulse(t, .47, .25)) * alpha})
  for (let i = 0; i < count; i++) {
    const dx = (x - width * ((i + .5) / count - .5)) / s
    const lift = pulse(dx, -19, 12) + .46 * pulse(dx, 13, 10)
    glyph(i, {
      y: unit * alpha * (.75 * pulse(dx, -35, 6) - 2 * lift + .5 * pulse(dx, 0, 6)),
      rotate: .034 * alpha * (pulse(dx, -25, 8) - pulse(dx, -10, 8)),
      color: mixInk([171, 255, 228], alpha * pulse(dx, -5, 30)),
    })
  }

  c.save()
  c.scale(unit, unit)
  c.translate(0, 36.8)
  c.globalAlpha *= alpha
  c.lineCap = c.lineJoin = 'round'
  const start = edge * (2 * ease(.78, .99, t) - 1)
  const end = edge * (2 * ease(.01, .23, t) - 1)
  for (let k = Math.ceil(start / 6); 6 * k < end; k++) {
    stroke(c, '#486674', 1.55, 6 * k - .65, 2.6, 6 * k + .65, .35)
  }
  stroke(c, '#99cfc4', 1.35, start, .4, end, .4)
  c.beginPath()
  c.rect(-edge, -28, 2 * edge, 30)
  c.clip()
  c.translate(x, 0)
  c.scale(s, s)

  const lamp = c.createLinearGradient(31, 0, 45, 0)
  lamp.addColorStop(0, '#ffe992cc')
  lamp.addColorStop(1, '#ffdf7200')
  c.fillStyle = lamp
  c.beginPath()
  c.moveTo(30, -7)
  c.lineTo(45, -11)
  c.lineTo(45, -.6)
  c.closePath()
  c.fill()
  for (let i = 0; i < 2; i++) {
    const z = 35 + i * 3 + Math.sin(x * .29) * 1.25
    stroke(c, i ? '#7caba7' : accent, 1.2, -z, -7 - i * 5, -z - 6 - i * 4, -7 - i * 5)
  }
  stroke(c, '#75989a', 2, -3, -6, 3, -6)
  for (const direction of [-1, 1]) {
    c.save()
    c.scale(direction, 1)
    c.translate(1, 0)
    carriage(c, direction > 0, x / s, accent)
    c.restore()
  }
  c.restore()
}

function tower(c, x, height, t, accent) {
  c.save()
  c.translate(x, 0)
  c.scale(1, height / 28)
  for (const side of [-1, 1]) {
    c.beginPath()
    c.moveTo(side * 5.6, 0)
    c.quadraticCurveTo(side * 1.1, -9, side * 1.1, -18)
    c.strokeStyle = accent
    c.lineWidth = 1.6
    c.stroke()
  }
  stroke(c, '#ffab9b', 1, -3.4, -4, 2, -10, -1.8, -15)
  stroke(c, '#ffab9b', 1, 3.4, -4, -2, -10, 1.8, -15)
  stroke(c, accent, 1.55, 0, -17, 0, -26.6)
  box(c, accent, -3.45, -19.8, 6.9, 3.2, .9)
  box(c, '#ffebac', -3.5, -18.8, 7, 1.15, .35)
  box(c, '#ffe4bd', -3.3, -10.5, 6.6, 1.5, .55)
  dot(c, '#fff5d1', 0, -26.7, .92 + .57 * pulse(t, .5, .058))
  c.restore()
}

function city({ctx: c, t, w, em, ruby, count, glyph, ink, accent}) {
  const alpha = ease(0, .105, t) * ease(1, .86, t)
  if (!alpha) return
  const unit = em / 28
  const span = Math.min(152, w / unit + 23)
  const height = ruby ? 16.5 : 27
  const horizon = ruby ? -29 : -16
  const blocks = Math.max(5, Math.round(span / 10) | 1)
  const step = span / blocks
  const mast = Math.floor(blocks * .63)
  const lit = ease(.08, .46, t) * ease(.97, .75, t)
  ink({y: unit * alpha * (.7 * pulse(t, .1, .055) - .75 * lit),
    shadow: '0 0 ' + (.3 * em) + 'px rgba(255,122,180,' + (.38 * lit) + ')'})
  for (let i = 0; i < count; i++) {
    const p = (i + .5) / count
    const glow = ease(.08 + .21 * p, .25 + .21 * p, t) * ease(.99 - .1 * p, .79 - .1 * p, t)
    glyph(i, {
      y: -unit * 1.25 * pulse(t, .2 + .19 * p, .075) * alpha,
      scaleY: 1 + .042 * glow,
      color: mixInk([255 - 79 * p, 195 + 50 * p, 203 + 52 * p], glow),
    })
  }

  c.save()
  c.scale(unit, unit)
  c.globalAlpha *= alpha
  c.lineCap = c.lineJoin = 'round'
  c.save()
  c.translate(0, horizon)
  const disk = ease(.015, .37, t) * ease(.98, .67, t)
  const moonX = -span * .225
  const radius = height * .268
  c.save()
  c.beginPath()
  c.rect(-span / 2, -height * 1.1, span, height * 1.1)
  c.clip()
  const sunset = c.createLinearGradient(0, -.94 * height, 0, 0)
  sunset.addColorStop(0, '#fff3a9')
  sunset.addColorStop(.55, '#ff947f')
  sunset.addColorStop(1, accent)
  dot(c, sunset, moonX, -height * (.96 * disk - .27), radius)
  c.restore()

  // Back row catches the sunset before the office lights come on.
  for (let i = 1; i < blocks; i++) {
    const x = -span / 2 + step * i
    const rise = ease(.01 + i / blocks * .06, .27, t) * ease(.965, .765, t)
    const h = height * rise * (.43 + .19 * Math.cos(i * 2.5))
    if (h > .1) box(c, i % 2 ? '#514273' : '#674278', x - step * .51, -h, step, h, .65)
  }
  for (let i = 0; i < blocks; i++) {
    const x = -span / 2 + (i + .5) * step
    const beat = .125 * i / blocks
    const rise = ease(.018 + beat, .28 + beat, t) * ease(.98 - beat, .8 - beat, t)
    if (rise < .01) continue
    if (i === mast) {
      tower(c, x, height * rise, t, accent)
      continue
    }
    const h = height * rise * [.32, .55, .39, .71, .34, .47, .67][i % 7]
    const bw = step - 1.15
    const sign = i % 3 === 1 ? '#76e7ee' : i % 3 === 2 ? accent : '#ffcb87'
    const left = x - bw / 2
    if (i % 3 === 1) box(c, '#405675', left + bw * .27, -h - 2 * rise, bw * .54, 3 * rise, .4)
    box(c, i % 2 ? '#253855' : '#303356', left, -h, bw, h, .65)
    stroke(c, sign, 1.25, left + .5, -h, left + bw - .5, -h)
    const columns = bw > 9 ? 3 : 2
    for (let r = 0; 3 * r + 3.4 < h; r++) {
      for (let col = 0; col < columns; col++) {
        const code = (i * 19 + r * 13 + col * 7) % 17
        const switchOn = ease(.15 + code * .014, .24 + code * .014, t)
        const glow = switchOn * (1 - .74 * pulse(t, .53 + .016 * code, .042))
        if (code % 5 === 0 || glow < .01) continue
        c.save()
        c.globalAlpha *= glow * rise
        const wx = left + (col + .5) * bw / columns
        box(c, code % 3 === 1 ? '#ffe7a3' : sign, wx - .83, -h + 2.05 + r * 3, 1.66, 1.57, .3)
        c.restore()
      }
    }
  }
  c.restore()

  // A few broken, gently drifting strips of the same light in the canal.
  for (let i = 0; i < blocks; i++) {
    const x = -span / 2 + (i + .5) * step
    const color = i === mast ? accent : ['#ffcb87', '#76e7ee', accent][i % 3]
    const rows = i === mast ? 7 : 3 + i % 3
    for (let r = 0; r < rows; r++) {
      const wave = Math.sin(t * 14 + r * .88 + i * 3.3)
      const dx = wave * (1 + r * .26)
      const y = 17.6 + 2.55 * r + wave * .43
      const half = step * (.31 + .095 * wave) * (1 - r / rows)
      c.save()
      c.globalAlpha *= lit * (.73 - .48 * r / rows) * (.82 + .18 * wave)
      stroke(c, color, 1.48 - .1 * r, x + dx - half, y, x + dx + half, y)
      c.restore()
    }
  }
  c.restore()
}

export default [
  {
    id: 'train',
    color: '#80ebbc',
    duration: 2340,
    words: {
      es: ["tren", "trenes", "ferrocarril", "vagón", "tranvía", "vagones", "tranvías"],
      ca: ["tren", "trens", "ferrocarril", "vagó", "tramvia", "vagons", "tramvies"],
      en: ["train", "trains", "railway", "tram", "streetcar"],
      ja: ["電車", "でんしゃ", "列車", "れっしゃ", "汽車", "終電", "しゅうでん", "始発電車", "しはつでんしゃ"],
    },
    draw: train,
  },
  {
    id: 'city',
    color: '#ff85b3',
    duration: 2540,
    words: {
      es: ["ciudad", "ciudades", "urbe", "metrópolis", "rascacielos"],
      ca: ["ciutat", "ciutats", "urbs", "metròpoli", "gratacel"],
      en: ["city", "cities", "town", "metropolis", "downtown"],
      ja: ["街", "まち", "都会", "とかい", "都市", "大都会", "街並み", "まちなみ", "だいとかい", "町"],
    },
    draw: city,
  },
]
