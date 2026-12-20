const effects = []
export default effects

const turn = 2 * Math.PI
const lerp = (a, b, u) => a + (b - a) * u
const clamp = u => Math.max(0, Math.min(1, u))
function ease(start, end, t) {
  const u = clamp((t - start) / (end - start))
  return u * u * (3 - 2 * u)
}
const pulse = (start, peak, end, t) => ease(start, peak, t) - ease(peak, end, t)
const tint = (amount, red, green, blue) =>
  `rgb(${lerp(219, red, amount)},${lerp(255, green, amount)},${lerp(119, blue, amount)})`

function addEffect(id, color, duration, words, paint) {
  effects.push({
    id, color, duration, words,
    draw(input) {
      const {ctx: c, t, w, em, ruby} = input
      const alpha = ease(0, .095, t) * (1 - ease(.825, 1, t))
      if (!alpha) return
      c.save()
      c.scale(em, em)
      c.translate(0, ruby ? 1.075 : -1.075)
      c.lineCap = c.lineJoin = 'round'
      c.globalAlpha *= alpha
      paint({...input, c, width: w / em, side: ruby ? 1 : -1, alpha})
      c.restore()
    }
  })
}

// Points with one, two or three coordinate pairs add lines, quadratic or cubic curves.
function path(c, fill, stroke, weight, start, ...segments) {
  c.beginPath()
  c.moveTo(...start)
  for (const part of segments) {
    if (part.length === 2) c.lineTo(...part)
    else if (part.length === 4) c.quadraticCurveTo(...part)
    else c.bezierCurveTo(...part)
  }
  if (fill) { c.fillStyle = fill; c.fill() }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = weight; c.stroke() }
}
const shape = (c, color, ...points) => path(c, color, null, 0, ...points)
const line = (c, color, weight, ...points) => path(c, null, color, weight, ...points)

function circle(c, color, x, y, r) {
  c.beginPath()
  c.arc(x, y, r, 0, turn)
  c.fillStyle = color
  c.fill()
}
function arc(c, color, weight, x, y, r, a, b) {
  c.beginPath()
  c.arc(x, y, r, a, b)
  c.strokeStyle = color
  c.lineWidth = weight
  c.stroke()
}
function paper(c, color, x, y, w, h, r = 0) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fillStyle = color
  c.fill()
}
function gradient(c, x1, y1, x2, y2, ...colors) {
  const g = c.createLinearGradient(x1, y1, x2, y2)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}
function halo(c, color, x, y, r) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color + '70')
  g.addColorStop(1, color + '00')
  circle(c, g, x, y, r)
}
function gleam(c, color, x, y, r) {
  shape(c, color, [x, y - r], [x + r * .1, y, x + r * .8, y],
    [x + r * .1, y, x, y + r], [x - r * .1, y, x - r * .8, y],
    [x - r * .1, y, x, y - r])
}

addEffect('clock', '#ffca72', 2210, {
  es: ["tiempo", "tiempos", "reloj", "hora", "horas", "segundos", "relojes", "cada segundo"],
  ca: ["temps", "rellotge", "hora", "hores", "rellotges", "cada segon", "uns segons", "dos segons"],
  en: ["time", "clock", "hour", "hours", "seconds", "clocks", "a second", "every second", "one second"],
  ja: ["時間", "じかん", "時計", "とけい", "時", "とき"],
}, ({c, t, em, alpha, count, ink, glyph, accent, side}) => {
  const wind = ease(.025, .46, t)
  const click = pulse(.415, .465, .56, t) + .72 * pulse(.63, .675, .76, t)
  const run = pulse(.015, .26, .61, t)
  const twist = .13 * Math.sin(12 * t) * run - .074 * click
  const size = .63 + .37 * ease(0, .16, t) + .045 * click - .28 * ease(.82, 1, t)
  ink({scaleY: 1 - .065 * click, y: -side * em * .032 * click})
  for (let i = 0; i < count; i++) {
    const beat = Math.sin(5 * Math.PI * wind - i * .95)
    glyph(i, {
      y: em * .036 * beat * run,
      rotate: .055 * beat * run + (i % 2 ? -.043 : .043) * click,
      color: tint(alpha * (.72 * run + .57 * click), 255, 218, 140)
    })
  }
  c.rotate(twist)
  c.scale(size, size)
  halo(c, accent, 0, 0, .52)
  c.save()
  c.globalAlpha *= .8 * run + .18 * click
  for (const angle of [0, Math.PI]) {
    const a = angle + .9 * wind - .96
    arc(c, '#edab59', .031, 0, 0, .502, a, a + .93)
    arc(c, '#ffefac', .047, 0, 0, .561, a + .15, a + .57)
  }
  c.restore()
  paper(c, '#e8a750', -.085, -.478, .17, .11, .025)
  line(c, '#ffe9a4', .025, [-.052, -.446], [.052, -.446])
  circle(c, gradient(c, -.22, -.35, .23, .37, '#ffefbd', accent, '#cc7838'), 0, 0, .401)
  circle(c, '#844f34', 0, 0, .347)
  circle(c, '#fff4d4', 0, 0, .313)
  for (let i = 0; i < 12; i++) {
    const a = i * turn / 12
    const long = !(i % 3)
    const at = r => [r * Math.sin(a), -r * Math.cos(a)]
    line(c, long ? '#754d41' : '#b99673', long ? .051 : .031, at(.277), at(long ? .212 : .246))
  }
  const minute = 1.02 - 2 * turn * (1 - wind) + .18 * click + .45 * ease(.64, .68, t)
  const hour = -.98 - (1 - wind) * turn / 6
  line(c, '#373141', .064, [0, 0], [.164 * Math.sin(hour), -.164 * Math.cos(hour)])
  line(c, '#db5050', .054, [-.052 * Math.sin(minute), .052 * Math.cos(minute)],
    [.237 * Math.sin(minute), -.237 * Math.cos(minute)])
  circle(c, '#58393c', 0, 0, .052)
  circle(c, '#ffe198', 0, 0, .024)
})
addEffect('dream', '#b4aeff', 2540, {
  es: ["sueño", "sueños", "soñar", "soñé", "sueñas", "sueña", "soñando", "soñaba"],
  ca: ["somni", "somnis", "somiar", "somiat", "somio", "somies", "somia", "somiant"],
  en: ["dream", "dreams", "dreaming", "dreamt", "dreamed"],
  ja: ["夢", "ゆめ", "夢見る", "ゆめみる", "夢見て", "ゆめみて", "夢見た", "ゆめみた", "夢を見た", "ゆめをみた"],
}, ({c, t, count, em, glyph, side, accent}) => {
  const float = ease(.01, .25, t) - ease(.71, .93, t)
  for (let i = 0; i < count; i++) {
    const u = (i + .5) / count
    const drift = Math.sin(7.8 * t - 4 * u)
    glyph(i, {
      y: side * em * float * (.052 + .039 * drift),
      rotate: float * .045 * drift,
      scale: 1 + float * .035 * drift,
      color: tint(.95 * float, 198, 226, 255),
      shadow: `0 0 ${em * .34}px rgba(158,154,255,${.62 * float})`
    })
  }

  // A brass bed flies over the clouds while its passenger sleeps.
  const flight = Math.sin(turn * t * 1.4)
  for (let i=0;i<2;i++) {
    const u=(t+i*.5)%1
    c.save()
    c.translate(1.04-2.08*u,.34-.1*i)
    c.globalAlpha*=Math.sin(Math.PI*u)
    paper(c,'#b2d7ff',-.32,-.03,.64,.14,.07)
    circle(c,'#b2d7ff',-.04,-.045,.132)
    c.restore()
  }
  c.translate(.25*t-.125,-.042+.05*flight)
  c.rotate(-.135+.07*Math.cos(turn*t*1.4))
  halo(c,accent,0,0,.445)
  paper(c,'#fff9ec',-.642,.02,1.27,.176,.07)
  paper(c,'#ffe9f8',-.62,-.105,.54,.19,.087)
  circle(c,'#694062',-.364,-.115,.22)
  circle(c,'#ffc58f',-.296,-.087,.181)
  line(c,'#4a284f',.046,[-.393,-.093],[-.352,-.026,-.294,-.083])
  line(c,'#4a284f',.042,[-.227,-.096],[-.188,-.048,-.154,-.094])
  shape(c,'#a082ef',[-.196,.134],[-.15,-.24,.3,-.201,.55,.05],[.58,.154])
  line(c,'#dac5ff',.101,[-.2,.13],[-.177,-.032,-.054,-.078])
  line(c,'#da8451',.086,[-.626,-.348],[-.626,.294])
  line(c,'#da8451',.086,[.622,-.087],[.622,.294])
  line(c,'#ffb067',.107,[-.626,.191],[.622,.191])
  circle(c,'#ffda6b',-.626,-.347,.076)
  circle(c,'#ffda6b',.622,-.106,.076)
  gleam(c,'#fff1a8',.32,-.279,.115+.044*flight)
  gleam(c,'#ffa7d2',.094,-.293,.072-.023*flight)
})

function instantPrint(c, exposure) {
  paper(c, '#34223f52', -.385, -.413, .809, .904, .045)
  paper(c, '#fff6df', -.397, -.46, .794, .92, .04)
  paper(c, '#70566a', -.337, -.397, .674, .658, .009)
  c.save()
  c.globalAlpha *= exposure
  paper(c, gradient(c, 0, -.4, 0, .17, '#788fdd', '#f89889', '#ffdf99'), -.337, -.397, .674, .658)
  circle(c, '#fff4b5', .111, -.126, .106)
  shape(c, '#89618a', [-.337, .141], [-.337, -.111], [-.211, -.193], [.109, .038], [.337, -.084], [.337, .163])
  paper(c, '#62b6bb', -.337, .052, .674, .209)
  line(c, '#ffdc9d', .022, [.015, .087], [.2, .087])
  line(c, '#ffdc9d', .017, [.063, .139], [.154, .139])
  shape(c, '#274959', [-.337, .261], [-.337, -.069], [-.196, .025], [-.094, .158], [.042, .261])
  shape(c, '#3e5662', [.337, .261], [.337, .102], [.241, .132], [.112, .261])
  c.restore()
  line(c, '#b07b76', .034, [-.208, .355], [-.007, .341], [.069, .363], [.196, .35])
}

addEffect('memory', '#ffbd9c', 2390, {
  es: ["recuerdo", "recuerdos", "memoria", "nostalgia", "memorias"],
  ca: ["record", "records", "memòria", "nostàlgia", "memòries"],
  en: ["memory", "memories", "nostalgia", "flashback", "flashbacks"],
  ja: ["思い出", "おもいで", "記憶", "きおく", "面影", "おもかげ", "想い出"],
}, ({c, t, count, em, glyph, ink, side}) => {
  const eject = ease(.014, .334, t)
  const develop = ease(.043, .565, t)
  const settle = pulse(.17, .335, .54, t)
  const leave = ease(.759, 1, t)
  ink({scale: 1 + .021 * settle, y: -side * em * .027 * settle})
  for (let i = 0; i < count; i++) {
    const time = t - (i + .5) / count * .171
    const warmth = ease(.045, .476, time) * (1 - ease(.622, .829, time))
    glyph(i, {y: -em * .034 * warmth, color: tint(warmth, 255, 212, 169)})
  }
  c.translate(-.355 * (1 - eject) - .13 * eject + .31 * leave, -side * (.17 * (1 - eject) + .12 * leave))
  c.rotate(.245 - .385 * eject - .105 * settle + .39 * leave)
  const size = .55 + .344 * eject - .25 * leave
  c.scale(size, size)
  c.save()
  c.translate(.32 * eject, .01)
  c.rotate(.37 * eject)
  paper(c, '#c49789', -.369, -.431, .74, .857, .041)
  paper(c, '#524985', -.325, -.382, .651, .62)
  circle(c, '#ffe184', .17, -.22, .087)
  circle(c, '#524985', .201, -.257, .083)
  shape(c, '#788fc2', [-.32, .23], [.17, -.028], [.32, .114], [.32, .23])
  c.restore()
  instantPrint(c, develop)
})

function envelope(c, open, insert, t) {
  const edge = '#df996d'
  const flap = .327 * Math.cos(open * Math.PI)
  const left = [-.535, -.093], right = [.535, -.093]
  paper(c, '#b85d51', -.535, -.093, 1.07, .5, .047)
  if (flap < 0) shape(c, '#d37e61', left, [0, -.093 + flap], right)
  c.save()
  c.translate(.021 * insert, -.054 - .421 * insert)
  c.rotate(.06 * insert * Math.sin(9 * t))
  paper(c, '#fff8de', -.414, 0, .828, .439, .04)
  line(c, '#94aab6', .023, [-.32, .106], [-.019, .106])
  line(c, '#94aab6', .023, [-.32, .183], [-.096, .183])
  line(c, '#94aab6', .023, [-.32, .26], [.043, .26])
  shape(c, '#f26365', [.203, .296],
    [.149, .244, .021, .145, .112, .092], [.15, .063, .197, .095, .203, .13],
    [.259, .032, .389, .116, .3, .214], [.203, .296])
  c.restore()

  shape(c, '#ffd799', left, [0, .197], right, [.535, .378], [.534, .406, .49, .406],
    [-.49, .406], [-.535, .406, -.535, .36])
  shape(c, edge, [-.52, .385], [-.135, .122], [0, .175], [.135, .122], [.519, .385])
  shape(c, '#ffe4af', [-.528, .395], [-.131, .157], [0, .233], [.134, .157], [.528, .395],
    [.5, .408], [-.5, .408])
  for (let i = 0; i < 6; i++) {
    const x = -.421 + .16 * i
    line(c, i % 2 ? '#629ebf' : '#e36d61', .036, [x, .353], [x + .043, .315])
  }
  if (flap > 0) {
    shape(c, '#ffe8be', left, [0, -.093 + flap], right)
    line(c, edge, .025, left, [0, -.093 + flap], right)
    circle(c, '#cb4848', 0, -.093 + .82 * flap, .067 * flap / .327)
  }
}

addEffect('letter', '#ffb18e', 2300, {
  es: ["carta", "cartas", "buzón", "postal", "postales", "buzones"],
  ca: ["carta", "cartes", "bústia", "postal", "postals", "bústies"],
  en: ["letter", "letters", "envelope", "postcard", "postcards", "envelopes", "mailbox"],
  ja: ["手紙", "てがみ", "封筒", "絵葉書", "ふうとう", "えはがき", "葉書", "はがき", "絵はがき"],
}, ({c, t, em, ink, glyph, count, side, width}) => {
  const arrive = ease(.01, .238, t)
  const leave = ease(.793, 1, t)
  const open = ease(.128, .305, t) - ease(.739, .888, t)
  const insert = ease(.227, .435, t) - ease(.643, .797, t)
  const tug = pulse(.271, .429, .562, t)
  const flight = 1 - arrive + leave
  const reach = Math.min(.69, width * .29)
  ink({scaleY: 1 - .053 * pulse(.089, .169, .259, t) + .04 * tug})
  for (let i = 0; i < count; i++) {
    const u = 2 * (i + .5) / count - 1
    const unfold = ease(.195, .408, t - Math.abs(u) * .087) - ease(.635, .828, t)
    glyph(i, {
      x: em * .044 * u * unfold,
      y: side * em * (.072 - .074 * Math.abs(u)) * unfold,
      rotate: u * .045 * unfold,
      color: tint((1 - .33 * Math.abs(u)) * unfold, 255, 214, 171)
    })
  }
  c.translate(reach * (arrive - 1 + leave), -.054 * (1 - insert) * (1 - flight) - .027 * tug)
  c.rotate(-.31 * (1 - arrive) + .265 * leave - .04 * insert)
  const size = .955 - .305 * flight
  c.scale(size, size)
  envelope(c, open, insert, t)
  c.globalAlpha *= tug
  line(c, '#ffe0ae', .042, [-.53, -.253], [-.615, -.344])
  line(c, '#ffe0ae', .033, [.54, -.201], [.656, -.256])
})

function combination(c, angle, open) {
  c.save()
  c.translate(0, .138)
  circle(c, '#12575e', 0, .011, .239)
  circle(c, '#dbfff3', 0, 0, .233)
  circle(c, '#223946', 0, 0, .209)
  c.rotate(angle)
  for (let i = 1; i < 10; i++) {
    const a = turn * i / 10
    const point = r => [r * Math.sin(a), -r * Math.cos(a)]
    line(c, '#a7d2d6', .022, point(.173), point(i % 2 ? .147 : .131))
  }
  shape(c, '#ffd575', [-.047, -.137], [0, -.201], [.047, -.137])
  circle(c, gradient(c, -.063, -.079, .077, .073, '#ffecaf', '#e8933e'), 0, 0, .106)
  line(c, '#7f462a', .029, [0, -.064], [0, .041])
  c.globalAlpha *= open
  circle(c, '#9bffcf', 0, 0, .104)
  line(c, '#1e615d', .029, [-.054, -.005], [-.014, .036], [.057, -.047])
  c.restore()
}

addEffect('secret', '#80e8d6', 2360, {
  es: ["secreto", "secretos", "misterio", "candado", "secreta", "secretas", "misterios"],
  ca: ["secret", "secrets", "misteri", "cadenat", "secreta", "secretes", "misteris"],
  en: ["secret", "secrets", "mystery", "padlock", "secrecy", "secretly"],
  ja: ["秘密", "ひみつ", "内緒", "南京錠", "ないしょ", "なんきんじょう"],
}, ({c, t, em, count, glyph, ink, side, accent}) => {
  const dial = -2.22 + 4.71 * ease(.009, .161, t) - 3.82 * ease(.169, .302, t) + 1.33 * ease(.31, .393, t)
  const open = ease(.388, .48, t)
  const recoil = pulse(.386, .476, .61, t)
  const leave = ease(.731, 1, t)
  const squeeze = pulse(.055, .341, .478, t)
  ink({scaleX: 1 - .041 * squeeze + .038 * recoil, y: side * em * (.054 * recoil - .017 * squeeze)})
  for (let i = 0; i < count; i++) {
    const p = i / Math.max(1, count - 1)
    const bounce = pulse(.351, .461, .676, t - .127 * p)
    glyph(i, {y: side * em * .047 * bounce,
      rotate: .037 * bounce - dial * .019 * squeeze,
      color: tint(.77 * open * (1 - leave) + .2 * bounce, 163, 255, 227)})
  }
  const arrival = 1 - ease(0, .19, t)
  const size = .949 - .24 * arrival - .185 * leave
  c.translate(-.036 * recoil, -.016 * recoil + .044 * arrival)
  c.scale(size, size)
  c.rotate(-.078 * recoil - .031 * dial)
  c.save()
  c.translate(-.18, .022)
  c.rotate(-.86 * open - .064 * recoil)
  const steel = gradient(c, 0, -.387, 0, .014, '#e8f3fb', '#98adc7', '#7290af')
  line(c, steel, .1, [0, .039], [0, -.217], [0, -.458, .36, -.458, .36, -.217], [.36, .039])
  line(c, '#fffdf4', .024, [-.012, -.208], [-.012, -.344, .126, -.397])
  c.restore()

  paper(c, '#318e93', -.375, -.126, .75, .589, .105)
  paper(c, gradient(c, -.24, -.147, .214, .398, '#bafae2', accent, '#41aba9'),
    -.375, -.147, .75, .567, .106)
  for (const x of [-.298, .298]) circle(c, '#14757a', x, .131, .021)
  combination(c, dial, open)
  c.globalAlpha *= pulse(.389, .494, .695, t)
  line(c, accent, .039, [-.47, -.167], [-.568, -.192])
  line(c, '#ffe092', .039, [-.448, -.248], [-.511, -.336])
  line(c, '#ffe092', .043, [.275, -.254], [.34, -.36])
  line(c, accent, .031, [.361, -.195], [.479, -.228])
})

addEffect('goodbye', '#acdfff', 2340, {
  es: ["adiós", "hasta luego", "despedida", "hasta pronto", "me despido", "despedidas"],
  ca: ["adeu", "comiat", "a reveure", "fins aviat", "fins després", "adeu-siau"],
  en: ["goodbye", "farewell", "bye", "see you soon", "good-bye", "good bye", "see you later"],
  ja: ["別れ", "さよなら", "さようなら", "またね", "バイバイ", "わかれ", "お別れ", "じゃあね", "じゃあまた", "おわかれ"],
}, ({c, t, em, width, count, glyph, side, alpha, accent}) => {
  const entrance = ease(0, .151, t)
  const exit = ease(.715, 1, t)
  const wave = entrance - exit
  const phase = turn * 2.6 * t - .901
  const swing = Math.sin(phase)
  for (let i = 0; i < count; i++) {
    const p = phase - 2.72 * (i + .5) / count
    glyph(i, {
      y: side * em * wave * (.03 + .061 * Math.sin(p)),
      rotate: .068 * wave * Math.cos(p),
      x: .025 * wave * em * Math.cos(p),
      color: tint(alpha * (.73 + .18 * Math.sin(p)), 182, 227, 255)
    })
  }
  // The traveller waves back as the little suitcase rattles away.
  const travel = ease(.07,1,t)
  const step = Math.sin(turn*3*t)
  c.translate((travel-.44)*Math.min(1.07,width*.46),.04*step)
  const scale=1-.39*ease(.38,1,t)
  c.scale(scale,scale)
  for (const s of [-1,1]) {
    const foot=.08*s+.131*step*s
    line(c,'#7b94d0',.108,[.075*s,.142],[foot,.37])
    line(c,'#fff4d7',.077,[foot-.02,.389],[foot+.061,.389])
  }
  // Wheeled luggage to the left.
  line(c,accent,.052,[-.218,.04],[-.384,.055],[-.438,.23])
  c.save()
  c.translate(-.49,.235-.042*step)
  c.rotate(.255)
  paper(c,'#ef674d',-.164,-.19,.328,.363,.063)
  for (const s of [-1,1]) {
    line(c,'#ffd46c',.039,[s*.087,-.153],[s*.087,.128])
    circle(c,'#a5b3ce',s*.09,.192,.044)
  }
  c.restore()
  const face='#ffca92'
  circle(c,face,-.222,.037,.068)
  line(c,'#54d6c7',.11,[-.203,.024],[.014,-.04],[.27,.031])
  paper(c,'#42c7b8',-.165,-.12,.33,.336,.081)
  circle(c,'#844b42',-.025,-.265,.267)
  circle(c,face,0,-.222,.224)
  shape(c,'#783d3b',[-.226,-.195],[-.264,-.531,.211,-.609,.246,-.241],[.149,-.368],[-.017,-.238,-.226,-.195])
  for(const s of [-1,1])circle(c,'#382b4a',s*.091,-.192,.033)
  line(c,'#8e4439',.03,[-.045,-.098],[0,-.045,.049,-.098])
  c.translate(.29,.039)
  c.rotate(.51*swing+.472)
  line(c,'#66e5d1',.108,[0,0],[0,-.204])
  paper(c,face,-.09,-.371,.18,.212,.08)
  line(c,face,.057,[-.062,-.231],[-.123,-.301])
  line(c,accent,.034,[.124,-.36],[.183,-.307,.161,-.211])
  line(c,'#fff8d5',.03,[.207,-.394],[.263,-.328,.247,-.268])
})

function goldBand(c, x, pale, phase, overpass = false) {
  const r = .335
  const start = overpass ? -1.52 : 0
  const end = overpass ? -.044 : turn
  const light = .148 * Math.sin(phase)
  const metal = gradient(c, x - .09 + light, -.357, x + .139 + light, .374,
    ...(pale ? ['#f8b451', '#fff8b9', '#e3a345', '#fff5ab', '#e39640']
      : ['#f69f48', '#fff1a0', '#cd7335', '#ffd671', '#f49f4b']))
  arc(c, '#713b27', .136, x, 0, r, start, end)
  arc(c, metal, .106, x, 0, r, start, end)
  arc(c, '#fff4b48c', .018, x, 0, r + .032, start, end)
  if (!overpass) {
    arc(c, '#fffae1', .029, x, 0, r + .014, 3.597 + light, 4.183 + light)
    arc(c, '#fff3b1', .019, x, 0, r - .03, .444 + light, 1.263 + light)
  }
}

addEffect('promise', '#ffd671', 2440, {
  es: ["promesa", "promesas", "prometo", "prometí", "prometer", "prometes", "prometiste", "te juro", "juramento"],
  ca: ["promesa", "promeses", "prometo", "promès", "prometre", "promets", "jurament", "t’ho juro"],
  en: ["promise", "promises", "promised", "vow", "vows", "i swear"],
  ja: ["約束", "やくそく", "誓い", "ちかいを", "誓う", "ちかう", "約束して", "やくそくして"],
}, ({c, t, em, side, width, count, glyph, ink, accent}) => {
  const approach = ease(.048, .43, t)
  const settle = pulse(.325, .437, .617, t)
  const leave = ease(.765, 1, t)
  const joined = approach * (1 - leave)
  const spread = Math.min(.85, .377 + width * .22)
  const offset = lerp(spread, .229, approach) - .035 * settle
  const size = .719 + .273 * ease(0, .292, t) - .238 * leave

  ink({scaleX: 1 - .026 * joined,
    shadow: `0 0 ${.272 * em}px rgba(255,192,88,${.49 * joined})`})
  for (let i = 0; i < count; i++) {
    const u = (i + .5) / count - .5
    const p = t - Math.abs(u) * .283
    const pull = pulse(.281, .439, .704, p)
    glyph(i, {x: -.121 * em * u * pull,
      y: em * side * (.076 * pull - .021 * pulse(.511, .638, .773, p)),
      rotate: .076 * u * pull,
      color: tint(.731 * joined + .231 * pull, 255, 224, 144)})
  }

  c.scale(size, size)
  c.rotate(.107 * (1 - approach) - .147 * approach - .104 * settle + .23 * leave)
  c.save()
  c.globalAlpha *= joined
  halo(c, accent, 0, 0, .372)
  c.restore()
  goldBand(c, -offset, true, t * 8)
  goldBand(c, offset, false, t * 8 + 2)
  // The left band crosses in front at the top and behind at the bottom.
  goldBand(c, -offset, true, t * 8, true)

  const shine = pulse(.337, .501, .769, t)
  const a = -.987 + .558 * ease(.351, .739, t)
  gleam(c, '#fffde4', offset + .346 * Math.cos(a), .346 * Math.sin(a), .156 * shine)
  gleam(c, '#ffdc7b', offset + .453 * Math.cos(a), .345 * Math.sin(a) - .111, .068 * shine)
})

function seed(c, x, y, angle, length, loose) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  const stem = loose ? '#ffe1a8' : '#e2ffd5'
  const tuft = loose ? '#ffffe4' : '#fffed5'
  line(c, stem, loose ? .039 : .029, [0, 0], [.021, -length * .53, 0, -length])
  if (loose) line(c, '#db9b58', .04, [0, .023], [.005, -.025])
  const r = loose ? .124 : .083
  for (let i = -1; i <= 1; i++) {
    const angle = 1.1 * i
    const tipX = r * Math.sin(angle), tipY = -length - r * Math.cos(angle)
    line(c, tuft, loose ? .037 : .032, [0, -length], [tipX * .826, -length - .022, tipX, tipY])
  }
  c.restore()
}

addEffect('wish', '#faf3b4', 2580, {
  es: ["deseo", "deseos", "anhelo", "ojalá", "pedir un deseo", "pide un deseo"],
  ca: ["desig", "desitjos", "anhel", "desitjo", "tant de bo"],
  en: ["wish", "wishes", "wishing", "wished"],
  ja: ["願い", "ねがい", "願う", "ねがう", "願って", "ねがって", "願い事", "ねがいごと"],
}, ({c, t, width, em, count, glyph, ink, accent}) => {
  const grow = ease(0, .205, t)
  const breath = pulse(.106, .36, .684, t)
  const end = ease(.773, 1, t)
  const span = Math.min(1.26, .82 + width * .2)
  const base = -.52 * span
  const sway = .192 * breath - .045 * Math.sin(10 * t) + .043 * end
  const x = base + sway, y = -.101 + .057 * breath + .185 * (1 - grow)
  ink({x: .038 * em * breath, rotate: -.014 * breath})
  for (let i = 0; i < count; i++) {
    const u = (i + .5) / count
    const time = t - .348 * u
    const lift = pulse(.203, .365, .595, time)
    glyph(i, {
      x: .052 * em * lift,
      y: -.073 * em * lift + .02 * em * pulse(.134, .229, .355, time),
      rotate: .058 * lift,
      color: tint(lift, 255, 255, 211)
    })
  }

  line(c, '#a9dc69', .062, [base - .129, .416], [base - .074, .26, x + .073, .186, x, y])
  shape(c, '#a7df73', [base - .079, .326], [base - .278, .303, base - .29, .107],
    [base - .095, .13, base - .079, .326])
  shape(c, '#56ab72', [base - .109,.37], [base + .04,.226,base + .18,.264],
    [base + .123,.375,base - .109,.37])
  halo(c, accent, x, y, .327)
  const scale = .46 + .54 * grow - .24 * end
  for (let i = 0; i < 15; i++) {
    const a = i * turn / 15 - .263 + .225 * sway
    const moving = i > 0 && i < 7
    const takeoff = .174 + (i - 1) * .079
    const flight = moving ? clamp((t - takeoff) / .519) : 0
    const drift = 1 - (1 - flight) ** 1.64
    const sx = x + .043 * Math.sin(a), sy = y - .043 * Math.cos(a)
    const finalX = .6 * span + .114 * Math.sin(5 * i)
    const finalY = .096 + .173 * Math.cos(3.87 * i)
    const height = .082 * Math.sin(8.2 * flight + i) * Math.sin(flight * Math.PI)
    const tilt = lerp(a, .465 + .402 * Math.sin(i + 6 * flight), ease(0, .318, flight))
    const len = (.198 + .03 * Math.sin(i * 3.69)) * scale
    c.save()
    c.globalAlpha *= 1 - ease(.65, 1, flight)
    seed(c, lerp(sx, finalX, drift), lerp(sy, finalY, drift) + height, tilt, len, flight > .08)
    c.restore()
  }
  circle(c, '#eda953', x, y, .074 * scale)
  circle(c, '#ffee9c', x - .012, y - .019, .044 * scale)
})
