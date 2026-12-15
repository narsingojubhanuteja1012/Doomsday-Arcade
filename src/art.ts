import { clamp, random, rect } from './core'
type Ctx = CanvasRenderingContext2D
export type Hero = 'doom' | 'cyclops' | 'spider' | 'cap' | 'wolverine' | 'torch' | 'drone' | 'thor'
const colors: Record<Hero, string[]> = {
  doom:['#08100e','#315845','#7d9e87','#b0c3a8','#1a392b','#caff95'],
  cyclops:['#101119','#305b9e','#f2ba50','#eaa265','#173664','#ff4e44'],
  spider:['#110c19','#b42938','#e64a4d','#fbf2e7','#263c78','#ffffff'],
  cap:['#101522','#324f8c','#d54b5b','#f4dfc4','#1d2a5b','#e4edf7'],
  wolverine:['#13121b','#cfa23d','#f5cb56','#e4ac76','#333654','#fff0ad'],
  torch:['#361722','#d55032','#ffb347','#ffe88c','#9b2e29','#fff3ba'],
  drone:['#121518','#634a60','#aa829a','#ddb2be','#302333','#ff5565'],
  thor:['#11141f','#3a4c6c','#b2c4d3','#f0b988','#263345','#eff3ea']
}
const body = [
 '.....000000.....','....01111110....','...0112222110...','...0112222110...',
 '...0125555210...','...0123333210...','....01333310....','..000011110000..',
 '.0111222222110..','.01142222241110.','0110422122401110','011.0442240.0110',
 '000..022220..000','....01100110....','...0110..0110...','...0440..0440...',
 '..02220..02220..','..00000..00000..'
]
const duckPose = [
  '.........00000..',
  '.......0022220..',
  '......01253520..',
  '....00112221100.',
  '...014422221100.',
  '..011442241000..',
  '..011001140.....',
  '.00220014400....',
  '.00000000000....'
]
export function sprite(c: Ctx, hero: Hero, x: number, y: number, s = 2, frame = 0, face = 1, pose: 'normal' | 'swing' | 'duck' = 'normal') {
  c.save()
  c.translate(Math.floor(x), Math.floor(y))
  c.scale(face, 1)
  const palette = colors[hero]
  if (hero==='spider'&&pose==='duck') {
    duckPose.forEach((row,j)=>[...row].forEach((pixel,i)=>{
      if(pixel==='.')return
      const shift=j>5&&i<6?frame:0
      rect(c,palette[Number(pixel)],(i-8-shift)*s,(j-duckPose.length)*s,s,s)
    }))
    c.restore()
    return
  }
  if (hero === 'doom') {
    for (let j=0;j<10;j++){
      const fringe=Math.floor(j/3)
      rect(c,'#08100e',(-6-fringe)*s,(-11+j)*s,(12+fringe*2)*s,s)
      rect(c,'#1c392c',(-5-fringe)*s,(-11+j)*s,(10+fringe*2)*s,s)
    }
  }
  if (hero === 'thor') {
    rect(c,'#411c2e',-7*s,-12*s,14*s,11*s)
    rect(c,'#a93446',-6*s,-11*s,12*s,9*s)
    rect(c,'#dc5960',-6*s,-10*s,2*s,7*s)
    rect(c,'#d2a34d',-5*s,-15*s,s,7*s)
    rect(c,'#d2a34d',4*s,-15*s,s,7*s)
  }
  body.forEach((row, j) => [...row].forEach((v, i) => {
    if (v === '.') return
    if (hero==='spider'&&pose==='swing'&&i>=12&&j>=8&&j<=12)return
    let color = palette[Number(v)]
    if (hero === 'doom' && j > 2 && j < 7 && i > 4 && i < 11 && v !== '5') color = i === 6 ? '#e1e7d1' : '#819288'
    if (hero === 'spider' && j < 7 && v === '3') color = palette[1]
    if (hero === 'spider' && j === 4 && (i === 7 || i === 8)) color = '#251320'
    if (hero === 'cyclops' && j === 4 && i >= 5 && i <= 10) color = i === 10 ? '#ffe491' : '#ff443d'
    const shift = j > 13 ? (i < 8 ? -frame : frame) : 0
    rect(c, color, (i - 8) * s + shift * s, (j - 18) * s, s, s)
  }))
  if (hero==='spider'&&pose==='swing') {
    rect(c,palette[0],4*s,-17*s,4*s,8*s)
    rect(c,palette[1],5*s,-16*s,2*s,7*s)
    rect(c,palette[2],6*s,-16*s,s,3*s)
  }
  if (hero === 'cap') {
    rect(c, '#111622', 3*s,-10*s,7*s,8*s)
    rect(c, '#cd4556', 4*s,-9*s,5*s,6*s)
    rect(c, '#ebd9be', 5*s,-8*s,3*s,4*s)
    rect(c, '#375b92', 6*s,-7*s,s,2*s)
  }
  if (hero === 'wolverine') {
    for (const side of [-1,1]) {
      rect(c, '#1a1a29', side*4*s-(side<0?s:0),-19*s,2*s,4*s)
      rect(c, '#ddd5c9', side*7*s-(side<0?2*s:0),-8*s,3*s,s)
      rect(c, '#ddd5c9', side*7*s-(side<0?3*s:0),-6*s,4*s,s)
    }
  }
  if (hero === 'torch') {
    rect(c,'#ff743f',-3*s,-20*s,s,3*s)
    rect(c,'#ffd568',s,-21*s,s,4*s)
    rect(c,'#fb9248',3*s,-19*s,s,2*s)
  }
  if (hero === 'thor') {
    rect(c,'#e1e5eb',-6*s,-17*s,2*s,4*s)
    rect(c,'#e1e5eb',4*s,-17*s,2*s,4*s)
    rect(c,'#ecc273',7*s,-9*s,s,7*s)
    rect(c,'#172334',6*s,-12*s,6*s,5*s)
    rect(c,'#93b5cc',7*s,-11*s,4*s,3*s)
    rect(c,'#dfebef',7*s,-11*s,4*s,s)
  }
  c.restore()
}
const reactions = {
  cyclops: { tilt: -1.35, slide: -9, lift: 6, squash: .84, spark: '#ff725a' },
  doom: { tilt: -.96, slide: -5, lift: 3, squash: .78, spark: '#a7e77e' },
  thor: { tilt: .57, slide: 5, lift: 3, squash: .55, spark: '#ffd996' },
  spider: { tilt: 1.48, slide: 13, lift: 8, squash: .88, spark: '#b9d7fb' }
}
export function defeatedSprite(c: Ctx, hero: keyof typeof reactions, x: number, feet: number, scale: number, progress: number, face = 1) {
  const {tilt,slide,lift,squash,spark}=reactions[hero]
  const drop=clamp((progress-.17)/.65,0,1)
  const settle=drop*drop*(3-2*drop)
  const recoil=Math.sin(Math.PI*clamp(progress/.55,0,1))
  c.save()
  c.translate(Math.round(x+slide*face*settle),Math.round(feet-scale*(9+recoil*lift*.5)))
  c.rotate((tilt*settle-.16*recoil)*face)
  c.scale(1,1-(1-squash)*settle)
  sprite(c,hero,0,9*scale,scale,progress<.23?1:0,face)
  c.restore()
  if(progress<.45){
    for(const [i,dir] of [-1,1,-1,1].entries()){
      const radius=(i*3+5+progress*40)*scale*.65
      rect(c,spark,x+radius*dir,feet-scale*(10+i*2)-progress*13,scale+1,scale)
    }
  }
}
export function spaceField(c: Ctx, w: number, h: number, time: number) {
  grid(c, w, h, '#09101a', '#192739', 5)
  const rng = random(405)
  for (let i = 0; i < 90; i++) {
    const x = rng() * w
    const y = (rng() * h + time * (i % 9 ? 13 : 31)) % h
    rect(c, i % 9 ? '#476073' : '#abbbc8', x, y, i % 9 ? 1 : 2, i % 9 ? 1 : 3)
  }
}
export function doomDot(c: Ctx, x: number, y: number, s = 1) {
  const pixel = (color: string, dx: number, dy: number, w: number, h: number) =>
    rect(c, color, x + dx * s, y + dy * s, w * s, h * s)
  pixel('#67af75', -5, -8, 10, 16)
  pixel('#67af75', -8, -5, 16, 10)
  pixel('#285642', -6, -6, 12, 12)
  pixel('#94a88c', -4, -4, 8, 9)
  pixel('#1a2d25', -4, -2, 8, 3)
  pixel('#d4ffa3', -4, -2, 3, 1)
  pixel('#d4ffa3', 2, -2, 2, 1)
  pixel('#466158', -2, 3, 4, 1)
}
export function castle(c: Ctx, w: number, h: number, variant = 0, seconds = 0) {
  const rng = random(958 + variant)
  const sky = c.createLinearGradient(0,0,0,h)
  sky.addColorStop(0,'#071812'); sky.addColorStop(.59,'#174f38'); sky.addColorStop(1,'#060b0a')
  c.fillStyle=sky; c.fillRect(0,0,w,h)
  const center = w*.69
  const moonX = w*.75, moonY = h*.34, radius = h*.28
  for (let y=-radius; y<radius; y+=2) {
    const dx = Math.sqrt(radius*radius-y*y)
    rect(c, y < -radius*.3 ? '#8aaf77' : y<radius*.14 ? '#779f67' : '#567e56',moonX-dx,moonY+y,dx*2,2)
  }
  for(let i=0;i<155;i++){
    const x=rng()*w,y=rng()*h*.77
    const sparkle=i%7===0&&Math.sin(seconds*1.6+i)>.9
    rect(c,sparkle?'#e0ffc0':i%7?'#3f7251':'#98bb77',x,y,i%7?1:2,1)
  }
  for(let i=0;i<46;i++){
    const x=rng()*w, y=(.27+rng()*.54)*h
    rect(c,i%2?'#23543e':'#336248',x,y,6+rng()*45,1+rng()*3)
  }
  for (let layer=0;layer<3;layer++){
    const color=['#183c31','#112e26','#0c211c'][layer]
    for(let x=0;x<w;x+=4){
      const height=(.12+layer*.036)*h+(Math.sin(x/30+layer*3)*.034+Math.sin(x/11+layer)*.02)*h
      rect(c,color,x,h-height,4,height)
    }
  }
  const u=h/170
  function tower(offset:number, top:number, wide:number, peak=false) {
    const x=center+offset*u, y=top*u, tw=wide*u
    rect(c,'#080f11',x,y,tw,h-y)
    rect(c,'#102623',x+2*u,y+4*u,tw*.29,h-y)
    rect(c,'#234238',x+1*u,y+9*u,tw-2*u,2*u)
    rect(c,'#060d0e',x-3*u,y+3*u,tw+6*u,6*u)
    if(peak){
      for(let j=0;j<15;j++) rect(c,'#080f11',x+tw/2-(j+1)*tw/30,y-(15-j)*u,(j+1)*tw/15,u)
      rect(c,'#172f28',x+tw/2-u,y-21*u,2*u,7*u)
      if(!variant){
        const beaconX=x+tw/2, beaconY=y-21*u
        const pulse=Math.max(0,Math.cos(seconds*2.1+offset))**4
        c.save()
        c.globalAlpha=.2+.8*pulse
        const glow=c.createRadialGradient(beaconX,beaconY,0,beaconX,beaconY,10*u)
        glow.addColorStop(0,'#ff493c')
        glow.addColorStop(1,'#ff493c00')
        c.fillStyle=glow
        c.fillRect(beaconX-10*u,beaconY-10*u,20*u,20*u)
        rect(c,'#ff7962',beaconX-u,beaconY-u,2*u,2*u)
        c.restore()
      }
    } else {
      for(let j=0;j<wide;j+=7) rect(c,'#080f11',x+j*u,y-4*u,4*u,8*u)
    }
    for(let row=0;row<4;row++) for(let j=0;j<Math.max(1,Math.floor(wide/12));j++){
      const wx=x+(5+j*12)*u, wy=y+(17+row*20)*u
      if(wy>h*.89) continue
      rect(c,'#244a39',wx,wy,4*u,8*u)
      const warm=(row+j+top)%3===0
      const light=Math.sin(seconds*(.7+row*.13)+offset+row*7+j*4)
      const color=warm?'#be5341':'#73aa61'
      rect(c,color,wx+u,wy+u,2*u,6*u)
      if(!variant){
        c.globalAlpha=Math.abs(light)**3*.85
        rect(c,light<0?'#112920':warm?'#ffb373':'#bbff9d',wx+u,wy+u,2*u,6*u)
        c.globalAlpha=1
      }
    }
    for(let j=0;j<12;j++){
      const yy=y+(12+j*7)*u
      rect(c,'#142a28',x+(j%2)*5*u,yy,tw*.36,u)
    }
  }
  tower(-118,112,23); tower(94,102,26); tower(-91,71,32,true); tower(51,59,28,true)
  tower(-56,95,114); tower(18,33,26,true); tower(-34,24,31,true); tower(-8,68,42)
  const gateY=h*.72
  rect(c,'#233c31',center-11*u,gateY,24*u,h-gateY)
  rect(c,'#080e10',center-7*u,gateY+4*u,16*u,h-gateY)
  for(let i=0;i<4;i++) rect(c,'#38513c',center+(-6+i*4)*u,gateY+7*u,u,19*u)
  for(let i=0;i<38;i++){
    const x=rng()*w,y=h*(.77+rng()*.21)
    rect(c,i%2?'#173629':'#1d432f',x,y,8+rng()*35,1+rng()*2)
  }
  for(let x=0;x<w;x+=4){
    const top=h-(4+rng()*7+(Math.sin(x*.026)+1)*3)*u
    rect(c,'#070d0e',x,top,4,h-top)
  }
}
export function grid(c: Ctx, w: number, h: number, bg: string, dot: string, spacing=8) {
  rect(c,bg,0,0,w,h)
  for(let y=3;y<h;y+=spacing) for(let x=3;x<w;x+=spacing) rect(c,dot,x,y,1,1)
}
export function rooftops(c: Ctx,w: number,h: number,scroll: number) {
  const grad=c.createLinearGradient(0,0,0,h)
  grad.addColorStop(0,'#14152e'); grad.addColorStop(.7,'#3b2948'); grad.addColorStop(1,'#261c32')
  c.fillStyle=grad;c.fillRect(0,0,w,h)
  const rng=random(438)
  for(let i=0;i<65;i++) rect(c,i%7?'#65506d':'#bf8c99',rng()*w,rng()*h*.64,1,1)
  for(let j=-19;j<19;j++){const dx=Math.sqrt(19*19-j*j);rect(c,'#c78992',w*.77-dx,h*.24+j,dx*2,1)}
  for(let layer=0;layer<2;layer++){
    const stride=layer?27:17, offset=Math.floor(scroll*(layer?.24:.1))%540
    for(let i=-1;i<Math.ceil((w+540)/stride)+1;i++){
      const x=i*stride-offset, ht=(layer?31:54)+((i*137+809)%51)
      rect(c,layer?'#151728':'#342943',x,h-ht,stride-2,ht)
      for(let yy=h-ht+7;yy<h;yy+=9) for(let xx=x+4;xx<x+stride-4;xx+=6)
        if((i+xx-x+yy)%5<3)rect(c,layer?'#644759':'#6c526b',xx,yy,2,3)
    }
  }
}
const glyph: Record<string,string> = {
 D:'11110 11011 11011 11011 11011 11011 11110',O:'01110 11011 11011 11011 11011 11011 01110',
 M:'11011 11111 11111 11011 11011 11011 11011',S:'01111 11000 11000 01110 00011 00011 11110',
 A:'01110 11011 11011 11111 11011 11011 11011',Y:'11011 11011 11011 01110 00100 00100 00100',
 R:'11110 11011 11011 11110 11100 11010 11011',C:'01111 11000 11000 11000 11000 11000 01111',
 E:'11111 11000 11000 11110 11000 11000 11111'
}
export function wordmark(c: Ctx, word: string, color: string, scale: number) {
  [...word].forEach((char,g)=>glyph[char].split(' ').forEach((row,y)=>[...row].forEach((v,x)=>{
    if(v==='1') rect(c,color,g*6*scale+x*scale,y*scale,scale,scale)
  })))
}
export function preview(c: Ctx, i: number) {
  const w=300,h=132
  if(i===0){
    spaceField(c,w,h,0)
    for(const [x,y,s] of [[39,42,1],[89,20,1.25],[156,25,1.65],[217,18,1],[259,48,1.2],[221,66,.75]]) doomDot(c,x,y,s)
    sprite(c,'cyclops',156,121,2.5)
    for(const y of [48,65]){
      rect(c,'#b93141',153,y,6,11)
      rect(c,'#ffe3a4',155,y,2,8)
    }
  } else if(i===2){
    castle(c,w,h,2)
    rect(c,'#091614',0,111,w,21)
    for(let x=5;x<w;x+=22)rect(c,'#142721',x,104,13,7)
    c.fillStyle='#c3e39444';c.beginPath();c.moveTo(243,29);c.lineTo(130,107);c.lineTo(223,111);c.fill()
    sprite(c,'doom',59,119,2)
    rect(c,'#a0b984',239,25,10,4)
  } else {
    rooftops(c,w,h,0)
    rect(c,'#6f5362',0,103,103,3);rect(c,'#211c32',0,106,103,26)
    rect(c,'#6f5362',236,97,64,3);rect(c,'#211c32',236,100,64,32)
    c.strokeStyle='#f6dccd';c.beginPath();c.moveTo(144,75);c.lineTo(201,16);c.stroke()
    rect(c,'#ffd885',198,13,7,7)
    sprite(c,'spider',137,102,2,1)
  }
}
