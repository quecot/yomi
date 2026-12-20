// Coordinates are centered on the little stage above or below the lyric.
const { sin, cos, PI, exp, abs, min, max } = Math
const tau = 2 * PI
const dusk = '#33244f', milk = '#fff9dd', honey = '#ffcf66'
const pulse = (t, center, width) => exp(-(((t - center) / width) ** 2))
function ease(t, a, b) {
  const f = min(1, max(0, (t - a) / (b - a)))
  return f * f * (3 - 2 * f)
}
function place(c, x, y, angle = 0, sx = 1, sy = sx) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(sx, sy)
}
function paint(c, fill, stroke, weight) {
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = weight
    c.stroke()
  }
}
function path(c, fill, edge, w, [x, y], ...points) {
  c.beginPath()
  c.moveTo(x, y)
  for (const p of points) {
    if (p.length === 2) c.lineTo(...p)
    else if (p.length === 4) c.quadraticCurveTo(...p)
    else c.bezierCurveTo(...p)
  }
  if (fill) c.closePath()
  paint(c, fill, edge, w)
}
function line(c, color, w, ...points) {
  path(c, null, color, w, ...points)
}
function oval(c, x, y, rx, ry, fill, edge, w = 2, angle = 0) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, angle, 0, tau)
  paint(c, fill, edge, w)
}
function dot(c, x, y, r, fill, edge, w = 2) {
  oval(c, x, y, r, r, fill, edge, w)
}
function box(c, x, y, w, h, r, fill, edge, weight = 2) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  paint(c, fill, edge, weight)
}
function star(c, x, y, r, color, edge) {
  c.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = PI * i / 5
    const length = i % 2 ? r * .53 : r
    const dx = x + length * sin(a), dy = y - length * cos(a)
    if (i === 0) c.moveTo(dx, dy)
    else c.lineTo(dx, dy)
  }
  c.closePath()
  paint(c, color, edge, 1.7)
}

export default {
  moon: [
    // The rabbit's pestle drives the mochi down. It sticks for a beat on the way up.
    function mochiMoon({ c, t, ink }) {
      const hits = [.295, .56, .805]
      let strike = 0, rebound = 0, bounce = 0
      for (const moment of hits) {
        strike += ease(t, moment - .098, moment) - ease(t, moment + .016, moment + .124)
        rebound += pulse(t, moment + .093, .043)
        bounce += pulse(t, moment + .015, .029)
      }
      ink({ scaleY: 1 - .052 * bounce, y: .038 * bounce - .015 * rebound })
      const rise = ease(t, .015, .27)
      const gold = '#e39b54'
      for (const s of [-1, 1]) {
        place(c, 24 * s, 20, .07 * sin(10 * t + s), s, 1)
        for (let i = 0; i < 2; i++) {
          const x = 8 + i * 10, y = -26 + i * 11 + 4 * sin(8 * t + s + i)
          line(c, gold, 2.1, [0, 1], [x - 7, y + 6, x, y])
          oval(c, x, y, 3.5, 9, i ? honey : milk, gold, 1.2, .63)
        }
        path(c, '#eb9749', null, 0, [-1, 0], [7, -8, 23, -7], [9, -5, 2, 2])
        c.restore()
      }
      place(c, 0, 2 - 4 * rise, 0, .79 + .21 * rise)
      dot(c, 0, 0, 25.5, '#ffbd52', '#a55946', 2.3)
      dot(c, -1, -1.7, 23.4, '#ffe78a')
      line(c, milk, 3, [-20, -6], [-16, -18, -5, -20])
      for (const [x, y, r] of [[13, -13, 4], [8, -18, 1.7], [-19, -2, 2.7]]) {
        dot(c, x, y, r, '#f7c565')
      }
      oval(c, -1, 17, 22, 3.2, '#e8a14d')
      place(c, -9, 16, .11 * strike, 1 + .09 * bounce, 1 - .12 * strike)
      dot(c, -9, -3, 4.8, '#655187', dusk)
      oval(c, 0, -5, 9, 8, '#4f3f7d', dusk)
      oval(c, 2, -7, 5, 6, '#8973b7')
      place(c, 1, -16 + 1.2 * strike, .16 * strike - .09 * rebound)
      oval(c, -5, -9, 3.8, 10.5, '#534481', dusk, 1.8, -.41 - .1 * rebound)
      oval(c, 1.7, -10, 3.6, 10, '#534481', dusk, 1.8, .08 - .23 * rebound)
      oval(c, 1.5, 0, 9.5, 8.5, '#51407a', dusk)
      dot(c, 5, -2, 1.75, milk)
      oval(c, 3, 2.5, 2.7, 1.4, '#f68a9e')
      c.restore()
      c.restore()
      path(c, '#a74d45', dusk, 2, [4, 8], [20, 8], [18, 18], [6, 18])
      line(c, '#f09a5c', 2.6, [9, 12], [9.5, 16])
      oval(c, 12, 8, 8.7, 3.5, '#753550', dusk, 1.7)
      oval(c, 12, 7 - 2 * rebound, 6.1 + 1.1 * bounce, 3 + 3 * rebound - 1.2 * bounce, milk)
      place(c, -3, 4, -1.02 + .88 * strike - .08 * rebound)
      line(c, dusk, 4.8, [-2, 0], [15, 0])
      line(c, '#f5a064', 2.7, [-2, 0], [15, 0])
      box(c, 11, -7, 8.5, 13, 2, '#e17644', dusk)
      line(c, '#ffd280', 2.4, [13.8, -4], [13.8, 1])
      c.restore()
      dot(c, -3, 4, 3.9, '#725ba2', dusk)
      c.restore()
    },

    // Five phases unfold from one pearl. The terminator is a half ellipse.
    function lunarPhases({ c, t, ink }) {
      const open = ease(t, .025, .355) - ease(t, .758, .995)
      const scroll = sin(tau * (t - .435))
      ink({ scaleX: 1 + .046 * open, y: -.02 * cos(9 * t) })
      line(c, '#8573bd', 2.8, [-46 * open, 9], [0, -19 * open, 46 * open, 9])
      for (const i of [-2, 2, -1, 1, 0]) {
        const n = abs(i)
        const r = [19, 10.7, 7.1][n] * (.76 + .24 * open)
        const x = [0, 29.6, 46.8][n] * Math.sign(i) * open
        const y = -5 + 3.35 * n * n * open + 2.15 * sin(9.5 * t + i * .86)
        const phase = min(.997, max(-.997, 1 - .75 * n + .33 * scroll * Math.sign(i) - .35 * (1 - open)))
        place(c, x, y, .11 * i, i < 0 ? 1 : -1, 1)
        dot(c, 0, 0, r, '#655699', dusk, 2.4)
        c.beginPath()
        c.arc(0, 0, r - .5, -PI / 2, PI / 2)
        c.ellipse(0, 0, abs(phase) * (r - .5), r - .5, 0, PI / 2, PI * 1.5, phase < 0)
        c.closePath()
        paint(c, n === 0 ? '#ffe587' : '#fff3b5')
        if (!n) {
          c.save()
          c.clip()
          for (const [px, py, pr] of [[.43, -.3, .26], [.58, .07, .097], [-.32, .49, .21], [-.58, .21, .107]]) {
            const dx = (px + .11 * scroll) * r
            dot(c, dx, py * r, pr * r, '#fff2b4')
            dot(c, dx, py * r - 1.3, pr * r, '#eeb065')
          }
          line(c, milk, 3, [-13, -5], [-10, -12, -4, -13])
          c.restore()
        }
        c.restore()
      }
      for (const s of [-1, 1]) {
        star(c, 34 * s * open, -17 + 3 * sin(13 * t + s), (3.4 + 1.3 * cos(15 * t + s)) * open, honey)
        dot(c, 20 * s * open, 15 + 2 * cos(12 * t + s), 2.1 * open, milk)
      }
    },

    // The legs touch first. A puff of regolith rolls away before the flag unfurls.
    function touchdown({ c, t, ink }) {
      const descent = ease(t, .05, .48), land = pulse(t, .49, .043)
      const unfold = ease(t, .46, .71), turn = sin(14 * t)
      ink({ y: .049 * land, scaleY: 1 - .056 * land })
      const rim = '#353864'
      dot(c, -36 + 6 * t, -12 - 3 * sin(t * PI), 9.7, '#439fda', rim, 2)
      place(c, -36 + 6 * t, -12 - 3 * sin(t * PI), -.29 + .5 * t)
      path(c, '#8feab4', null, 0, [-7, -5], [-3, -10, 3, -8], [1, -3], [-4, -2], [-3, 2])
      path(c, '#78dcb2', null, 0, [2, 0], [8, -2], [7, 6, 2, 8], [0, 4])
      line(c, milk, 1.7, [-8, 1], [-2, 4, 3, 4])
      c.restore()
      path(c, '#9f9bd4', rim, 2.4, [-49, 20], [-32, 3, 24, 0, 49, 17],
        [55, 23, 27, 26], [3, 30, -36, 27, -49, 20])
      path(c, '#d7dffa', null, 0, [-46, 20], [-24, 4, 24, 3.5, 48, 17],
        [27, 17, 18, 25, -10, 23], [-28, 20, -35, 24, -46, 20])
      for (const [x, y, r] of [[-29, 17, 8], [25, 13, 6], [10, 22, 8.5], [-8, 21, 3.5]]) {
        oval(c, x, y + 1.3, r, .37 * r, '#f8f2ff')
        oval(c, x, y, r, .37 * r, '#8077b9')
      }
      place(c, 11 - 15 * descent, -12 + 10 * descent + 1.9 * land, -.12 * (1 - descent))
      const fire = (1 - ease(t, .39, .493)) * (.85 + .15 * sin(77 * t))
      path(c, '#ff9155', null, 0, [-5, 6], [0, 7 + 16 * fire], [5, 6])
      path(c, milk, null, 0, [-3, 6], [0, 7 + 10 * fire], [3, 6])
      for (const s of [-1, 1]) {
        place(c, 0, 0, 0, s, 1)
        const leg = 12 + 4 * descent
        line(c, rim, 3.6, [7, 2], [leg, 14 - 2 * land])
        line(c, '#f7a94c', 2.6, [2, 6], [leg - 2, 11 - 2 * land])
        line(c, rim, 3.7, [leg - 3, 14 - 2 * land], [leg + 3, 14 - 2 * land])
        c.restore()
      }
      path(c, '#f4f6fa', rim, 2.5, [-13, 3], [-12, -7], [-6, -13], [6, -13], [12, -7], [13, 3])
      box(c, -8, -9, 16, 8, 3, '#3975a3', rim, 2)
      line(c, '#8ff4ff', 2.5, [-5, -4], [-2, -7])
      box(c, -15, 1, 30, 6, 2, '#f6a547', rim)
      line(c, '#ffe597', 2, [-11, 3.5], [3, 3.5])
      c.restore()
      place(c, 22, 13, .03, 1, .04 + .96 * ease(t, .385, .594))
      line(c, rim, 2.8, [0, 0], [0, -34])
      dot(c, 0, -34, 2.8, honey, rim, 1.3)
      place(c, 0, -31, 0, .065 + .935 * unfold, 1)
      path(c, '#ff596c', '#813759', 1.8, [0, 0], [10, -6, 13, 4 + 2 * turn, 24, -2 + 2 * turn],
        [22, 10 + 2 * turn], [13, 16 + 2 * turn, 10, 6, 0, 12])
      star(c, 8.5, 5.4, 4.6, milk)
      c.restore()
      c.restore()
      for (let i = 0; i < 8; i++) {
        const p = ease(t, .4 + .014 * i, .7 + .016 * i)
        dot(c, -4 + (i % 2 ? 1 : -1) * (8 + (22 + i) * p),
          10 - (4 + i) * sin(PI * p), (3 + (i % 3)) * sin(PI * p), '#e8e7ff')
      }
    },

    function cradleMoon({ c, t, ink }) {
      const swing = .26 * sin(8.6 * t - 1.05) * (1 - .3 * t)
      const doze = ease(t, .21, .47) - ease(t, .81, .96)
      ink({ rotate: swing * .093, y: .018 * doze })
      place(c, -3, -25, swing)
      line(c, '#c390c9', 2, [0, -5], [0, 6])
      dot(c, 0, 2, 4, '#e27ab1', dusk, 1.8)
      place(c, 0, 21)
      for (const [x, y, length, lag] of [[19, -1, 16, 0], [-23, -3, 13, .55]]) {
        place(c, x, y, -swing + .31 * sin(9 * t + lag))
        line(c, '#ffb779', 1.8, [0, 0], [0, length])
        star(c, 0, length, 6.5, honey, '#9c4e50')
        dot(c, -1.4, length - 1.2, 1.25, milk)
        c.restore()
      }
      path(c, '#ff96ab', '#733459', 2.7, [1, -20],
        [-5, -2, 12, 6, 24, -5], [20, 21, -7, 27, -20, 10], [-29, -4, -18, -22, 1, -20])
      path(c, '#ffd49a', null, 0, [-1, -19], [-6, -4, 10, 7, 21, 0],
        [15, 13, -4, 19, -17, 8], [-25, -4, -15, -19, -1, -19])
      line(c, milk, 3, [-18, -5], [-17, -11, -11, -14])
      oval(c, -12.5, 6.3, 4, 2.5, '#fa728a')
      const lid = -2.5 + 4.4 * doze
      line(c, dusk, 2.6, [-14, -.7], [-11, lid + 2, -7, -.7])
      line(c, dusk, 1.8, [-13, 0], [-15, 1.5])
      oval(c, -2, 7, 1.8, 1.5 + doze * (1.3 + sin(19 * t)), '#89405b')
      c.restore()
      c.restore()
    }
  ],

  butterfly: [
    // A swallowtail alights in profile. The stem flexes under its weight.
    function nectar({ c, t, ink }) {
      const visit = ease(t, .08, .389) - ease(t, .68, .961)
      const sink = 4.6 * pulse(t, .418, .071) - 2.4 * pulse(t, .738, .055)
      const head = 15 + 2.5 * visit, level = 5.6 + 4 * visit + sink
      const beat = .5 + .5 * cos(tau * (t - .48) * 5)
      ink({ y: .0075 * sink, rotate: -.023 * visit })
      line(c, '#236969', 5, [35, 26], [33, 14, head + 6, level + 2, head, level])
      line(c, '#64d197', 2.4, [34, 26], [32, 15, head + 6, level + 3, head, level])
      path(c, '#5bd6a5', '#236969', 2, [32, 21], [36, 9 + sink, 49, 9 + sink], [48, 21, 32, 21])
      place(c, head, level, -.19 + .044 * sink, 1, .74)
      for (let i = 0; i < 8; i++) {
        place(c, 0, 0, i * PI / 4)
        oval(c, 0, 10, 5.4, 8.7, i % 2 ? '#ffaca9' : '#ffdade', '#b34871', 1.65)
        c.restore()
      }
      dot(c, 0, 0, 8.3, '#ffaf41', '#bd4f48')
      oval(c, -2.5, -2.1, 3.8, 2.6, milk)
      c.restore()
      const x = head - 13 - 18 * (1 - visit) + 24 * ease(t, .681, 1)
      const y = level - 6.9 - (1 - visit) * 5.7 + (1 - beat) * 1.8
      place(c, x, y, -.095 - .05 * visit, .54 + .265 * visit)
      for (const far of [true, false]) {
        const wing = far ? .61 * beat + .36 : beat
        place(c, -4, -1, .035 + (1 - wing) * .26 + (far ? .43 : 0),
          (far ? .73 : 1) * (.33 + .67 * wing), .55 + .45 * wing)
        path(c, far ? '#6757bf' : '#3670d8', dusk, 2.8, [0, 0],
          [-8, 17, -25, 21, -30, 13], [-40, 21], [-36, 9],
          [-52, 1, -34, -13, -23, -10], [-12, -10, 0, 0])
        path(c, '#6cf2db', null, 0, [-5, 1], [-14, 14, -26, 14, -29, 8], [-23, 4, -21, 0, -5, 1])
        dot(c, -33, 3.5, 4.7, '#ffc26c', dusk, 1.7)
        dot(c, -33, 3.5, 2.4, dusk)
        path(c, far ? '#8279df' : '#54d4f6', dusk, 3.2, [0, 0],
          [-4, -15, -21, -32, -40, -29], [-53, -26, -43, -7, -36, -4], [-22, 3, -9, 3, 0, 0])
        path(c, far ? '#474590' : '#3871ce', null, 0, [-4, -2],
          [-20, 1, -45, -4, -43, -24], [-35, -20, -22, -8, -4, -2])
        line(c, dusk, 2, [-2, -1], [-18, -6, -34, -22])
        line(c, milk, 2.5, [-29, -24], [-22, -23, -17, -19])
        for (const [a, b] of [[-39, -19], [-35, -12], [-28, -8]]) dot(c, a, b, 2.1, milk)
        c.restore()
      }
      oval(c, -6, .5, 12.2, 3.7, '#392750', dusk, 1.5, -.14)
      line(c, '#ad97ec', 2.7, [-12, -.2], [-5, -1])
      line(c, dusk, 1.9, [5, -3], [7, -15, 13, -15])
      line(c, dusk, 1.9, [5, -3], [13, -11, 17, -10])
      dot(c, 13, -15, 2, honey, dusk, 1.2)
      dot(c, 17, -10, 2, honey, dusk, 1.2)
      dot(c, 4, -2, 5.2, '#4b336a', dusk)
      dot(c, 6, -3, 1.7, milk)
      line(c, dusk, 1.8, [7, 0], [14, -1, 11, 8 + 2 * visit])
      line(c, dusk, 1.8, [0, 2], [3, 7], [8, 8])
      c.restore()
    }
  ],

  bell: [
    // A bronze bell swings from a silk bow. The clapper trails its shell.
    function swingingBell({ c, t, ink }) {
      const strength = ease(t, .02, .19) * (1 - .9 * ease(t, .57, .98))
      const phase = 2.15 * tau * (t - .17)
      const sway = .49 * strength * sin(phase)
      const hit = abs(sin(phase - .42)) ** 6 * strength
      const edge = '#78344b'
      ink({ rotate: .07 * sway, y: -.037 * hit })
      for (const d of [-1, 1]) {
        const arc = 33 + d * 17 * -sway + hit * 4
        for (let i = 0; i < 2; i++) {
          const x = d * (arc + 6 * i)
          const r = 4 + 4 * hit + i * 4
          line(c, i ? '#e67657' : honey, 3 - i * .6,
            [x, 6 - r], [x + d * 8, 6, x, 6 + r])
        }
      }
      place(c, 0, -16, sway)
      path(c, '#ed8c3f', edge, 2.7, [-22, 31], [-12, 22, -18, 3, 0, 3],
        [18, 3, 12, 22, 22, 31], [0, 37, -22, 31])
      path(c, honey, null, 0, [-20, 30], [-12, 19, -15, 4, 0, 4],
        [7, 6, 5, 22, 12, 30])
      line(c, milk, 3.7, [-9, 20], [-8, 11, -5, 10])
      line(c, '#fff5aa', 2.7, [-15, 24], [0, 20, 15, 24])
      oval(c, 0, 31, 22, 5, '#a9453b', edge, 3.8)
      oval(c, 0, 31, 21.6, 4.5, '#9a483d', '#ffcc5e', 2.6)
      const clapper = 10.5 * strength * cos(phase - .38)
      dot(c, clapper, 35, 5.6, '#ffd362', edge, 2.4)
      dot(c, clapper - 1.7, 33.5, 1.65, milk)
      c.restore()
      place(c, 0, -16, -.29 * sway)
      for (const d of [-1, 1]) {
        place(c, 0, 0, 0, d, 1)
        path(c, '#ef5174', edge, 2.3, [1, 0], [14, -13, 19, -8, 18, 2],
          [18, 12, 9, 5, 1, 0])
        line(c, '#ffc7b1', 2.1, [8, -1], [12, -4, 14, -3])
        c.restore()
      }
      dot(c, 0, 0, 5, '#ff776b', edge)
      c.restore()
    }
  ],

  drum: [
    // The beater beads lag the handle and tap opposite faces on alternate turns.
    function pelletDrum({ c, t, ink }) {
      const twist = sin(tau * 2.7 * (t - .48))
      const velocity = cos(tau * 2.7 * (t - .48))
      const rim = '#562540'
      const clap = abs(twist) ** 12
      ink({ rotate: .041 * twist, scaleX: 1 + .043 * clap, y: -.027 * clap })
      place(c, 0, -4, .1 * velocity)
      box(c, -3.5, 11, 7, 20.5, 3, '#ed9452', rim, 2.3)
      line(c, '#ffe195', 2, [-1, 21], [-1, 28])
      const spread = 1 - .59 * twist * twist
      const edge = 8 * twist
      const bead = s => {
        const lag = sin(tau * 2.7 * (t - .48) - .4)
        const move = min(1, lag * lag * 1.16)
        const x = s * (21 * spread + 20 - 36 * move)
        const y = s * (5.7 * velocity - 5 * lag)
        const cord = [[s * 20 * spread, 0], [s * (37 - 24 * move), y + 13 * lag, x, y]]
        line(c, rim, 3.8, ...cord)
        line(c, '#f9aa4e', 1.9, ...cord)
        dot(c, x, y, 5.2, '#f64b5a', rim, 2.2)
        dot(c, x - 1.2, y - 1.8, 1.8, '#ffe5b0')
      }
      const front = twist < 0 ? -1 : 1
      bead(-front)
      oval(c, -edge, 0, 22 * spread, 22, '#ac3152', rim, 2.4)
      oval(c, 0, 0, 22 * spread, 22, '#f35a50', rim, 2.4)
      place(c, 0, 0, 0, spread, 1)
      dot(c, 0, 0, 17.6, '#fff2be', rim, 1.7)
      for (let i = 0; i < 12; i++) {
        dot(c, 19.8 * cos(i * PI / 6), 19.8 * sin(i * PI / 6), 1.25, honey)
      }
      for (let i = 0; i < 3; i++) {
        place(c, 0, 0, i * tau / 3 + .38 * twist)
        path(c, '#303c6b', null, 0, [-4, -5], [-9, -12, 6, -17, 12, -4],
          [8, -7, 5, -7, 3, -5], [2, 1, -3, -1, -4, -5])
        c.restore()
      }
      c.restore()
      bead(front)
      c.restore()
      for (const s of [-1, 1]) {
        place(c, s * (25 + 5 * clap), -7, 0, s * clap, clap)
        if (clap > .01) {
          line(c, honey, 4, [0, -7], [7, -14])
          line(c, milk, 3.3, [3, 2], [14, 2])
        }
        c.restore()
      }
    }
  ],

  night: [
    function goodnightWindow({ c, t, ink }) {
      // The casements pivot past edge-on. The last lit windows below
      // wink out one by one as the crescent rises over the rooftops.
      const swing = ease(t, .145, .515) - ease(t, .58, .903)
      const moon = ease(t, .16, .75)
      const breeze = sin(14 * t) * swing
      const oak = '#733847'
      ink({ scaleX: 1 + .04 * swing, rotate: .011 * breeze, y: -.03 * moon })
      path(c, '#302c74', '#f8b767', 5, [-26, 23], [-26, -3],
        [-26, -34, 26, -34, 26, -3], [26, 23])
      c.save()
      c.clip()
      const mx = -13 + 26 * moon, my = 2 - 15 * moon
      dot(c, mx, my, 11, '#ffe587')
      dot(c, mx + 5.4, my - 3.8, 10, '#302c74')
      for (const [x, y, phase] of [[-18, -8, 1], [-7, -17, 3], [18, -7, 2]]) {
        star(c, x, y, 2.6 + sin(13 * t + phase), milk)
      }
      for (let i = 0; i < 5; i++) {
        const x = -27 + i * 11, y = [6, 11, 7, 13, 4][i] + 3 * (1 - moon)
        box(c, x, y, 12, 20, 1, i % 2 ? '#655091' : '#1a224b')
        for (let j = 0; j < 2; j++) {
          const on = ease(t, .31 + i * .09 + j * .025, .39 + i * .09 + j * .025)
          box(c, x + 3.5, y + 2 + 6 * j, 4, 4, .5, on > .6 ? '#514382' : honey)
        }
      }
      c.restore()
      for (const side of [-1, 1]) {
        const width = cos(2.62 * swing + .17 * side * breeze)
        // Render the jamb even during the two nearly edge-on poses.
        line(c, oak, 4, [side * 26, -4], [side * 26, 23])
        if (abs(width) < .035) continue
        place(c, side * 26, 0, 0, -side * width, 1)
        const outside = width < 0
        path(c, outside ? '#397bb1' : '#499dbf', '#284466', 2.6,
          [0, 22], [0, -3], [0, -18, 12, -26, 26, -26], [26, 22])
        path(c, outside ? '#54c6cf' : '#90e5d9', null, 0,
          [3, -4], [4, -15, 13, -21, 22, -22], [22, -4])
        for (const y of [0, 7, 14]) line(c, '#224b75', 3, [5, y], [21, y])
        line(c, '#97fff0', 2.5, [3, -7], [3, 19])
        dot(c, 22, 6, 3.7, honey, oak, 1.8)
        c.restore()
      }
      box(c, -32, 21, 64, 6.4, 3, '#ffc990', oak, 2.2)
    },

    function tuckedIn({ c, t, ink }) {
      const breath = .5 + .5 * sin(tau * 1.75 * t - .9)
      const settle = ease(t, .047, .315)
      const closed = ease(t, .125, .305) - .55 * pulse(t, .757, .057)
      const puff = ease(t, .268, .63) - ease(t, .644, .716)
      ink({ y: .029 * settle - .022 * breath, scaleY: 1 - .028 * settle + .026 * breath })
      path(c, '#ad96e2', '#553c88', 2.6, [-43, 7], [-51, -8, -35, -7, -30, -4],
        [-2, -9, 18, 0, 36, -1], [47, -9, 51, 1, 45, 10],
        [52, 25, 42, 25, 31, 21], [15, 27, -19, 27, -36, 22], [-52, 27, -48, 14, -43, 7])
      line(c, '#ebceff', 3.6, [-41, 14], [-21, 22, 29, 18])
      // Tail arcs over the blanket and curls in on itself.
      const tail = [[17, 0], [42, 10, 48, -17, 36, -15 + 4 * cos(9 * t)]]
      line(c, dusk, 11.6, ...tail)
      line(c, '#62588c', 6.8, ...tail)
      const lift = 2.9 * breath
      path(c, '#7365d4', '#432e75', 2.4, [-12, 13], [-8, -21 - lift, 24, -27 - lift, 36, 8],
        [42, 18, 16, 20, -12, 13])
      line(c, '#ad9dff', 3.4, [8, -12 - lift], [19, -17 - lift, 27, -7])
      for (const [x, y, r] of [[15, -4, 5.8], [26, 6, 3.9], [6, 8, 3.5]]) {
        star(c, x, y - lift * .72, r, '#ffe08c')
      }
      place(c, -17, -2.5 + 5 * settle - breath, -.045 - .17 * (1 - settle))
      const twitch = 4.6 * pulse(t, .743, .045)
      path(c, '#48406f', '#271e45', 2.5, [-17, -4], [-18, -19], [-7, -12],
        [0, -14, 7, -12], [16 + twitch, -19 + twitch], [17, -4],
        [24, 18, -23, 18, -17, -4])
      for (const s of [-1, 1]) {
        place(c, 0, 0, 0, s, 1)
        path(c, '#ef95ae', null, 0, [10, -10], [14, -14], [14, -8])
        if (closed < .75) oval(c, 7.4, -1.5, 2.4, 3.6 * (1 - closed), honey)
        else line(c, milk, 2.1, [4.6, -1.7], [7.5, .6, 10.6, -1.7])
        oval(c, 12, 3, 3, 1.6, '#bc6e95')
        oval(c, 10.8, 10.5, 6.7, 4.6, '#7773a2', dusk)
        c.restore()
      }
      path(c, '#ffac9e', null, 0, [-2.6, .5], [2.6, .5], [0, 3.1])
      c.restore()
      if (puff > .01) {
        place(c, -31 - puff * 8, 1 - puff * 12, .36, puff)
        oval(c, 0, 0, 8.5, 9.5, '#aadaffd9', '#daffff', 1.8)
        line(c, milk, 2.3, [-5, 0], [-5, -4, -2, -5])
        c.restore()
      }
    },

    function midnightBat({ c, t, ink }) {
      const open = ease(t, .184, .389) - ease(t, .65, .861)
      const yawn = ease(t, .287, .443) - ease(t, .528, .696)
      const sway = .121 * sin(9 * t)
      ink({ rotate: -.16 * sway, scaleY: 1 + .045 * yawn })
      // Distant stars appear below the branches as the bat wakes.
      for (const s of [-1, 1]) {
        const night = ease(t, .06, .37)
        star(c, s * 36, 13 + 3 * s, 2 + night * (4.1 + 1.3 * sin(13 * t + s)), honey)
        star(c, s * (43 + open * 6), 2 * s, 2.5 + cos(17 * t + s), milk)
      }
      line(c, '#38274f', 7.5, [-48, -18], [-27, -24, -5, -20], [19, -17, 47, -24])
      line(c, '#9b6599', 3.3, [-48, -19], [-27, -25, -5, -21], [19, -18, 47, -25])
      for (const s of [-1, 1]) {
        place(c, s * 38, -21, .14 * sin(10 * t + s), s, 1)
        path(c, '#65c2c5', '#333461', 1.8, [0, 0], [5, -11, 17, -7], [12, 3, 0, 0])
        c.restore()
      }
      place(c, 0, -20, sway)
      for (const s of [-1, 1]) {
        line(c, dusk, 4.8, [s * 5, -1], [s * 3, 12])
        dot(c, s * 5, -1.6, 2.8, '#ffb56b', dusk, 1.5)
      }
      oval(c, 0, 19, 11, 15, '#554992', dusk, 2.5)
      oval(c, 0, 22, 6.8, 11, '#a598df')
      for (const s of [-1, 1]) {
        const tip = 16 + open * (30 + 2 * cos(22 * t))
        const fold = 15 + 17 * open
        place(c, 0, 0, 0, s, 1)
        path(c, '#714eab', dusk, 2.6, [5, 25], [11, 9, 21, 2, tip, 12 - open * 10],
          [tip - 8, 14, tip - 4, 23], [fold, 18, fold - 6, 33], [18, 25, 10, 35])
        line(c, '#bd88e4', 2.2, [9, 22], [17, 9, tip - 5, 8])
        line(c, dusk, 2.2, [14, 16], [fold - 4, 19, fold - 6, 32])
        c.restore()
      }
      place(c, 0, 30 + 1.4 * yawn, -.7 * sway)
      path(c, '#5a5095', dusk, 2.8, [-13, 0], [-19, 14], [-7, 10],
        [0, 14, 7, 10], [19, 14], [13, 0], [14, -15, -14, -15, -13, 0])
      for (const s of [-1, 1]) {
        place(c, 0, 0, 0, s, 1)
        path(c, '#fb8dab', null, 0, [10, 8], [13, 4], [15, 10])
        line(c, honey, 2.6, [4, 2], [7, 2 + 4 * yawn, 10, 2])
        c.restore()
      }
      oval(c, 0, -3.3, 5, 1.4 + 4.1 * yawn, '#241e42')
      oval(c, 0, -4 - 2 * yawn, 2.8, 1.9 * yawn, '#ff7d96')
      for (const s of [-1, 1]) {
        path(c, milk, null, 0, [s * 2.1, 0], [s * 5.2, -.3], [s * 3.2, -3.8])
      }
      c.restore()
      c.restore()
    },

    function northernLights({ c, t, ink }) {
      const lift = ease(t, .04, .32) - .62 * ease(t, .77, 1)
      const sweep = ease(t, .273, .612)
      ink({ y: -.023 * lift })
      place(c, 0, 0, 0, .83 + .17 * lift, 1)
      const sky = c.createLinearGradient(0, -26, 0, 18)
      sky.addColorStop(0, '#252460')
      sky.addColorStop(.67, '#544eb2')
      sky.addColorStop(1, '#e891cd')
      path(c, sky, '#25224a', 2, [-50, 16], [-45, -39, 40, -40, 50, 16], [32, 29, -34, 29, -50, 16])
      c.save()
      c.clip()
      for (let i = 0; i < 10; i++) {
        dot(c, i * 9.1 - 41, -21 + (17 * i) % 23, 1.1 + .55 * cos(19 * t + i), milk)
      }
      const curtain = c.createLinearGradient(0, -25, 0, 7)
      curtain.addColorStop(0, '#54f7ff12')
      curtain.addColorStop(.59, '#47ffbd95')
      curtain.addColorStop(1, '#c9ff92')
      const wave = x => 3 - lift * (8 + 5 * sin(.092 * x + 6 * t) + 4 * sin(.153 * x + 9 * t))
      c.beginPath()
      c.moveTo(-47, -29)
      for (let x = -47; x < 48; x++) c.lineTo(x, wave(x))
      c.lineTo(47, -29)
      c.closePath()
      paint(c, curtain)
      for (let x = -42; x <= 43; x += 3) {
        const y = wave(x)
        line(c, '#88ffd34d', 2.2, [x, y], [x + 4, y - 7 - 5 * sin(x + 10 * t)])
      }
      for (let x = -46; x < 46; x += 2) line(c, '#8fffc7', 2.2, [x, wave(x)], [x + 2, wave(x + 2)])
      if (sweep > 0 && sweep < 1) {
        const x = -30 + sweep * 65, y = -22 + sweep * 11
        line(c, '#fff8c194', 2.6, [x - 16, y - 3], [x, y])
        star(c, x, y, 4.6 * sin(PI * sweep), milk)
      }
      path(c, '#392d78', null, 0, [-51, 14], [-34, -1], [-27, 7], [-14, -6], [2, 10],
        [11, 2], [18, 7], [30, -4], [51, 11], [49, 27], [-51, 28])
      for (const [x, y] of [[-14, -6], [30, -4]]) {
        path(c, '#b0dbff', null, 0, [x - 8, y + 8], [x, y], [x + 9, y + 9],
          [x + 1, y + 5], [x - 1, y + 8], [x - 3, y + 6])
      }
      path(c, '#26305e', null, 0, [-50, 13], [-24, 9, 3, 14], [38, 7, 53, 18], [50, 29], [-52, 29])
      c.restore()
      for (const [x, y, h] of [[-40, 17, 22], [-31, 20, 16], [37, 18, 17]]) {
        path(c, '#17254d', '#6666a2', 1.4, [x, y - h], [x + 5, y - h * .41],
          [x + 3, y - h * .41], [x + 7, y], [x - 7, y], [x - 3, y - h * .41], [x - 5, y - h * .41])
      }
      oval(c, 3, 20, 20, 3, '#645392')
      path(c, '#ff8651', dusk, 2.3, [-13, 19], [-2, 4], [11, 4], [23, 19])
      path(c, '#ffc668', '#893f5d', 1.7, [-13, 19], [-2, 4], [9, 19])
      path(c, '#fffbad', null, 0, [-7, 19], [-2, 10], [3, 19])
      line(c, '#ffcc8d', 1.8, [4, 7], [12, 17])
      c.restore()
    }
  ],

  fall: [
    function windfall({ c, t, ink }) {
      const drop = min(1, max(0, (t - .261) / .292))
      const hop = min(1, max(0, (t - .553) / .212))
      const skip = min(1, max(0, (t - .765) / .135))
      const hit = pulse(t, .565, .024) + .59 * pulse(t, .777, .025) + .21 * pulse(t, .91, .024)
      const shake = sin(38 * t) * (1 - ease(t, .26, .32))
      const x = -14 + 2 * shake + 9 * drop + 18 * hop + 10 * skip
      const y = -5 + 15 * drop * drop - 55 * hop * (1 - hop) - 18 * skip * (1 - skip)
      const spring = 5 * pulse(t, .335, .053) - 2 * pulse(t, .415, .051)
      ink({ y: .057 * hit, scaleY: 1 - .065 * hit, rotate: .019 * shake })
      line(c, '#532d48', 6.6, [-46, -14], [-32, -23, -15, -21 - spring], [2, -21 - spring, 10, -25])
      line(c, '#ba7450', 3, [-46, -15], [-32, -24, -15, -22 - spring], [2, -22 - spring, 10, -26])
      for (const [a, b, direction] of [[-32, -19, -1], [-4, -22 - spring, 1]]) {
        place(c, a, b, .24 + direction * .09 * sin(14 * t), direction, 1)
        path(c, '#7dd684', '#246455', 2, [0, 0], [13, -9, 24, 4], [13, 13, 0, 0])
        line(c, '#d6f993', 2, [4, 1], [12, 3])
        c.restore()
      }
      oval(c, x, 24, 12 + 6 * drop, 2.9, '#84445498')
      if (drop > .06 && drop < .99) {
        for (const s of [-1, 1]) {
          line(c, '#fcd37c', 2.7, [x + 18 * s, y - 3], [x + 18 * s - 4, y - 14 * drop])
        }
      }
      place(c, x, y + 3.5 * hit, .12 * shake + .3 * drop + .65 * hop + .24 * skip,
        1 + .18 * hit, 1 - .27 * hit)
      line(c, '#6d3a3c', 3.6, [0, -7], [3, -14, -1, -17])
      path(c, '#6abd62', '#295a45', 1.8, [1, -12], [6, -21, 15, -16], [10, -9, 1, -12])
      path(c, '#e23353', '#802641', 2.4, [0, -9], [-13, -19, -22, 1, -9, 12],
        [-5, 15, -2, 12, 0, 12], [4, 13, 7, 15, 11, 10], [22, -3, 11, -17, 0, -9])
      path(c, '#ff6254', null, 0, [0, -8], [-15, -16, -19, 4, -6, 9], [12, 11, 17, -16, 0, -8])
      line(c, '#ffe7bd', 3.5, [-10, 0], [-11, -4, -7, -6])
      dot(c, -8, 4, 1.6, '#ffba9c')
      c.restore()
      for (const s of [-1, 1]) {
        const p = ease(t, .535, .771)
        if (p > 0 && p < 1) {
          dot(c, -5 + s * (12 + p * 23), 21 - 13 * sin(PI * p), 3.5 * sin(PI * p), '#ffd775')
          dot(c, -5 + s * (19 + p * 12), 24 - 8 * sin(PI * p), 2 * sin(PI * p), milk)
        }
      }
    },

    function bananaSlip({ c, t, ink }) {
      const walk = ease(t, .03, .324), slip = ease(t, .292, .601)
      const kick = sin(PI * slip), bonk = pulse(t, .605, .041)
      const x = -29 + 16 * walk + 24 * slip
      const flap = sin(35 * t) * (1 - slip)
      const rock = .18 * sin((t - .615) * 28) * ease(t, .614, .663) * (1 - ease(t, .695, .92))
      ink({ rotate: -.046 * kick, y: .058 * bonk, scaleY: 1 - .081 * bonk })
      oval(c, x, 24, 20 + 4 * slip, 3, '#473969aa')
      place(c, -7 + 43 * ease(t, .289, .737), 18 - 19 * kick, .22 + 6.02 * slip, .78)
      path(c, '#ffcc36', '#984a39', 2.6, [-3, -5], [-8, -2, -13, -5, -18, -3],
        [-17, 2, -7, 7, 0, 2], [6, 8, 13, 6, 18, 4], [13, -2, 5, 1, 2, -6],
        [2, -14], [-3, -14])
      line(c, '#fff5a7', 2.3, [-10, 0], [-4, 1, -1, -2])
      box(c, -4, -16, 7, 4, 1, '#7e5343')
      c.restore()
      place(c, x, 3 + 4 * slip - 12 * kick + 2.7 * bonk - 1.7 * abs(flap),
        -.11 + .2 * walk - 1.57 * slip + rock, 1 - .18 * bonk, 1 + .11 * bonk)
      for (const s of [-1, 1]) {
        oval(c, s * (6 + 4 * kick), 15 + s * 2 * flap, 7.2, 3.8, '#ffab3e', '#683448', 1.9, -.13 + .46 * s * kick)
        oval(c, s * 14, 2, 4.6, 10, '#245582', dusk, 2, -s * (.49 + 1.25 * kick + .16 * flap))
      }
      path(c, '#34618d', dusk, 2.4, [-14, 2], [-16, -24, 16, -24, 15, 0],
        [20, 21, -18, 23, -14, 2])
      path(c, '#e6f9ff', null, 0, [-9, -2], [-12, -9, -2, -13, 2, -7],
        [8, -13, 13, -10, 12, -1], [19, 17, -13, 20, -9, -2])
      for (const s of [-1, 1]) {
        const a = 2 + s * 5.6
        if (slip < .91) dot(c, a, -4.3, 2.3, dusk)
        else line(c, dusk, 2.1, [a + 2 * s, -6], [a - s, -4], [a + 2 * s, -2])
      }
      oval(c, 3, .6, 4.1, 2.5 + 1.5 * kick, '#ffac40', '#ad5343', 1.5)
      c.restore()
      for (let i = 0; i < 3; i++) {
        const a = 12 * t + i * tau / 3
        const p = ease(t, .568, .676) - ease(t, .854, .981)
        if (p > 0) star(c, -6 + 15 * cos(a), -13 + 4 * sin(a), 5.1 * p, honey, '#a55c45')
      }
    }
  ],

  bread: [
    function pullApart({ c, t, ink }) {
      const pull = ease(t, .199, .503)
      const breakaway = pulse(t, .56, .064)
      const stretch = ease(t, .03, .316) - ease(t, .359, .55)
      const rest = ease(t, .603, .824)
      ink({ scaleX: 1 + .048 * stretch, y: -.04 * breakaway })
      const edge = '#853c33'
      oval(c, 0, 21, 41 + pull * 7, 4.4, '#7e3e4277')
      for (const s of [-1, 1]) {
        const gap = -1 + 12 * pull + 4.5 * breakaway - 2 * rest
        place(c, s * gap, 2 + 3 * rest - 2 * breakaway, s * (.07 - .24 * pull + .15 * rest),
          s * (1 + .095 * stretch), 1 - .06 * stretch)
        path(c, '#cd662c', edge, 2.6, [0, -13], [8, -23, 31, -19, 35, -3],
          [39, 15, 30, 16, 10, 16], [0, 16], [-5, 7, 0, -13])
        path(c, '#f59f38', null, 0, [0, -12], [11, -22, 30, -16, 34, -2],
          [36, 9, 19, 11, 4, 9])
        path(c, '#ffcb67', null, 0, [3, -13], [11, -19, 28, -16, 31, -3],
          [23, 2, 11, 1, 3, -4])
        for (const [x, y] of [[11, -16], [22, -13]]) {
          path(c, '#b85d32', null, 0, [x, y], [x + 5, y + 2, x + 6, y + 12], [x - 3, y + 8, x, y])
          line(c, '#ffefa8', 2.7, [x - 2, y + 2], [x - 2, y + 7, x + 4, y + 12])
        }
        if (pull > .02) {
          place(c, 1, 1, .02, pull, 1)
          path(c, '#ffdf91', edge, 2.2, [-4, -13], [7, -21, 12, 2, 7, 11],
            [3, 18, -7, 15, -7, 4], [-9, -4, -4, -13])
          oval(c, .4, .4, 6.3, 12, '#fff4bf')
          for (const [px, py, r] of [[-1, -5, 2], [3, 0, 1.3], [0, 6, 2.3]]) dot(c, px, py, r, '#eab776')
          c.restore()
        }
        c.restore()
        for (let i = 0; i < 2; i++) {
          const p = ease(t, .37 + .14 * i, .8 + .13 * i)
          if (p > 0 && p < 1) {
            const x = s * (7 + i * 11 + 5 * p), y = -6 - 13 * p
            c.save()
            c.globalAlpha *= sin(PI * p)
            line(c, milk, 2.9, [x, y], [x + 8 * s, y - 5, x - 7 * s, y - 7, x, y - 12])
            c.restore()
          }
        }
      }
      for (let i = 0; i < 8; i++) {
        const p = ease(t, .36 + .018 * i, .69 + .027 * i)
        if (p > 0 && p < 1) {
          const x = (i % 2 ? 1 : -1) * (4 + i) * p
          oval(c, x, 2 + p * 22 - (7 + i) * sin(p * PI), 2.7 * sin(PI * p), 2.2 * sin(PI * p),
            i % 2 ? '#ffae40' : milk, null, 0, i + p * 5)
        }
      }
    }
  ],

  mirror: [
    // The kitten turns its head and winks. Its matching ear twitches in the glass.
    function vanity({ c, t, ink }) {
      const approach = ease(t, .055, .36) - .62 * ease(t, .767, .965)
      const tilt = -.24 + .48 * ease(t, .218, .46) - .49 * ease(t, .63, .849)
      const wink = pulse(t, .553, .05)
      const ear = 3 * pulse(t, .634, .041)
      const rose = '#994059'
      ink({ rotate: -.092 * tilt, y: -.02 * approach })
      oval(c, 3, 24, 45, 3.3, '#573c7f70')
      box(c, 9, 9, 10, 14, 3, '#eb7a99', rose, 2.4)
      box(c, -4, 19, 36, 7.5, 4, '#ffadc5', rose, 2.4)
      line(c, '#fff2d9', 2, [1, 22], [13, 22])
      place(c, 14, -4, .03 * sin(12 * t), 1 + .027 * sin(9 * t), 1)
      oval(c, 0, 0, 26, 22.3, '#fa8da8', rose, 2.6)
      oval(c, 0, 0, 21.6, 18.5, '#78c5d6', '#753b62', 2)
      c.save()
      c.clip()
      oval(c, -1, 6, 23, 19, '#bdf2f2')
      place(c, 4.7 - 5 * approach, 18 - 12 * approach, -tilt, .89)
      path(c, '#ed975f', '#913f46', 2.6, [-14, -1], [-15, -14], [-6, -9],
        [0, -11, 6, -9], [15 + ear, -14 + ear], [14, -1], [20, 17, -20, 17, -14, -1])
      oval(c, 0, 6, 9.2, 5, milk)
      for (const s of [-1, 1]) {
        const eye = s * 6.9
        if (s < 0 && wink > .52) line(c, dusk, 2.3, [eye - 2, 0], [eye, -2], [eye + 2, 0])
        else oval(c, eye, -.7, 2.3, 2.9, dusk)
        line(c, '#8f4441', 1.6, [0, 4], [s * 2, 8, s * 4.2, 5.1])
      }
      oval(c, 0, 3, 2.5, 1.7, '#b74c55')
      c.restore()
      const beam = -31 + 63 * ease(t, .346, .751)
      line(c, '#ffffff83', 4.8, [beam - 13, 19], [beam + 9, -19])
      line(c, '#ffffffb3', 1.9, [beam - 19, 19], [beam + 3, -19])
      c.restore()
      line(c, milk, 2.6, [-21, -9], [-18, -16, -11, -18])
      star(c, 23, -10, 4.4 + 2.8 * wink, milk, '#bf5b78')
      c.restore()
      place(c, -26 + 5 * approach, 14 - 2 * approach)
      const tail = [[-6, 8], [-24, 14, -27, -3, -23 + 3 * sin(11 * t), -4]]
      line(c, '#8b3c42', 9, ...tail)
      line(c, '#f39e5e', 5.1, ...tail)
      oval(c, 0, 5, 11.8, 8.6, '#f49f59', '#913e45', 2.4)
      line(c, '#d3325e', 4.3, [-9, .7], [0, 5, 9, .7])
      place(c, 0, -8, tilt)
      path(c, '#ffb663', '#913f46', 2.6, [-14, -1], [-15 - ear, -14 + ear], [-6, -9],
        [0, -11, 6, -9], [15, -14], [14, -1], [20, 16, -20, 16, -14, -1])
      for (let i = -1; i <= 1; i++) {
        const x = 6 * i
        path(c, '#d47045', null, 0, [x - 2.1, -8], [x + 2.1, -8], [x, i ? -1 : 2])
      }
      c.restore()
      c.restore()
    }
  ],

  fountain: [
    function fishSpout({ c, t, ink }) {
      const pressure = ease(t, .028, .305) - ease(t, .752, .954)
      const pump = .5 + .5 * sin(18 * t)
      const kick = pulse(t, .21, .09) + .76 * pulse(t, .65, .079)
      ink({ y: -.026 * pressure, rotate: .013 * kick })
      const bronze = '#245572'
      oval(c, 0, 22, 48.5, 5.4, '#4375b6')
      oval(c, 0, 20.5, 46, 4.2, '#63ddeb')
      // Plinth, patinated tail and upturned koi head.
      box(c, -44, 10, 31, 12, 3.5, '#5493a5', bronze, 2.4)
      box(c, -47, 8, 37, 6.5, 3, '#94e5ce', bronze, 2.3)
      place(c, -26, -2, -.055 * kick)
      path(c, '#55bdad', bronze, 2.4, [-9, 0], [-24, 6, -26, -9],
        [-19, -8, -17, -7, -16, -7], [-16, -17, -7, -16], [-9, -8, -3, -6])
      line(c, '#b5f6db', 2.2, [-20, -5], [-14, -1])
      path(c, '#49b19f', bronze, 2.6, [-15, -5], [-14, 12, 4, 16, 12, 7],
        [25, -9, 13, -23, 0, -14], [-6, -10, -4, -1, -15, -5])
      path(c, '#aff1c4', null, 0, [-12, 0], [1, 5, 4, -9, 15, -7],
        [18, 9, -4, 14, -12, 0])
      path(c, '#228886', bronze, 1.7, [2, -4], [-10, -6, -6, 6], [-1, 4, 2, -4])
      dot(c, 7, -10.2, 4.1, honey, bronze, 1.9)
      dot(c, 8, -10.6, 1.9, dusk)
      oval(c, 16, -6, 4.2, 5.7, '#8ce4bf', bronze, 2.1, -.46)
      c.restore()
      const xEnd = -6 + 31 * pressure
      const apex = -9 - pressure * (14 + 3 * pump)
      const jet = u => [-8 + (xEnd + 8) * u, -9 + 17 * u * u + 4 * (apex + 9) * u * (1 - u)]
      if (pressure > .01) {
        const control = [(xEnd - 8) * .5, -9 + 2 * (apex + 9)]
        line(c, '#207ab3', 6.4 * pressure, jet(0), [...control, ...jet(1)])
        line(c, '#66e4ff', 4.3 * pressure, jet(0), [...control, ...jet(1)])
        for (let i = 0; i < 4; i++) {
          const p = (t * 3.64 + i * .25) % 1
          line(c, '#edffff', 2.6 * pressure, jet(p), jet(min(p + .083, 1)))
        }
      }
      path(c, '#6594bd', bronze, 2.1, [17, 11], [20, 18, 12, 21], [35, 21], [27, 16, 29, 11])
      path(c, '#82c0d3', bronze, 2.6, [1, 7], [4, 20, 40, 21, 45, 7])
      for (const s of [-1, 1]) {
        line(c, '#c2f5e9', 2.4, [23 + 12 * s, 10], [23 + 8 * s, 14])
      }
      oval(c, 23, 7, 22, 4.5, '#9ee4e4', bronze, 2.1)
      oval(c, 23, 6.6, 19, 2.7, '#28afdf')
      for (let i = 0; i < 8; i++) {
        const p = (t * 3.16 + i * .227) % 1, s = i % 2 ? 1 : -1
        const u = 1.9 * sin(p * PI) * pressure
        oval(c, xEnd + s * (7 + i * 1.5) * p, 6 - (6 + i) * sin(p * PI) * pressure,
          u, 1.5 * u, i % 3 ? '#7aebff' : milk, null, 0, s * (.71 - p * 1.42))
      }
      line(c, milk, 2, [17, 7], [24, 8.6, 30, 7])
    }
  ]
}
