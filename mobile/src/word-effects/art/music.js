const collection = []
export default collection

const TAU = 2 * Math.PI
const ease = (a, b, x) => {
  const u = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return u * u * (3 - 2 * u)
}
const swell = (x, radius) => 1 - ease(0, radius, Math.abs(x))
const windowAt = (x, start, finish, fade) => ease(start, start + fade, x) * (1 - ease(finish - fade, finish, x))
const position = (i, count) => count > 1 ? i / (count - 1) : .5
const cream = '#fff1ce'
const dark = '#272039'

function instrument(id, color, duration, words, perform) {
  collection.push({
    id, color, duration, words,
    draw(input) {
      const {ctx, t, em, w} = input
      if (t <= 0 || t >= 1) return
      const show = windowAt(t, 0, 1, .116)
      ctx.save()
      ctx.scale(em, em)
      ctx.globalAlpha *= show
      ctx.lineCap = ctx.lineJoin = 'round'
      perform({...input, show, a: w / (2 * em)}, pen(ctx))
      ctx.restore()
    }
  })
}

// Paths use end points, quadratic curves or cubic curves in local em units.
function pen(ctx) {
  function trace(segments) {
    ctx.beginPath()
    ctx.moveTo(...segments[0])
    for (let i = 1; i < segments.length; i++) {
      const s = segments[i]
      if (s.length === 2) ctx.lineTo(...s)
      else if (s.length === 4) ctx.quadraticCurveTo(...s)
      else ctx.bezierCurveTo(...s)
    }
  }
  function stroke(color, width) {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke()
  }
  function paint(color) {
    ctx.fillStyle = color
    ctx.fill()
  }
  function fill(color, ...segments) {
    trace(segments)
    ctx.closePath()
    paint(color)
  }
  function line(color, width, ...segments) {
    trace(segments)
    stroke(color, width)
  }
  function oval(color, x, y, rx, ry = rx, tilt = 0) {
    ctx.beginPath()
    ctx.ellipse(x, y, rx, ry, tilt, 0, TAU)
    paint(color)
  }
  function arc(color, width, x, y, r, from, to) {
    ctx.beginPath()
    ctx.arc(x, y, r, from, to)
    stroke(color, width)
  }
  function box(color, x, y, w, h, radius) {
    const r = Math.min(radius, w / 2, h / 2)
    fill(color, [x + r, y], [x + w - r, y], [x + w, y, x + w, y + r],
      [x + w, y + h - r], [x + w, y + h, x + w - r, y + h],
      [x + r, y + h], [x, y + h, x, y + h - r], [x, y + r], [x, y, x + r, y])
  }
  function at(x, y, angle, scale, draw) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.scale(scale, scale)
    draw()
    ctx.restore()
  }
  function fade(alpha, draw) {
    if (alpha <= 0) return
    ctx.save()
    ctx.globalAlpha *= alpha
    draw()
    ctx.restore()
  }
  return {fill, line, oval, arc, box, at, fade}
}

instrument('music', '#c2a2ff', 2490, {
  es: ["música", "melodía", "melodías", "ritmo", "compás"],
  ca: ["música", "melodia", "melodies", "ritme", "compàs"],
  en: ["music", "melody", "melodies", "rhythm", "tune", "tunes"],
  ja: ["音楽", "おんがく", "旋律", "メロディー", "メロディ", "リズム", "せんりつ"],
}, ({t, a, em, show, glyph, count, ink, accent}, {at, arc, oval, line, box, fade}) => {
  const play = windowAt(t, .075, .954, .113)
  const turn = TAU * (1.29 * t - .027 * Math.sin(TAU * t))
  const pulse = Math.cos(turn * 4)
  ink({rotate: .024 * play * pulse, y: -em * .034 * play})
  for (let i = 0; i < count; i++) {
    const phase = 2 * turn - TAU * position(i, count) * .82
    glyph(i, {y: em * .076 * Math.sin(phase) * play, rotate: .053 * Math.cos(phase) * play})
  }
  const size = Math.min(1, (a + .54) / 1.29) * (.79 + .21 * show)
  at(0, 1.035, 0, size, () => {
    const extent = Math.min(1.78, a / size + .33)
    const staff = x => -.084 * Math.sin(4.3 * x - turn * 2) - .05 * x
    fade(.75 * play, () => {
      for (let row = -2; row <= 2; row++) {
        const points = []
        for (let step = 0; step <= 25; step++) {
          const x = -.33 + (extent + .33) * step / 25
          points.push([x, staff(x) + row * .086])
        }
        line('#a897dc', .025, ...points)
      }
    })
    for (let i = 0; i < 3; i++) {
      const cycle = (t * 1.27 + i / 3) % 1
      const x = -.12 + (extent + .19) * cycle
      const color = [cream, '#ffa7bf', '#81eddd'][i]
      fade(play * windowAt(cycle, .04, 1, .147), () => {
        at(x, staff(x) + [.086, 0, -.086][i], -.047, 1, () => {
          oval(color, 0, 0, .124, .088, -.39)
          line(color, .052, [.089, -.023], [.089, -.319], [.213, -.295, .197, -.178])
        })
      })
    }
    at(-.438, 0, 0, 1 + .022 * pulse * play, () => {
      oval(accent, 0, 0, .476)
      oval('#30284a', 0, 0, .448)
      at(0, 0, turn, 1, () => {
        for (let i = 0; i < 4; i++) {
          const radius = .253 + .049 * i
          arc('#574977', .018, 0, 0, radius, 0, TAU)
          arc('#d1c3ff', .022, 0, 0, radius, .37, .98 - i * .043)
          arc('#a196ea', .023, 0, 0, radius, 3.54, 3.9 + i * .071)
        }
        oval('#ffa4a2', 0, 0, .205)
        arc(cream, .045, 0, 0, .143, 2.97, 4.75)
        oval(dark, 0, 0, .048)
      })
      at(-.54, -.236, .59 * (1 - play) - .226 * play * t, 1, () => {
        line(dark, .111, [0, 0], [.064, .394], [.212, .452])
        line('#cde8ff', .055, [0, 0], [.064, .394], [.212, .452])
        oval('#979ac7', 0, 0, .099)
        oval(cream, 0, 0, .046)
        at(.207, .452, .32, 1, () => box('#8bf2ce', -.06, -.049, .15, .098, .023))
      })
    })
  })
})

instrument('guitar', '#ffbe69', 2320, {
  es: ["guitarra", "guitarras", "guitarrista", "rasgueo", "rasgueando"],
  ca: ["guitarra", "guitarres", "guitarrista", "rasgueig"],
  en: ["guitar", "guitars", "guitarist", "strum", "strumming", "strummed"],
  ja: ["ギター", "アコギ", "ギタリスト", "エレキギター", "アコースティックギター"],
}, ({t, a, em, show, ink, glyph, count, accent}, {at, fill, oval, line, arc, box, fade}) => {
  const beats = [.145, .302, .472, .698, .812]
  const strum = time => beats.reduce((sum, beat, i) => {
    const d = time - beat
    return sum + (i % 2 ? -.77 : 1) * (d < 0 ? 0 : Math.sin(58 * d) * Math.exp(-22 * d))
  }, 0)
  const ring = strum(t)
  ink({rotate: -.054 * ring * show, x: .042 * em * ring * show})
  for (let i = 0; i < count; i++) {
    const ripple = strum(t - .067 * position(i, count)) * show
    glyph(i, {y: -.14 * em * ripple, rotate: .106 * ripple, scaleY: 1 + .077 * ripple})
  }
  const size = Math.min(1, (a + .49) / 1.25) * (.724 + .24 * show)
  at(0, .951 + .078 * (1 - show), -.157 - .058 * ring, size, () => {
    const body = [[-.24, 0], [-.24, -.268, -.46, -.334, -.576, -.272],
      [-.765, -.172, -.738, -.4, -1.002, -.384],
      [-1.425, -.359, -1.41, .351, -.99, .378],
      [-.756, .402, -.76, .177, -.58, .256], [-.369, .35, -.24, .19, -.24, 0]]
    at(0, .059, 0, 1, () => fill('#a84b37', ...body))
    fill(accent, ...body)
    line('#ffe0a2', .037, [-1.201, -.178], [-1.123, -.37, -.946, -.358, -.838, -.293])
    oval('#aa4b28', -.69, 0, .19)
    oval('#ffe1a4', -.69, 0, .159)
    oval('#3d2230', -.69, 0, .133)
    box('#7a3430', -1.031, -.152, .09, .304, .03)
    box('#642f31', -.507, -.088, 1.369, .176, .029)
    for (let j = 0; j < 7; j++) {
      const x = -.403 + j * .125 + j * j * .008
      line('#d39973', .026, [x, -.08], [x, .08])
    }
    box('#ee9959', .817, -.126, .415, .252, .082)
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) oval(cream, .896 + .127 * i, side * .147, .038, .05)
    }
    for (let i = -1; i <= 1; i++) {
      const y = .048 * i
      const bend = .089 * strum(t + i * .009)
      line('#fff2c7', .021, [-.987, y], [-.629, y + bend, -.304, y], [.852, y])
    }
    for (const [i, beat] of beats.entries()) {
      const d = t - beat, side = i % 2 ? -1 : 1
      fade(swell(d, .118), () => {
        const y = side * (.806 * ease(-.068, .068, d) - .403)
        at(-.657 + .245 * y, y, -.309 - 1.8 * y, 1.13, () => {
          const pick = [[-.121, -.086], [-.054, -.175, .167, -.144, .14, -.057],
            [.1, .096, .009, .174, -.046, .126], [-.151, .009, -.121, -.086]]
          line('#8b294c', .047, ...pick)
          fill('#ff619b', ...pick)
          line('#ffe4db', .032, [-.073, -.064], [-.025, -.092, .044, -.076])
        })
        if (d > 0) {
          const angle = side > 0 ? 1.58 : 4.72
          fade(ease(0, .021, d), () => {
            arc(cream, .055, -.639, 0, .325 + d, angle - .531, angle + .531)
            arc('#ffadda', .042, -.639, 0, .422 + d, angle - .315, angle + .315)
          })
        }
      })
    }
  })
})

instrument('piano', '#7fefd2', 2470, {
  es: ["piano", "teclas del piano", "teclas de piano", "pianista", "pianos"],
  ca: ["piano", "tecles del piano", "tecles de piano", "pianista", "pianos"],
  en: ["piano", "pianist", "pianos", "piano keys", "tickle the ivories"],
  ja: ["ピアノ", "鍵盤", "けんばん", "ピアニスト"],
}, ({a, t, show, em, count, ink, glyph, accent}, {at, box, line, fade}) => {
  // A rising figure, an accented triad, then the return to the tonic.
  const notes = [[.088, 0], [.177, 2], [.267, 4], [.346, 6],
    [.445, 3], [.451, 5], [.457, 7], [.609, 4], [.708, 2], [.808, 0]]
  const strength = (beat, time) => {
    const dt = time - beat
    return ease(-.018, .023, dt) * (1 - ease(.043, .127, dt))
  }
  const chord = strength(.453, t)
  ink({y: -.035 * em * chord, scaleX: 1 + .042 * chord})
  for (let i = 0; i < count; i++) {
    let lift = 0, press = 0
    for (const [beat, key] of notes) {
      const distance = Math.abs(position(i, count) - key / 7)
      const weight = count === 1 ? .73 : swell(distance, .255)
      lift = Math.max(lift, strength(beat + .014, t) * weight)
      press = Math.max(press, swell(t - beat + .02, .029) * weight)
    }
    glyph(i, {y: em * (.026 * press - .117 * lift), scaleY: 1 + .075 * lift - .051 * press})
  }
  const size = Math.min(1, (a + .49) / 1.311) * (.855 + .145 * show)
  at(0, .995 + .172 * (1 - show), 0, size, () => {
    box('#35736f', -1.29, -.391, 2.58, .785, .098)
    box('#203138', -1.29, -.424, 2.58, .747, .093)
    box('#f08b75', -1.215, -.331, 2.43, .065, .023)
    for (let key = 0; key < 8; key++) {
      let down = 0
      for (const [beat, number] of notes) {
        if (number === key) down = Math.max(strength(beat, t), down)
      }
      const x = (key - 4) * .3 + .012
      const y = -.265 + .048 * down
      const height = .492 + .075 * down
      box('#a6b8b8', x, y, .276, height + .071 - .036 * down, .045)
      box('#fff8e6', x, y, .276, height, .043)
      fade(down, () => {
        box(key === 5 ? '#ffcd79' : accent, x, y, .276, height, .043)
        line('#ffffff', .039, [x + .07, .18 + .097 * down], [x + .2, .18 + .097 * down])
      })
    }
    for (const boundary of [1, 2, 4, 5, 6]) {
      const x = (boundary - 4) * .3
      box('#171624', x - .087, -.282, .174, .367, .039)
      box('#393751', x - .07, -.279, .14, .298, .022)
      line('#706c89', .021, [x - .035, -.231], [x - .035, -.053])
    }
    line('#90dbc7', .027, [-1.185, -.39], [1.185, -.39])
  })
})

instrument('drum', '#ff816c', 2130, {
  es: ["tambor", "tambores", "bombo", "tocar la batería", "toca la batería", "ritmo de batería"],
  ca: ["tambor", "tambors", "bombo", "tocar la bateria", "toca la bateria", "ritme de bateria"],
  en: ["drum", "drums", "drumbeat", "drumbeats", "drummer", "drumming"],
  ja: ["太鼓", "たいこ", "ドラム", "ドラムセット", "ドラマー"],
}, ({t, a, show, em, ink, glyph, count, accent}, {at, oval, line, arc, box, fade}) => {
  const rhythm = [[.11, -1], [.211, 1], [.321, -1], [.382, 1], [.476, 0],
    [.602, 1], [.679, -1], [.75, 1], [.833, 0]]
  function drumBeat(side) {
    let snap = 0, shake = 0, hit = 0
    for (const [beat, hand] of rhythm) {
      if (hand && hand !== side) continue
      const d = t - beat
      snap += swell(d, .053) - .25 * swell(d + .042, .033)
      if (d >= 0) shake += Math.sin(109 * d) * Math.exp(-21 * d)
      hit += swell(d - .017, .052)
    }
    return {snap, shake, hit}
  }
  const left = drumBeat(-1), right = drumBeat(1), kick = drumBeat(0)
  ink({
    y: em * (.049 * kick.snap - .082 * kick.hit),
    rotate: (right.hit - left.hit) * .039,
    scaleX: 1 + .079 * kick.hit, scaleY: 1 - .098 * kick.snap + .059 * kick.shake
  })
  for (let i = 0; i < count; i++) {
    const x = position(i, count)
    const hit = left.shake * (1 - x) + right.shake * x
    glyph(i, {y: -.077 * em * hit, rotate: (x - .5) * .081 * hit})
  }
  const size = Math.min(1, (a + .53) / 1.215) * (.774 + .226 * show)
  at(0, 1.031, 0, size, () => {
    for (const side of [-1, 1]) {
      const {shake, snap, hit} = side === -1 ? left : right
      const x = .839 * side
      const y = side < 0 ? -.362 : -.31
      line('#b6c4d5', .034, [x, y - .064], [x, .288])
      line('#94a8b8', .035, [x - .157, .385], [x, .225], [x + .146, .388])
      at(x, y, side * (.137 + .32 * shake), 1, () => {
        oval('#be763a', 0, .033, .322, .053)
        oval('#ffce68', 0, 0, .328, .061)
        oval(cream, -.027, -.031, .124, .036)
        oval(dark, 0, -.063, .035)
        if (side === 1) oval('#ebb25c', 0, .091, .293, .042)
      })
      at(side * .509, -.032 + .068 * shake, side * -.125, 1, () => {
        box('#bc4650', -.261, -.104, .522, .321, .082)
        box(accent, -.234, -.113, .41, .285, .066)
        oval('#f8dcc1', 0, -.099, .265, .092)
        oval('#ffffff', 0, -.11, .214, .056)
        for (const dx of [-.161, .139]) line(cream, .03, [dx, -.023], [dx, .163])
        line('#cadae3', .041, [-.213, .171], [0, .238, .212, .171])
      })
      // The handle is the pivot. Only the tip should reach the skin.
      const handX = side * 1.126, handY = -.104
      const angle = side * (.52 - snap * .49)
      const tipX = handX - side * .607 * Math.cos(angle)
      const tipY = handY - side * .607 * Math.sin(angle)
      line('#8c4d37', .073, [handX, handY + .021], [tipX, tipY + .021])
      line(cream, .048, [handX, handY], [tipX, tipY])
      oval('#fff8e4', tipX, tipY, .05)
      fade(hit, () => {
        const cx = side * .493
        line(cream, .036, [cx, -.247], [cx - .035 * side, -.351])
        line('#ffb865', .034, [cx - .105 * side, -.201], [cx - .186 * side, -.28])
      })
    }
    at(0, .097, 0, 1 + .091 * kick.hit, () => {
      oval('#ba4044', 0, 0, .385)
      oval(accent, 0, -.027, .381)
      oval('#fff2d4', 0, -.027, .312)
      oval('#27304b', 0, -.027, .26)
      arc('#626d8d', .033, 0, -.027, .191 + .016 * kick.shake, 3.61, 5.062)
      oval('#0e1629', .096, .071, .071)
      for (let j = 0; j < 6; j++) {
        const angle = TAU * j / 6
        oval(cream, .344 * Math.cos(angle), -.027 + .344 * Math.sin(angle), .023)
      }
    })
  })
})

instrument('violin', '#efa460', 2570, {
  es: ["violín", "violines", "violinista", "violinistas"],
  ca: ["violí", "violins", "violinista", "violinistes"],
  en: ["violin", "violins", "violinist", "violinists", "fiddle"],
  ja: ["バイオリン", "ヴァイオリン", "バイオリニスト", "ヴァイオリニスト"],
}, ({t, em, a, ink, glyph, count, show, accent}, {at, line, fill, oval, arc, box}) => {
  const phrase = windowAt(t, .04, .985, .157)
  const phase = TAU * (1.725 * t + .044 * Math.sin(TAU * 3 * t))
  const draw = Math.sin(phase) * phrase
  const vibrato = Math.cos(TAU * 12.3 * t) * phrase
  ink({x: em * (.047 * draw + .008 * vibrato), rotate: -.036 * draw, scaleX: 1 + .023 * draw})
  for (let i = 0; i < count; i++) {
    const u = position(i, count)
    const wave = Math.sin(phase + u * 2.39)
    glyph(i, {y: -.079 * em * wave * phrase, rotate: .021 * vibrato * Math.sin(u * Math.PI)})
  }
  at(.016, 1.121, -.174 + .023 * draw, Math.min(1, (a + .49) / 1.117) * (.81 + .19 * show), () => {
    // The corners frame the c-bouts. The bridge sits between the sound holes.
    const plate = [[-.995, 0], [-1.007, -.254, -.82, -.452, -.62, -.312],
      [-.568, -.275, -.544, -.265, -.523, -.291],
      [-.555, -.182, -.387, -.137, -.362, -.249],
      [-.32, -.217, -.286, -.306, -.166, -.29],
      [.138, -.253, .104, .253, -.166, .29],
      [-.286, .306, -.32, .217, -.362, .249],
      [-.387, .137, -.555, .182, -.523, .291],
      [-.544, .265, -.568, .275, -.62, .312],
      [-.82, .452, -1.007, .254, -.995, 0]]
    at(0, .041, 0, 1, () => fill('#873e2a', ...plate))
    fill(accent, ...plate)
    line('#ffda93', .031, [-.956, -.083], [-.924, -.259, -.806, -.372, -.653, -.285])
    line('#c26336', .029, [-.326, .209], [-.217, .267, -.073, .265, -.023, .118])
    oval('#552c29', -.84, .157, .167, .121, -.34)
    fill('#49232a', [-1.025, -.031], [-.867, -.045, -.71, -.097],
      [-.645, 0, -.71, .097], [-.867, .045, -1.025, .031])
    for (const sign of [-1, 1]) {
      const y = sign * .139
      line('#6c3129', .035, [-.648, y - sign * .02],
        [-.683, y + sign * .063, -.587, y + sign * .088, -.52, y],
        [-.47, y - sign * .061, -.384, y - sign * .051, -.41, y + sign * .029])
      oval('#542a24', -.648, y - sign * .02, .028)
      oval('#542a24', -.41, y + sign * .029, .025)
    }
    box('#d17940', -.149, -.056, 1.037, .112, .041)
    fill('#332337', [-.299, -.088], [.763, -.044], [.763, .044], [-.299, .088])
    box(cream, -.578, -.099, .047, .198, .017)
    for (let i = -1; i <= 1; i++) {
      line('#ffe1a3', .013, [-.724, .04 * i], [-.514, .033 * i + .011 * vibrato], [.773, .023 * i])
    }
    for (let i = 0; i < 4; i++) {
      const x = .64 + i * .081, sign = i % 2 ? 1 : -1
      line('#9a542c', .026, [x, 0], [x, .106 * sign])
      oval('#ca8761', x, .104 * sign, .046, .034)
    }
    oval(accent, .966, -.018, .115, .115)
    arc('#8d452b', .028, .971, -.018, .059, .168, 5.02)
    oval('#8d452b', .974, -.018, .018)
    const tilt = -.862 + .028 * vibrato
    const shift = -.106 + .225 * draw
    at(-.483 + shift * Math.cos(tilt), shift * Math.sin(tilt), tilt, .837, () => {
      line('#602739', .101, [-.725, .024], [-.665, -.091, .321, -.064, .755, -.064])
      line('#f7ac65', .056, [-.725, .011], [-.665, -.109, .321, -.082, .755, -.082])
      line('#fff2ca', .043, [-.719, .024], [.642, .024])
      box('#593345', .503, -.089, .167, .143, .024)
      box('#ffeece', .526, -.088, .047, .143, .008)
      oval('#ffa85f', .619, -.028, .021)
    })
  })
})

instrument('voice', '#ff9fc4', 2450, {
  es: ["voz", "voces", "cantar", "canción", "canciones", "canta", "canto", "cantas", "cantamos", "cantando", "cantante", "cántame"],
  ca: ["la veu", "una veu", "meva veu", "teva veu", "seva veu", "nostra veu", "les veus", "amb veu", "en veu alta", "cantar", "cançó", "cançons", "canta", "canto", "cantes", "cantem", "cantant", "canta’m"],
  en: ["voice", "voices", "sing", "sings", "i sang", "you sang", "we sang", "sung", "song", "songs", "singing", "singer"],
  ja: ["声", "こえ", "歌", "歌う", "うた", "うたう", "歌って", "うたって", "歌おう", "うたおう", "歌声", "うたごえ", "歌手", "かしゅ"],
}, ({t, show, em, a, count, ink, glyph, accent}, {at, oval, box, line, fill, arc, fade}) => {
  const phrases = [[.151, .105], [.332, .139], [.54, .205], [.787, .136]]
  const vowel = u => Math.max(...phrases.map(([center, width]) => swell(u - center, width)))
  const breath = vowel(t)
  const tilt = .127 * Math.sin(TAU * 1.56 * t) * show
  ink({
    scaleX: 1 + .048 * breath, scaleY: 1 + .069 * breath,
    y: -.063 * em * breath, rotate: .16 * tilt
  })
  for (let i = 0; i < count; i++) {
    const x = position(i, count) - .5
    const peak = vowel(t - .137 * Math.abs(x)) * (1 - 2 * x * x)
    glyph(i, {y: -.059 * peak * em, rotate: x * .122 * peak})
  }
  const size = Math.min(1, (a + .5) / 1.22) * (.7 + .3 * show)
  at(0, .995, tilt, size, () => {
    for (const side of [-1, 1]) {
      for (let n = 0; n < 3; n++) {
        const amplitude = vowel(t - .047 * n)
        const radius = .51 + n * .19 + .09 * amplitude
        const angle = side > 0 ? 0 : Math.PI
        const wide = .194 + .143 * amplitude
        fade(.24 + .76 * amplitude, () => {
          arc(n === 1 ? '#ffd695' : accent, .045 + .019 * amplitude,
            0, -.058, radius, angle - wide, angle + wide)
        })
      }
    }
    line('#ba758b', .068, [0, .262], [0, .444])
    box('#ffc5b7', -.219, .398, .438, .086, .043)
    line('#a56581', .089, [-.325, -.015], [-.325, .359, .325, .359, .325, -.015])
    line('#ffddbe', .041, [-.327, -.028], [-.327, .333, .327, .333, .327, -.028])
    at(0, -.081, -.46 * tilt, 1 + .051 * breath, () => {
      box(accent, -.259, -.34, .518, .662, .204)
      box('#ffe5c8', -.238, -.334, .409, .579, .185)
      box('#664361', -.2, -.265, .394, .425, .118)
      for (let row = 0; row < 3; row++) {
        const y = -.17 + .114 * row
        line('#ffd4c0', .044, [-.208, y], [.212, y])
      }
      fill(accent, [-.054, -.3], [.046, -.3], [.08, .171], [-.072, .171])
      line(cream, .026, [-.016, -.238], [-.016, .054])
      oval('#663855', 0, .23, .052)
      oval('#99ffe3', 0, .23, .031 * (.66 + .34 * breath))
    })
    for (const side of [-1, 1]) {
      oval(accent, side * .31, -.014, .069)
      oval(cream, side * .31, -.014, .03)
    }
  })
})

instrument('whistle', '#71e4da', 2080, {
  es: ["silbido", "silbar", "silba", "silbas", "silbando", "silbidos"],
  ca: ["xiulet", "xiular", "xiula", "xiules", "xiulant", "xiulets"],
  en: ["whistle", "whistles", "whistling", "whistled"],
  ja: ["口笛", "くちぶえ", "口笛を吹く", "ホイッスル", "くちぶえをふく", "口笛を吹いて", "くちぶえをふいて"],
}, ({t, a, em, show, count, ink, glyph, accent}, {at, line, fill, arc, box, oval, fade}) => {
  const trill = time => swell(time - .231, .157) + swell(time - .576, .273)
  const breath = trill(t)
  const pitch = Math.sin(TAU * (4.37 * t + 1.65 * t * t))
  const squeeze = swell(t - .09, .071) + swell(t - .374, .077)
  ink({scaleX: 1 - .053 * squeeze, scaleY: 1 + .047 * breath, rotate: -.036 * breath})
  for (let i = 0; i < count; i++) {
    const u = position(i, count)
    const lift = trill(t - .106 * u)
    glyph(i, {
      y: em * (.033 * squeeze - (.089 + .069 * u + .019 * pitch) * lift),
      rotate: .075 * Math.cos(u * 5.37) * lift, x: .036 * em * lift
    })
  }
  const size = Math.min(1, (a + .525) / 1.364) * (.734 + .266 * show)
  at(0, 1.094, -.027, size, () => {
    at(-.456 - .056 * breath, .038 - .059 * breath, .109 * squeeze - .142 * breath, 1, () => {
      // Brass ring, air slot, lipped mouthpiece and a loose cork pea.
      arc('#ffcf6f', .059, .387, .068, .129, -.62, TAU - .62)
      fill('#2f9095', [-.742, -.227], [-.15, -.227], [.064, .151], [-.723, .048])
      box(accent, -.744, -.308, .684, .326, .057)
      oval('#2c8c96', 0, .023, .373)
      oval(accent, -.012, -.006, .359)
      box('#224c64', -.292, -.395, .219, .176, .027)
      line('#ceffe8', .043, [-.722, -.261], [-.348, -.261])
      line('#3a8390', .055, [-.744, -.248], [-.744, -.02])
      oval('#195b69', -.012, .017, .251)
      oval('#2a8893', -.028, .047, .201)
      const orbit = 39 * t
      oval('#ffca6b', -.008 + .086 * breath * Math.cos(orbit),
        .088 - .093 * breath + .085 * breath * Math.sin(orbit), .108)
      arc('#caffef', .04, -.01, -.005, .312, -1.473, -.178)
    })
    // Draw two traveling ribbons from the fipple. The trailing end catches up
    // after each breath, leaving a small pocket of still air between trills.
    for (const [start, end] of [[.102, .405], [.406, .901]]) {
      const u = (t - start) / (end - start)
      const head = ease(0, .315, u), tail = ease(.593, 1, u)
      if (head <= tail) continue
      const reach = Math.min(1.394, a / size + .354)
      const point = (p, track) => {
        const x = -.539 + p * (reach + .539)
        const y = -.307 + .337 * ease(.05, .47, p)
          + (.049 + .104 * p) * Math.sin(8.46 * p - u * TAU) + track * (.052 + .047 * p)
        return [x, y]
      }
      fade(windowAt(u, 0, 1, .17), () => {
        for (const track of [-1, 1]) {
          const contour = []
          for (let j = 0; j <= 32; j++) contour.push(point(tail + (head - tail) * j / 32, track))
          line(track < 0 ? '#e7fff0' : accent, track < 0 ? .042 : .055, ...contour)
        }
        const [x, y] = point(head, 0)
        at(x - .072, y, .212 * pitch, .767 + .203 * breath, () => {
          oval('#ffcf6f', 0, 0, .118, .082, -.456)
          fill('#ffcf6f', [.059, 0], [.059, -.348], [.114, -.37],
            [.128, -.278, .29, -.282, .254, -.126],
            [.213, -.226, .123, -.186, .107, -.218], [.107, -.021])
        })
      })
    }
  })
})

instrument('silence', '#acc8ff', 2430, {
  es: ["silencio", "silencios", "callada", "callado", "calla", "quietud", "en silencio", "cállate"],
  ca: ["silenci", "silencis", "callada", "callat", "calla", "quietud", "en silenci"],
  en: ["silence", "silent", "silently", "quiet", "quietly", "hush"],
  ja: ["静寂", "せいじゃく", "静か", "しずか", "沈黙", "ちんもく", "黙って", "だまって"],
}, ({t, a, count, em, show, glyph, ink, accent}, {at, line, oval, fill, fade}) => {
  const close = ease(.256, .585, t)
  const still = ease(.349, .727, t)
  const exhale = close * (1 - ease(.823, 1, t))
  ink({
    scaleX: 1 - .046 * exhale, y: .027 * em * exhale,
    scaleY: 1 - .039 * exhale, opacity: 1 - .089 * exhale
  })
  for (let i = 0; i < count; i++) {
    const u = position(i, count)
    const vibration = Math.sin(31 * t - 6.7 * u) * show * (1 - close)
    glyph(i, {
      x: -.063 * em * (u - .5) * exhale, y: .056 * em * vibration,
      rotate: .044 * vibration, scaleY: 1 - .022 * vibration
    })
  }
  const size = Math.min(1, (a + .51) / 1.41)
  at(0, .905 + .082 * close, 0, size, () => {
    const span = Math.min(1.42, a / size + .26)
    const open = 1 - close
    oval(accent, 0, 0, .421, .407 - .045 * close)
    oval('#343461', 0, 0, .382, .367 - .045 * close)
    for (const side of [-1, 1]) {
      // The sound stops on each side before the face relaxes.
      const x = side * (span - .21 * still)
      at(x,0,.09 * open * Math.sin(t * 38),1,()=>{
        fill(accent,[-.35,-.11],[-.22,-.11],[-.02,-.29],[-.02,.29],[-.22,.11],[-.35,.11])
        fade(open,()=>{
          for(const r of [.14,.27])line(cream,.068,[.06,-r],[.06+r,0,.06,r])
        })
        fade(close,()=>{
          for(const d of [-1,1])line('#ff9f86',.084,[.1,-.123*d],[.32,.123*d])
        })
      })
      const cx = side * .171
      fade(open, () => {
        oval('#edf5ff', cx, -.041, .076, .108 * open + .003)
        oval('#496b96', cx + .011, -.033, .039, .059 * open + .001)
      })
      fade(.31 + .69 * close, () => {
        const y = -.135 * open - .06 * close
        line('#dce9ff', .05, [cx - .098, y], [cx, y - .089 + .214 * close, cx + .098, y])
      })
      fade(close, () => {
        line(accent, .032, [cx + side * .082, -.038], [cx + side * .13, -.005])
        oval('#ff9db6', cx + side * .048, .10, .075, .04)
      })
    }
    line('#dce9ff', .05, [-.071, .129], [0, .069 + .156 * close, .071, .129])
  })
})
