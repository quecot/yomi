const smooth = (a, b, x) => {
  const u = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return u * u * (3 - 2 * u)
}
const pulse = (x, radius) => 1 - smooth(0, radius, Math.abs(x))

function stroke(ctx, color, width) {
  ctx.lineWidth = width
  ctx.strokeStyle = color
  ctx.stroke()
}

function note(ctx, double, color) {
  const head = (x, y) => {
    ctx.beginPath()
    ctx.ellipse(x, y, .11, .074, -.42, 0, 2 * Math.PI)
    ctx.fill()
  }
  ctx.fillStyle = color
  head(-.08, 0)
  ctx.beginPath()
  ctx.moveTo(0, -.025)
  ctx.lineTo(0, -.35)
  if (double) {
    ctx.lineTo(.27, -.393)
    ctx.lineTo(.27, -.078)
    stroke(ctx, color, .042)
    ctx.fillRect(0, -.35, .27, .033)
    head(.19, -.05)
  } else {
    ctx.bezierCurveTo(.036, -.254, .202, -.275, .155, -.105)
    stroke(ctx, color, .045)
    ctx.quadraticCurveTo(.123, -.214, 0, -.215)
    ctx.fill()
  }
}

// Two soft shoes answer each other on alternating eighth notes.
function shoe(ctx, x, side, lift, tap, color) {
  ctx.save()
  ctx.translate(x, .92)
  ctx.scale(side * 1.29, 1.22)
  ctx.beginPath()
  ctx.ellipse(.04, .135, .23 - .09 * lift, .029, 0, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(255,189,160,.22)'
  ctx.fill()
  if (tap > 0) {
    ctx.save()
    ctx.globalAlpha *= tap
    ctx.beginPath()
    ctx.moveTo(.31, .056)
    ctx.lineTo(.408, -.034)
    ctx.moveTo(.34, .123)
    ctx.lineTo(.47, .12)
    stroke(ctx, '#ffe0a0', .04)
    ctx.restore()
  }
  ctx.translate(.085 * lift, -.185 * lift + .018 * tap)
  ctx.rotate(-.44 * lift + .06 * tap)
  ctx.beginPath()
  ctx.moveTo(-.122, -.139)
  ctx.lineTo(-.106, -.032)
  stroke(ctx, '#fff0ce', .105)
  ctx.beginPath()
  ctx.moveTo(-.17, -.145)
  ctx.lineTo(-.077, -.152)
  stroke(ctx, color, .049)
  ctx.beginPath()
  ctx.moveTo(-.168, -.078)
  ctx.quadraticCurveTo(-.079, -.031, .037, -.092)
  ctx.bezierCurveTo(.195, -.17, .31, -.02, .238, .062)
  ctx.quadraticCurveTo(.155, .131, -.166, .081)
  ctx.quadraticCurveTo(-.205, .021, -.168, -.078)
  ctx.fillStyle = color
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(-.148, .081)
  ctx.quadraticCurveTo(.145, .138, .234, .046)
  stroke(ctx, '#fff3d4', .052)
  ctx.beginPath()
  ctx.moveTo(.01, -.062)
  ctx.lineTo(.044, -.008)
  ctx.moveTo(.073, -.088)
  ctx.lineTo(.11, -.034)
  stroke(ctx, '#8f4156', .032)
  ctx.restore()
}

const dance = {
  id: 'dance',
  color: '#ff8ca1',
  duration: 2380,
  words: {
    es: ["baile", "bailar", "baila", "bailo", "bailas", "bailamos", "bailando", "bailarás", "danza", "danzar", "danzando"],
    ca: ["ball", "ballar", "balla", "ballo", "balles", "ballem", "ballant", "dansa", "dansar", "dansant"],
    en: ["dance", "dancing", "dances", "danced", "twirl", "waltz"],
    ja: ["踊り", "おどり", "踊る", "おどる", "踊ろう", "おどろう", "踊って", "おどって", "踊りたい", "おどりたい", "ダンス"],
  },
  draw({ctx, t, w, em, ruby, count, ink, glyph, accent}) {
    if (t <= 0 || t >= 1) return
    const visible = smooth(0, .105, t) * (1 - smooth(.884, 1, t))
    const sway = Math.sin((t - .11) * Math.PI / .17)
    ink({x: .038 * em * sway * visible, rotate: .023 * sway * visible})
    function step(group, offset) {
      let lift = 0, lean = 0, press = 0
      for (let beat = 0; beat < 5; beat++) {
        const sign = beat % 2 ? -1 : 1
        const peak = beat === 4 ? .856 + .01 * group : .141 + .166 * beat + .08 * group + sign * offset
        const d = t - peak
        const rise = pulse(d, beat === 4 ? .079 : .071)
        lift += rise * (beat === 2 || beat === 4 ? 1 : .82)
        lean += sign * rise
        press += pulse(d - .069, .036) + .66 * pulse(d + .066, .025)
      }
      return {lift, lean, press}
    }
    for (let i = 0; i < count; i++) {
      const {lift, lean, press} = step(i % 2, .018 * (i / Math.max(1, count - 1) - .5))
      const side = i % 2 ? 1 : -1
      glyph(i, {
        x: em * side * .031 * lean, y: em * (.036 * press - .165 * lift),
        rotate: side * lean * (ruby ? .065 : .136),
        scaleX: 1 + .052 * press - .02 * lift, scaleY: 1 - .074 * press + .053 * lift,
        color: `rgb(${Math.round(219 + 36 * lift)}, ${Math.round(255 - 50 * lift)}, ${Math.round(119 + 51 * lift)})`
      })
    }
    ctx.save()
    ctx.scale(em, em)
    ctx.globalAlpha *= visible
    ctx.lineCap = ctx.lineJoin = 'round'
    for (let i = 0; i < 2; i++) {
      const side = i ? 1 : -1
      const {lift, press} = step(i, 0)
      const color = i ? '#ffcb70' : accent
      const extent = w / (2 * em)
      shoe(ctx, side * Math.max(.306, Math.min(.67, extent * .46)), side, lift, press, color)
      ctx.save()
      ctx.translate(side * (extent + .043 * sway), (ruby ? -1.16 : -.72) - .09 * lift)
      ctx.rotate(side * (.23 - .15 * sway))
      const size = (.75 + .22 * lift) * (.56 + .44 * visible)
      ctx.scale(size, size)
      note(ctx, !i, color)
      ctx.restore()
    }
    ctx.restore()
  }
}

// All coordinates are in em. Reconstructing the same curve for the trail and
// the fold keeps the plane pointed along its path when scrubbing backwards.
function flightPath(a, ruby) {
  const top = ruby ? -1.29 : -.925
  const right = a + .382
  const knots = [
    [0, -a + .025, .77],
    [.232, -.08, 1.247, -a + .21, 1.08, -.29, 1.28],
    [.301, .122, .875, .16, 1.209, .228, .987],
    [.366, -.289, 1.004, .012, .759, -.26, .81],
    [.49, .69 * a + .117, .913, -.336, 1.34, .39 * a, 1.24],
    [.635, right, -.05, a + .28, .64, right, .401],
    [.775, .59 * a, top, right, top + .36, a + .208, top],
    [1, -a - .17, top + .17, .087 * a, top, -.69 * a, top - .173]
  ]
  return time => {
    const u = Math.min(1, Math.max(0, time))
    const index = knots.findIndex((p, i) => i && u <= p[0])
    const [t0, x0, y0] = knots[index - 1]
    const [t1, x3, y3, x1, y1, x2, y2] = knots[index]
    const s = (u - t0) / (t1 - t0)
    const v = 1 - s
    const value = (p, q, r, end) => p * v ** 3 + 3 * q * v * v * s + 3 * r * v * s * s + end * s ** 3
    return [value(x0, x1, x2, x3), value(y0, y1, y2, y3)]
  }
}

function plane(ctx, open, bank, accent) {
  const panel = (fill, ...points) => {
    ctx.beginPath()
    ctx.moveTo(points[0], points[1])
    for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1])
    ctx.closePath()
    ctx.fillStyle = fill
    ctx.fill()
  }
  const tip = .41, fold = -.205 + .07 * open
  const upper = (.048 + .215 * open) * (1 - .29 * bank)
  const lower = (.076 + .218 * open) * (1 + .21 * bank)
  panel('#82ceff', tip, 0, -.372, -upper, fold, -.012)
  panel('#488abb', tip, 0, fold, -.012, -.235, lower * .761)
  panel(accent, tip, 0, -.235, lower * .761, -.055, .073)
  panel('#f7fffb', tip, 0, -.328, lower, -.079, .042)
  panel('#ccefff', tip, 0, -.079, .042, -.328, lower, -.014, .095)
  panel('#ffffff', tip, 0, -.373, -upper, -.295, -.129 * open)
}

const flight = {
  id: 'flight',
  color: '#8cdcff',
  duration: 2540,
  words: {
    es: ["volar", "vuelo", "vuelos", "vuela", "vuelas", "volamos", "volando", "volé", "volarás"],
    ca: ["volar", "un vol", "en ple vol", "alçar el vol", "aixecar el vol", "volem alt", "vola", "volava", "volant alt", "surto volant", "volaré", "volaràs"],
    en: ["fly", "flying", "flight", "flights", "flew", "flown", "glide", "soar", "soaring"],
    ja: ["飛ぶ", "とぶ", "飛んで", "とんで", "飛ぼう", "とぼう", "飛び立つ", "とびたつ", "飛びたい", "とびたい", "飛んだ", "とんだ"],
  },
  draw({ctx, t, w, em, ruby, room, ink, accent}) {
    if (t <= 0 || t >= 1) return
    const visible = smooth(0, .088, t) * (1 - smooth(.874, 1, t))
    const open = smooth(.036, .188, t)
    const a = w / (2 * em)
    // Bank towards the inside of the verse at the right margin.
    const direction = room && room.right < .8 * em && room.left > room.right ? -1 : 1
    const at = flightPath(a, ruby)
    const [x, y] = at(t)
    const [x0, y0] = at(t - .008)
    const [x1, y1] = at(t + .008)
    const angle = Math.atan2(y1 - y0, x1 - x0)
    const climb = pulse(t - .588, .265)
    ink({
      y: em * (.038 * pulse(t - .12, .105) - .094 * climb + .027 * pulse(t - .87, .09)),
      x: direction * em * .045 * visible * Math.sin(2 * Math.PI * t),
      rotate: direction * (-.039 * climb + .024 * pulse(t - .78, .152)),
      scale: 1 + .024 * climb
    })
    ctx.save()
    ctx.scale(direction * em, em)
    ctx.lineCap = 'round'
    ctx.globalAlpha *= visible
    // Carry the dash phase through the fading sections of the wake.
    ctx.save()
    ctx.setLineDash([.083, .075])
    let px = x, py = y, length = 0
    const opacity = ctx.globalAlpha
    for (let part = 0; part < 9; part++) {
      ctx.globalAlpha = opacity * .83 * (1 - smooth(3, 9, part))
      ctx.lineDashOffset = length
      ctx.beginPath()
      ctx.moveTo(px, py)
      for (let sample = 1; sample <= 10; sample++) {
        const u = t - (10 * part + sample) * .005
        if (u < 0) break
        const [tx, ty] = at(u)
        length += Math.hypot(tx - px, ty - py)
        ctx.lineTo(tx, ty)
        px = tx
        py = ty
      }
      stroke(ctx, accent, .036)
      if (t < (part + 1) * .05) break
    }
    ctx.restore()
    ctx.translate(x, y)
    ctx.rotate(angle)
    const loop = pulse(t - .303, .119)
    const size = (.54 + .46 * visible) * (1 - .39 * loop - .17 * pulse(t - .638, .102))
    ctx.scale(size, size)
    plane(ctx, open, Math.sin(Math.PI * (t * 4 - .29)), accent)
    ctx.restore()
  }
}

export default [dance, flight]
