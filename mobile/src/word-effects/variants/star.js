const {sin, cos, PI, abs, max, min} = Math
const tau = 2 * PI
const midnight = '#332749', cream = '#fff7d8', honey = '#ffbd43'
function ease(t, a, b) {
  const x = max(0, min(1, (t-a)/(b-a)))
  return x*x*(3-2*x)
}
const bump = (t, a, b, d) => ease(t,a,b) - ease(t,b,d)

function layer(c,x,y,r,sx,sy) {
  c.save()
  c.translate(x,y)
  c.rotate(r)
  c.scale(sx,sy)
}
function paint(c,fill,edge,w) {
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (edge) {
    c.strokeStyle = edge
    c.lineWidth = w
    c.stroke()
  }
}
function path(c,fill,edge,w,start,...parts) {
  c.beginPath()
  c.moveTo(...start)
  for (const p of parts) {
    if (p.length === 2) c.lineTo(...p)
    else if (p.length === 4) c.quadraticCurveTo(...p)
    else c.bezierCurveTo(...p)
  }
  if (fill) c.closePath()
  paint(c,fill,edge,w)
}
function stroke(c,col,w,...pts) { path(c,null,col,w,...pts) }
function oval(c,x,y,rx,ry,fill,edge=null,w=2,r=0) {
  c.beginPath()
  c.ellipse(x,y,rx,ry,r,0,tau)
  paint(c,fill,edge,w)
}
function rect(c,x,y,w,h,r,fill,edge=null,l=2) {
  path(c,fill,edge,l,[x+r,y],[x+w-r,y],[x+w,y,x+w,y+r],
    [x+w,y+h-r],[x+w,y+h,x+w-r,y+h],[x+r,y+h],[x,y+h,x,y+h-r],
    [x,y+r],[x,y,x+r,y])
}
function glint(c,x,y,r,color=cream) {
  if (r < .1) return
  path(c,color,null,0,[x,y-r],[x+.12*r,y-.16*r,x+.8*r,y],
    [x+.12*r,y+.16*r,x,y+r],[x-.12*r,y+.16*r,x-.8*r,y],
    [x-.12*r,y-.16*r,x,y-r])
}

// A rounded, five-point cutout. Vary the depth of the valleys between tips.
function star(c,x,y,size,angle,fill,edge,line,depth=.52) {
  const p = []
  for (let i=0;i<10;i++) {
    const a = angle+i*PI/5, d = size * (i%2 ? depth : 1.08)
    p.push([x+sin(a)*d,y-cos(a)*d])
  }
  const toward = (i,j,k) => [p[i][0]*(1-k)+p[j][0]*k,p[i][1]*(1-k)+p[j][1]*k]
  c.beginPath()
  for (let i=0;i<10;i++) {
    const b = i%2 ? .16 : .24
    const a = toward(i,(i+9)%10,b)
    if (!i) c.moveTo(...a)
    else c.lineTo(...a)
    c.quadraticCurveTo(...p[i],...toward(i,(i+1)%10,b))
  }
  c.closePath()
  paint(c,fill,edge,line)
}

export default {
  star: [
    // The little skater crouches, ollies, then rolls away on striped wheels.
    ({c,t,ink}) => {
      const leap = bump(t,.25,.46,.66)
      const flex = bump(t,.11,.24,.34)+bump(t,.59,.67,.78)
      const travel = ease(t,0,1), spin = 26*travel
      const x = -24+51*travel
      const tilt = -.22*bump(t,.23,.35,.51)+.15*bump(t,.48,.6,.68)
      ink({y:.035*flex-.045*leap,rotate:tilt*.08})
      oval(c,x,26,24-8*leap,2,'#32254a55')
      for (let i=0;i<3;i++) {
        const d = (t*3+i*.33)%1
        const a = x-22-12*d
        stroke(c,i===1?'#ffbe67':'#acf5ff',1.9,[a-5-5*sin(PI*d),i*7-5],[a,i*7-5])
      }
      layer(c,x,15.2-4.8*leap,tilt,1,1)
      for (const k of [-1,1]) {
        layer(c,13*k,6,spin,1,1)
        oval(c,0,0,5.1,5.1,'#49cacb',midnight,2.2)
        stroke(c,'#d6ffff',2.2,[-2.8,0],[2.8,0])
        c.restore()
      }
      path(c,'#dc527c',midnight,2.3,[-24,-5],[-19,-1,0,-3,22,-5],
        [26,-7,25,-2,20,1],[14,5,-17,4,-23,0],[-28,-5,-24,-5])
      stroke(c,'#ffbca9',2,[-17,-1],[3,0,17,-2])
      const flap = 3.4*sin(17*t)
      path(c,'#fe5368','#7e2948',1.8,[-6,-13],[-18,-10,-21,-22+flap,-33,-19+flap],
        [-30,-14+flap],[-34,-10+flap],[-22,-15+flap,-22,-4,-7,-7])
      layer(c,0,-2.8,.1*sin(12*t),1+.12*flex,1-.18*flex)
      star(c,0,-14,21,.1,'#ff9d23',midnight,2.7,.54)
      star(c,-.7,-15.4,19.6,.1,'#ffe351',null,0,.54)
      stroke(c,'#fff9b9',2.6,[-14,-19],[-8,-20])
      oval(c,-4,-15,1.9,2.6,midnight)
      if (t>.4 && t<.57) stroke(c,midnight,2.1,[5,-15],[7,-18,9,-15])
      else oval(c,7,-15,1.9,2.6,midnight)
      oval(c,-8,-11,2.7,1.7,'#ff8663')
      oval(c,11,-11,2.7,1.7,'#ff8663')
      stroke(c,midnight,1.9,[-1,-11],[1.5,-7.5,4,-11])
      c.restore()
      c.restore()
    },
    // A cork pops off the bottle and a bright star slips out of the neck.
    ({c,t}) => {
      const release = ease(t,.2,.56)
      const shake = sin(72*t)*bump(t,0,.16,.29)
      const recoil = bump(t,.18,.25,.45)
      const pop = ease(t,.18,.54)
      layer(c,-15+1.8*shake,5+2*recoil,.29+.06*shake-.15*recoil,1,1-.12*recoil)
      path(c,'#75e6ef','#302e57',2.6,[-10,-18],[10,-18],[10,-11],
        [21,-6,24,7,16,15],[10,22,-10,22,-16,15],[-24,7,-21,-6,-10,-11])
      path(c,'#5656bb',null,0,[-16,1],[-7,-6,3,6,16,-1],[21,21,-22,22,-16,1])
      for (const s of [-1,1]) star(c,8*s,7+s*1.4+sin(t*15+s),7,.32*s+t*1.7,
        s<0 ? '#ff929d' : '#ffdf66',null,0)
      stroke(c,'#e0ffff',3,[-14,-1],[-12,-5,-8,-6])
      stroke(c,'#a5fff5',2,[10,13],[14,10,14,7])
      rect(c,-13,-20,26,6,2.7,'#a5fffa','#30365e',2.2)
      c.restore()
      // A smaller rebound keeps the cork from hanging motionless after its first arc.
      const rebound=bump(t,.54,.63,.76)+.26*bump(t,.76,.80,.86)
      layer(c,-8+49*pop+3*ease(t,.54,.85),-16-12*sin(PI*pop)+34*pop-9*rebound,
        .3+5.4*pop+.57*ease(t,.54,.84),1,1-.14*bump(t,.5,.54,.59))
      path(c,'#d48150','#6b3649',2,[-10,-5],[10,-5],[8,5],[-8,5])
      stroke(c,'#ffc886',2.5,[-7,-3],[7,-3])
      oval(c,3,1,1.2,1.2,'#8e4c47')
      c.restore()
      const z = ease(t,.23,.49)
      if (z>0) {
        const x = -10+29*release+9*ease(t,.61,1)
        const y = -12-5*sin(PI*release)+7*release+2*sin(t*13)
        star(c,x,y,(16+1.6*sin(t*17))*z,-1.48+1.8*release+t*.22,'#ffd344','#8e3b59',2.2)
        star(c,x-1,y-2,10*z,-1.48+1.8*release+t*.22,'#fff6a3',null,0)
        for (let i=0;i<4;i++) {
          const q = (t*1.8+.21*i)%1
          glint(c,x-14+24*q+i*3,y+10+14*q-i,4.9*sin(PI*q),i%2?'#93faff':'#ffda65')
        }
      }
    },
    // A heart set in a star-shaped wand. Satin streamers lag behind the turn.
    ({c,t}) => {
      const flick = ease(t,.16,.44)-.27*ease(t,.46,.66)+.18*ease(t,.72,.92)
      const handle = -38+12*flick
      const x = -6+17*flick, y = -4+7*flick+1.2*sin(19*t)
      stroke(c,midnight,10,[handle,20],[x,y])
      stroke(c,'#a474f9',6,[handle,20],[x,y])
      stroke(c,'#edd3ff',1.8,[handle,18],[x,y-2])
      oval(c,handle,20,5.3,5.3,honey,midnight,2.1)
      for (const s of [-1,1]) {
        const p = t*15+s
        const tail = 8*sin(p)
        const r = y+(s===1?5:11)
        path(c,s===1?'#49e6d8':'#ff719d',s===1?'#176887':'#a0356d',1.7,
          [x-5,y], [x-19,y-17+4*s,-30,-10+tail,-51,r-7+tail*.4],
          [-43,r-6+tail*.4],[-47,r+tail*.4],
          [-25,-5+tail,x-21,y-9+4*s,x-5,y+6])
      }
      const theta = -.6+1.1*flick+.12*sin(12*t)
      layer(c,x+6,y,theta,1,1)
      star(c,0,0,24,0,'#ffab42','#633355',2.8,.53)
      star(c,-.7,-1.8,21,0,'#ffeb83',null,0,.54)
      path(c,'#fe5092','#aa316a',1.9,[0,8],
        [-16,-3,-6,-13,0,-6],[6,-13,16,-3,0,8])
      oval(c,-4,-4,1.6,1.4,'#fff9ef')
      stroke(c,cream,2.5,[0,-18],[-2,-13])
      c.restore()
      for (let i=0;i<4;i++) {
        const q=(t*1.72+.25*i)%1
        glint(c,x+24+16*q,y+(i-1.5)*9+5*sin(q*PI),sin(q*PI)*(i%2?5:7),
          i%2?'#f8b8ff':'#fff5a0')
      }
    },
    // A nursery mobile unfurls one felt star at a time.
    ({c,t}) => {
      const swing = .093*sin(t*10-1.7)
      layer(c,0,-16,swing,1,1)
      stroke(c,'#d5c3ff',2.5,[0,-11],[0,-5])
      stroke(c,midnight,6,[-38,5],[0,-13,38,5])
      stroke(c,'#b6a4fa',3.2,[-38,5],[0,-13,38,5])
      oval(c,0,-4,4.9,4.9,'#ff9caa',midnight)
      for (const i of [-1,1,0]) {
        const delay = (i+1)*.064, phase = t-delay
        const drop = ease(phase,.02,.25)+.12*bump(phase,.19,.27,.39)
        const len = (i===0?27.5:15)*drop
        const rock = sin(phase*14-1.7)*(.43-.21*t)
        const col = i===0 ? '#ffdc5d' : i===1 ? '#ff9cb6' : '#7df2ed'
        const shade = i===0 ? '#eb7e28' : i===1 ? '#cb448e' : '#378bbc'
        layer(c,33*i,i===0?-4:3,rock-swing,1,1)
        stroke(c,'#fff2b2',2,[0,0],[0,len])
        oval(c,0,0,3.1,3.1,'#ffce76',midnight,1.8)
        if (!i) oval(c,0,len*.39,3.8,3.8,'#76dedf',midnight,1.7)
        const r = (i===0?17.5:12)*(.35+.65*drop)
        star(c,0,len,r,.11*i,shade,midnight,2.3,.56)
        star(c,0,len-1,r*.89,.11*i,col,null,0,.56)
        glint(c,-r*.24,len-r*.22,r*.27,'#ffffea')
        if (!i) {
          for (const k of [-1,1]) oval(c,k*4,len+.3,1.5,2.1,midnight)
          stroke(c,midnight,1.6,[-1.5,len+3],[0,len+5,1.5,len+3])
        }
        c.restore()
      }
      c.restore()
    }
  ],
  bird: [
    // A hatching chick kicks the shell open and blinks under its lopsided hat.
    ({c,t,ink}) => {
      const f = ease(t,.16,.37)
      const wriggle = sin(65*t)*bump(t,0,.13,.25)
      const hop = bump(t,.16,.3,.45)+.5*bump(t,.54,.64,.76)
      const flap = f * (.5+.5*sin(27*t))
      const head = 2-7*f-2*hop
      ink({rotate:wriggle*.02,y:-.045*hop})
      oval(c,0,26,24,2.6,'#35254955')
      layer(c,0,0,.12*wriggle+.04*sin(10*t),1,1)
      oval(c,0,6,21,15,'#8bbacf',midnight,2.4)
      for (const s of [-1,1]) {
        layer(c,s*13,7,-s*(.34+.85*flap),s*f,f)
        path(c,'#ffbf35','#97432e',2.1,[0,-4],[16,-8,22,3,16,4],
          [20,11,13,10,10,9],[7,15,-1,9,0,-4])
        stroke(c,'#fff396',2.4,[6,-2],[10,-2,13,0])
        c.restore()
      }
      oval(c,0,head+5,17.8,17.4,'#ffcb38','#6c3d49',2.3)
      oval(c,0,head+1,16.4,13.6,'#ffe659')
      const blink = bump(t,.5,.535,.58)
      for (const s of [-1,1]) {
        oval(c,7.1*s,head,2.3,2.85-2.2*blink,midnight)
        oval(c,11*s,head+4.6,3,2,'#ff9469')
      }
      path(c,'#ff9339','#ad4929',1.5,[-4,head+3.4],[0,head,4,head+3.4],[0,head+7+2*flap])
      path(c,'#d5f4ff',midnight,2.4,[-21,3],[-14,9],[-7,3],[0,10],
        [8,3],[14,8],[21,3],[20,32,-20,34,-21,3])
      path(c,'#fffdef',null,0,[-19,6],[-14,11],[-7,5],[0,12],[8,5],[14,10],[17,8],
        [11,27,-17,27,-19,6])
      oval(c,-9,15,3.1,2.3,'#9adce6')
      oval(c,3,19,2,1.8,'#90c3e6')
      oval(c,10,13,2.1,2.4,'#9adce6')
      const cap = 1-.50*f
      layer(c,-5*f,3-17*f-1.8*hop,-.23*f-.25*hop,cap,cap)
      path(c,'#efffff',midnight,2.4/cap,[-21,0],[-21,-33,21,-33,21,0],
        [14,5],[8,0],[0,7],[-7,0],[-14,6])
      oval(c,-8,-13,3.3,3.7,'#a2d3f5')
      oval(c,6,-7,2.8,2.2,'#addfea')
      c.restore()
      c.restore()
      for (const s of [-1,1]) {
        const p = ease(t,s<0?.19:.23,.61)
        if (!p || p===1) continue
        layer(c,s*(19+23*p),3-19*sin(PI*p)+13*p,s*p*7,1,1)
        c.globalAlpha *= 1-ease(p,.65,1)
        path(c,'#d5f9ff',midnight,1.7,[-4,-4],[5,-1],[2,4],[-3,2])
        c.restore()
      }
    },
    // A hummingbird brakes at the bloom, sips twice, and backs out.
    ({c,t}) => {
      const approach = ease(t,.04,.34)-ease(t,.74,.98)
      const sip = bump(t,.35,.44,.54)+bump(t,.54,.63,.72)
      const phase = 17*PI*t
      const lift = sin(phase)
      const dx = 4*sip
      const x = -21+12*approach+dx, y = -.5+1.5*cos(phase)+1.9*sip
      stroke(c,'#197476',4.5,[49,24],[46,5,29,3])
      path(c,'#7bdf76','#1f7276',2,[47,20],[30,23,30,11],[43,10,47,20])
      layer(c,32+1.4*sip,1.5+sin(t*7),.24+.12*sip,1,1)
      for (let i=0;i<5;i++) {
        const a=i*tau/5-.8
        oval(c,9*cos(a),9*sin(a),10,6.3,i%2?'#fc5482':'#ff8b9f','#a72e5c',1.9,a)
      }
      oval(c,0,0,7,7,'#ffbf40','#b14446',1.7)
      oval(c,-2,-1,2.6,2.6,cream)
      c.restore()
      layer(c,x,y,-.1+.1*sip,1,1)
      path(c,'#3278ad','#233764',2,[-10,4],[-29,14+2*lift],[-19,14],[-24,21],[-3,10])
      layer(c,-2,-1,.58+.54*lift,1,1)
      path(c,'#318eb6','#233764',2,[0,5],[-12,2,-15,-10,-12,-20],[0,-13,4,-9,0,5])
      c.restore()
      path(c,'#40e4c5','#233764',2.4,[-19,11],[-10,-3,-4,-1,2,-7],
        [9,-18,25,-9,20,1],[16,10,5,18,-19,11])
      path(c,'#ff7c80',null,0,[5,1],[10,4,16,0,19,-1],[19,8,7,13,-4,11],[4,8,5,1])
      path(c,'#fff2c2',null,0,[-10,11],[-1,8,6,9,10,6],[5,12,-4,13,-10,11])
      stroke(c,'#d6fff4',2.6,[6,-7],[9,-10,14,-8])
      oval(c,14,-3,2.65,2.65,midnight)
      oval(c,14.8,-3.8,.91,.91,cream)
      path(c,midnight,midnight,1.2,[19,-3],[38,1],[19,1])
      layer(c,-2,3,.34+.58*lift,1,1)
      path(c,'#457ce2','#233764',2.3,[1,5],[-12,7,-24,-6,-26,-16],
        [-10,-13,4,-12,1,5])
      path(c,'#6fe6ff',null,0,[-22,-13],[-7,-9,-3,-10,0,0],[-8,-2,-17,-6,-22,-13])
      stroke(c,'#92cafa',1.7,[-15,-4],[-11,0,-6,1])
      c.restore()
      c.restore()
    }
  ],
  lantern: [
    // A glass hurricane lantern. The flame bends as a moth loops past it.
    ({c,t}) => {
      const fire = ease(t,.08,.33)*(.93+.07*sin(t*34))
      const gust = bump(t,.48,.56,.7)
      const wobble = sin(t*11-.9)*(.18-.1*t)
      const swing = -5-10*wobble
      layer(c,swing,-1,wobble,1,1)
      stroke(c,'#8bcddb',3.4,[-15,-5],[-26,-31,26,-31,15,-5])
      oval(c,0,4,26,25,'#ff984925')
      oval(c,0,4,21,20,'#ffd44536')
      path(c,'#7c3f3d',midnight,2.4,[-13,-9],[-8,-13],[-8,-19],[8,-19],
        [8,-13],[13,-9],[13,18],[-13,18])
      const light = c.createRadialGradient(0,8,1,0,5,20)
      light.addColorStop(0,'#fffcc8')
      light.addColorStop(.5,fire>.65?'#ffc13b':'#f3823e')
      light.addColorStop(1,'#df4f3f')
      oval(c,0,5,14,14.6,light,midnight,2.5)
      layer(c,0,13,-.4*gust+.08*sin(t*32),.62+.38*fire,.26+.74*fire)
      path(c,'#fff780',null,0,[0,1],[-11,-1,-5,-10,1,-18],
        [-1,-11,7,-9,4,-5],[8,-7,7,1,0,1])
      oval(c,0,-3,3.2,5,cream)
      c.restore()
      for (const s of [-1,1]) {
        stroke(c,midnight,5,[13*s,-9],[24*s,1,15*s,18])
        stroke(c,'#55a7ab',2.5,[13*s,-9],[24*s,1,15*s,18])
        stroke(c,'#6a3435',1.6,[12*s,-5],[-11*s,15])
      }
      stroke(c,'#fff8c4',2.9,[-9,-2],[-12,2,-10,6])
      path(c,'#e75246',midnight,2.3,[-18,-7],[-16,-12,-9,-14],[-9,-18],
        [9,-18],[9,-14],[16,-12,18,-7])
      stroke(c,'#ffb767',2.7,[-11,-11],[-6,-13])
      rect(c,-7,-21,14,4,2,'#ffca73',midnight,1.6)
      path(c,'#ec5047',midnight,2.3,[-17,24],[-16,17,-11,15],[11,15],[16,17,17,24])
      stroke(c,'#ffae62',2.7,[-11,19],[-6,19])
      oval(c,3,19,3,3,honey,midnight,1.6)
      c.restore()
      const a = (t-.15)*tau
      const x = 33+12*cos(a), y = -7+11*sin(2*a)
      layer(c,x,y,-.28+.4*sin(2*a),1,.36+.64*abs(sin(43*t)))
      for (const s of [-1,1]) oval(c,s*4,-1,4.7,6.6,'#fff7bc','#93624b',1.6,.72*s)
      oval(c,0,1,1.8,4.3,'#714578')
      c.restore()
    }
  ],
  piano: [
    // Brass prop lifts the grand piano lid. Three rising notes follow the chord.
    ({c,t,ink}) => {
      const lid = ease(t,.02,.29)+.1*bump(t,.21,.3,.42)-ease(t,.81,.98)
      const beats = [.17,.32,.46,.58,.72]
      const strike = beats.map(b=>bump(t,b-.033,b+.012,b+.12))
      const chord = max(...strike)
      ink({y:-.037*chord,scaleX:1+.023*strike[2]})
      const outline = '#241d41'
      oval(c,-5,25,37,2.5,'#38233b55')
      for (const x of [-34,1,24]) {
        const y = x===24?16:23
        path(c,'#52426d',outline,2,[x-4,5],[x+4,5],[x+2,y],[x-2,y])
        rect(c,x-3.6,y-2,7.2,4.8,1.8,honey,outline,1.6)
      }
      stroke(c,outline,5,[-17,14],[-17,20])
      stroke(c,'#f7b340',3,[-17,20],[-22,21])
      layer(c,0,1.4*chord,0,1,1)
      path(c,'#473964',outline,2.6,[-42,-6],[-42,8],[-35,14,5,13],
        [12,0,30,12,32,0],[32,-6],[15,-10],[-36,-9])
      path(c,'#de7647',outline,2.1,[-41,-7],[-22,-11,26,-13,31,-7],
        [38,3,12,-6,2,4],[-41,4])
      for (let i=0;i<4;i++) {
        stroke(c,'#ffe499',1.5,[-23+i*7,1],[9+i*5,-6.3])
      }
      const high = -6-16.8*lid
      stroke(c,'#e9b443',3,[-25,-3],[-20,high+5])
      path(c,'#463863',outline,2.5,[32,-6],[-41,high],[-40,high-3],
        [-23,high-5,11,-10,24,-11],[31,-10,32,-6])
      stroke(c,'#a4b8ef',2.4,[-38,high-2],[-20,high*.77-4],[18,-9.8])
      path(c,'#282241',outline,2,[-44,-2],[5,-2],[8,10],[-44,10])
      for (let i=0;i<8;i++) {
        const press = max(
          i<5?strike[i]:0,
          i===4||i===7 ? strike[2] : 0,
          i===6 ? strike[3] : 0
        )
        const x = -42+5.8*i
        rect(c,x,-1+press*2,5.2,10,1,press>.35?'#69f5d6':'#fffaea')
        if ([1,2,4,5,6].includes(i)) rect(c,x-1.7,-1,3.6,6,1,'#242644')
      }
      stroke(c,honey,1.8,[8,7],[15,1,24,4,28,1])
      c.restore()
      for (let i=0;i<3;i++) {
        const k=(t-.115-.153*i)/.49
        if (k<=0||k>=1) continue
        const s=.96*sin(PI*k)**.53
        layer(c,11+12*i+10*sin(k*PI),-5-14*k+5*i,.16*cos(8*k),s,s)
        const col=['#7ef9df','#ff9ba1','#ffc753'][i]
        stroke(c,col,3.5,[3,0],[3,-12],[9,-9])
        oval(c,-1,0,5.3,3.9,col,null,0,-.38)
        c.restore()
      }
    }
  ],
  rainbow: [
    // A little stunt plane paints a rippling rainbow contrail, band by band.
    ({c,t,glyph,count}) => {
      const colors=['#ff5579','#ff9638','#ffed60','#65e48b','#4acff9','#9874ff']
      const x = -31+59*ease(t,.02,.5)+4*ease(t,.52,1)
      const tail = -48+55*ease(t,.68,1)
      const y = a => 7*sin(.069*a-8*t+1)
      const slope = .483*cos(.069*x-8*t+1)
      for (let i=0;i<count;i++) {
        const u=(i+.5)/count
        const energy = bump(t,.03+.32*u,.19+.3*u,.69+.2*u)
        glyph(i,{y:.032*energy*sin(7*u-8*t),rotate:.03*energy*cos(7*u-8*t)})
      }
      for (let i=0;i<6;i++) {
        const off=(i-2.5)*4.35
        c.beginPath()
        for (let j=0;j<=30;j++) {
          const a=tail+(x-tail)*j/30
          const b=y(a)+off*(1-.3*j/30)
          if (j) c.lineTo(a,b)
          else c.moveTo(a,b)
        }
        paint(c,null,colors[i],4.85)
      }
      for (const i of [-1,0,1]) {
        const f = sin(13*t+i)*1.5
        oval(c,tail+4+f,y(tail)+8*i,6.3+2*cos(i),7,'#bcddfa')
        oval(c,tail+2+f,y(tail)+8*i-1.5,6+cos(i),6,'#fffcf4')
      }
      layer(c,x,y(x),Math.atan(slope),1,1)
      path(c,'#ff7e60',midnight,2.2,[-4,-2],[-12,-17],[-6,-17],[7,-4])
      path(c,'#edfaff',midnight,2.2,[-17,-2],[-21,-10],[-15,-10],[-9,-5],
        [1,-6,12,-11,17,-2],[24,7,2,8,-17,3])
      path(c,'#73c9ed',null,0,[-15,1],[1,5,12,0,16,0],[13,7,0,6,-15,2])
      oval(c,7,-3,3.6,3.2,'#388dcb',midnight,1.7)
      path(c,'#ff615b',midnight,2.2,[-8,1],[5,1],[-8,15],[-14,15])
      stroke(c,'#ffe199',2.4,[-9,10],[-6,10])
      const p = sin(54*t)
      stroke(c,'#d3f5ff',3.5,[19,-1-10*p],[19,-1+10*p])
      oval(c,18.5,-1,3.2,3.5,honey,midnight,1.7)
      c.restore()
    }
  ],
  swim: [
    // An otter backpaddles, holding a scallop on its tummy.
    ({c,t,ink}) => {
      const a = t*tau*2.7
      const kick = sin(a)
      const drift = 11-22*ease(t,.04,.95)
      ink({y:.028*kick,rotate:.019*cos(a)})
      oval(c,0,16,51,8.4,'#3376bf')
      for (let i=0;i<5;i++) {
        const u = (i*.33+2.7*t)%1
        const s = i%2?-1:1
        oval(c,(30+21*u)*s,11-sin(PI*u)*(i%2?15:23),
          2.7*sin(PI*u),4*sin(PI*u),'#76edff',null,0,u*s)
      }
      layer(c,drift,3+kick*2,-.05+.046*cos(a),1,1)
      for (const s of [-1,1]) {
        layer(c,22+4*s,7,.48*s*kick-.34,1,1)
        oval(c,6,0,9,5.4,'#8f4b3b',midnight,2.5)
        stroke(c,'#ffc284',2.5,[10,-2],[12,-.7])
        c.restore()
      }
      oval(c,4,7,25,12,'#ac593c',midnight,2.5)
      oval(c,7,4,18,8.2,'#ffd591')
      layer(c,-21,-3,-.12+.1*cos(a),1,1)
      for (const s of [-1,1]) {
        oval(c,12*s,-9,5.5,5.2,'#955041',midnight,2.4)
        oval(c,12*s,-9,2.6,2.7,'#ffac7f')
      }
      oval(c,0,0,17.5,15,'#c57642',midnight,2.6)
      oval(c,-.3,4.6,14.6,9.4,'#ffe1ad')
      for (const s of [-1,1]) {
        const x=s*7
        stroke(c,midnight,2.1,[x-2,-2],[x,-5,x+2,-2])
        oval(c,x*1.4,3,2.5,1.8,'#f28576')
        stroke(c,'#74413d',1.6,[0,4],[s*2,8,s*4,5])
      }
      oval(c,0,2.2,3.7,2.5,midnight)
      c.restore()
      layer(c,8,2,.14*sin(a),1,1)
      path(c,'#ff8592','#7f354a',2,[-3,2],[-11,-6,-8,-11,-4,-9],
        [-2,-15,3,-14,4,-9],[10,-11,12,-6,3,2])
      for (const s of [-1,1]) stroke(c,'#ffd6bd',1.8,[s,0],[3.8*s,-7])
      c.restore()
      oval(c,1,5,7,4.4,'#aa603e',midnight,2,-.72)
      layer(c,16,6,-.45+kick*.65,1,1)
      oval(c,1,2,5,9,'#c97448',midnight,2.2)
      c.restore()
      c.restore()
      path(c,'#45cde4',null,0,[-52,14],[-37,9+kick*4,-21,16],[-8,20,6,14],
        [21,9,32,14+kick*3],[42,19,52,12],[49,27,2,24],[-36,27,-52,14])
      stroke(c,'#d8fffc',2.8,[-47,14],[-35,10+kick*3,-24,15])
      stroke(c,'#d8fffc',2.8,[0,16],[15,9,29,14])
      stroke(c,'#84e9ff',2.7,[-20+5*kick,26],[-6+5*kick,26])
    }
  ],
  cherry: [
    // The cherry lands on a swirl of cream, throwing out two little peaks.
    ({c,t,ink}) => {
      const drop = ease(t,.05,.32)
      const press = bump(t,.28,.35,.47)+.34*bump(t,.52,.58,.68)
      const rebound = bump(t,.36,.46,.57)
      const lean = .14*(1-drop)+.14*press-.02*rebound
      ink({y:.042*press,scaleY:1-.047*press})
      oval(c,0,24,35,3.6,'#80cddc',midnight,2)
      layer(c,0,23,0,1+press*.08,1-press*.2)
      rect(c,-24,-18,48,18,4,'#f2aa57','#74334a',2.3)
      rect(c,-23,-11,46,6,1,'#d93758')
      stroke(c,'#ffeebd',2.4,[-22,-9],[22,-9])
      path(c,'#fff7dc','#9b4452',2.1,[-26,-16],[-26,-25,-11,-19,-9,-26],
        [3,-23,12,-29,18,-21],[31,-22,27,-10,21,-11],[15,-12,15,-17,11,-15],
        [7,-14,10,-6,3,-7],[-2,-7,2,-16,-6,-15],[-13,-12,-16,-11,-18,-16],
        [-22,-12,-26,-12,-26,-16])
      stroke(c,'#ffcfb7',2.2,[-12,-18],[-9,-21,-4,-19])
      c.restore()
      const x = -13+13*drop+2*rebound
      const y = -15+8*drop+3*press-2.8*rebound
      const size = .65+.35*drop
      layer(c,x,y,lean,size+.12*press,size-.15*press)
      const sway = 3*rebound-5*press+1.3*sin(13*t)
      layer(c,0,-1,0,1,.84)
      stroke(c,'#4c4333',4.6,[1,-7],[2,-15,10+sway,-17])
      stroke(c,'#88bc52',2.1,[1,-7],[2,-15,10+sway,-17])
      path(c,'#75db68','#366a47',1.8,[6+sway,-14],[15+sway,-24,26+sway,-16],
        [19+sway,-7,10+sway,-9,6+sway,-14])
      stroke(c,'#d8ff98',1.8,[10+sway,-14],[16+sway,-16,20+sway,-15])
      c.restore()
      path(c,'#cb1046','#741c43',2.6,[0,-8],[-19,-18,-21,13,-1,14],
        [14,16,23,-16,0,-8])
      path(c,'#ff4054',null,0,[0,-7],[-16,-15,-19,10,-2,10],[10,11,18,-13,0,-7])
      oval(c,-7,-2,2.4,4.3,'#fff8e2',null,0,.55)
      oval(c,-9,4,1.5,1.5,'#ffbfa6')
      stroke(c,'#9e1436',1.9,[-3,-8],[0,-5,4,-8])
      c.restore()
      for (let i=0;i<6;i++) {
        const q = ease(t,.3+.025*(i%3),.76+.02*(i%3))
        if (!q || q===1) continue
        const s = i%2?1:-1, r = sin(PI*q)
        oval(c,s*(15+q*(18+i*3)),6+q*11-(12+i*2.7)*r,2.5*r,4.5*r,
          i%3===2?'#ff6377':cream,null,0,s*(1-q))
      }
    }
  ],
  key: [
    // A winged silver key flies in, hovers and makes a sharp upward bank.
    ({c,t}) => {
      const x = -19+18*ease(t,0,.31)+18*ease(t,.73,1)
      const lift = sin(10*PI*t)
      const bank = bump(t,.62,.77,.94)
      const y = 2+1.9*lift-4*bank
      const a = -.18+.09*cos(4*PI*t)-.16*bank
      for (let i=0;i<3;i++) {
        const p = (2.8*t+.3*i)%1
        glint(c,x-23-19*p,y+6+13*sin(PI*p)-7*i,5*sin(PI*p),i%2?'#ffd983':'#cdefff')
      }
      layer(c,x,y,a,1,1)
      for (const s of [-1,1]) {
        layer(c,-9,-3,s*(.015+.18*lift),s*(s===1?.94:1),.84+.2*lift)
        path(c,s===1?'#a0c7fa':'#ecfcff','#485386',2.2,[0,-3],[9,-11,13,-11,22,-23],
          [26,-17,23,-13,20,-11],[29,-15,25,-4,17,-4],
          [25,-5,20,4,5,3],[1,3,0,-3])
        stroke(c,'#79c7ed',2.5,[6,-2],[14,-3,19,-10])
        c.restore()
      }
      path(c,'#94bdec',midnight,2.5,[-11,-4],[32,-4],[32,12],[25,12],
        [25,6],[20,6],[20,10],[14,10],[14,4],[-11,4])
      stroke(c,'#f4fffe',3,[-2,-1],[29,-1])
      rect(c,1,-6,6,12,1.8,honey,midnight,2)
      oval(c,-13,0,14,14,'#88b7e5',midnight,2.6)
      oval(c,-13,-1,12,11,'#d9fcff')
      oval(c,-13,0,8.8,8.8,'#6f4169',midnight,1.7)
      path(c,'#fb628d',null,0,[-21,-1],[-13,-8],[-5,-1],[-13,7])
      path(c,'#ffb5b8',null,0,[-21,-1],[-13,-8],[-13,-1])
      stroke(c,'#fff5d2',2.3,[-17,-2],[-14,-5])
      c.restore()
      glint(c,x+28,y-11-2*bank,7*bump(t,.32,.44,.59))
    }
  ],
  bridge: [
    // A duck can disappear behind either abutment, then coast through the arch.
    ({c,t,glyph,count}) => {
      const rise = ease(t,.015,.28)-ease(t,.82,1)
      const swim = ease(t,.08,.9)
      const x = -40+76*swim
      const bob = sin(t*26)
      for (let i=0;i<count;i++) {
        const p=2*(i+.5)/count-1
        glyph(i,{y:-.062*rise*(1-p*p),rotate:.044*p*rise})
      }
      oval(c,0,20,52,6,'#387eab')
      for (let i=0;i<3;i++) {
        const x0=max(-50,x-13-i*7)
        stroke(c,'#88e9eb',2.2,[max(-50,x0-6),17+2*i],[x0,17+2*i])
      }
      layer(c,x,12+1.3*bob,.05*bob,1,1)
      path(c,'#ffcc41','#69324c',2,[-13,-3],[-10,0,-3,-4,1,-1],
        [-1,-13,14,-12,11,0],[14,11,-14,11,-13,-3])
      path(c,'#ff8246','#843c38',1.7,[10,-4],[17,-3],[12,0],[10,0])
      oval(c,7,-5,1.5,1.5,midnight)
      path(c,'#ff9e25',null,0,[-9,0],[4,-3,4,5,-2,5],[-7,5,-9,0])
      stroke(c,'#fff7bf',2,[-7,1],[-4,2])
      c.restore()
      layer(c,0,18,0,1,.76+.24*rise)
      for (const s of [-1,1]) {
        rect(c,s*40-9,-9,18,13,2.5,'#757199',midnight,2.4)
        stroke(c,'#c3b5c6',2,[s*40-5,-5],[s*40+5,-5])
      }
      path(c,'#c93244','#58243d',2.5,[-49,-6],[0,-63,49,-6],
        [41,1],[0,-51,-41,1])
      stroke(c,'#ff9265',3.1,[-47,-7],[0,-60,47,-7])
      // The rails, uprights and gold caps all follow the same parabolic span.
      for (let i=-3;i<=3;i++) {
        const px = i*15
        const h = -32.6+24.6*(px/46)**2
        stroke(c,'#6b2845',5.8,[px,h+1],[px,h-9])
        stroke(c,'#ff6948',3.9,[px,h+1],[px,h-9])
        oval(c,px,h-10,3.3,3.3,'#ffd569','#69354a',1.6)
      }
      stroke(c,'#732339',5.4,[-49,-14],[0,-70,49,-14])
      stroke(c,'#fc6840',3.4,[-49,-14],[0,-70,49,-14])
      c.restore()
      for (let i=-2;i<=2;i++) {
        const dx = i*19+3*cos(t*12+i*1.9), y = 22+2*sin(17*t+1.5*i)
        stroke(c,i%2?'#54c7dd':'#a4f8ee',2.5,[dx-7,y],[dx,y+1.5,dx+6,y])
      }
    }
  ]
}
