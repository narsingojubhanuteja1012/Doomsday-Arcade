import { clamp, clock, label, meter, random, rect, type GameInfo } from './core'
import { defeatedSprite, grid, sprite, type Hero } from './art'

type Level = 'upper' | 'lower'
type Key = 'brass' | 'emerald' | 'violet'
type Point = { x: number; y: number }
type Room = { name: string; short: string; stone: string; trim: string; decor: 'window' | 'stores' | 'banner' | 'forge' }
type Door = { x: number; level: Level; lock?: Key; wall?: true; security?: true }
type Stair = { upper: number; lower: number }
type Captive = { x: number; level: Level; hero: Hero; name: string }
type Travel = { from: Level; to: Level; start: number; end: number; progress: number }

const W=520, H=320, BAY=252, WORLD=6*BAY
const ARRIVAL=85
const CORE_DELAY=6
const levels: Level[]=['upper','lower']
const height={upper:145,lower:279}
const keyInfo={
  brass:{name:'Brass',color:'#ffd079',mark:'B'},
  emerald:{name:'Emerald',color:'#91efb4',mark:'E'},
  violet:{name:'Violet',color:'#d1acff',mark:'V'}
}
const rooms: Record<Level, Room[]> = {
  upper:[
    {name:'Watch Hall',short:'Watch Hall',stone:'#2d2430',trim:'#816472',decor:'window'},
    {name:'Armory',short:'Armory',stone:'#312832',trim:'#8d6b63',decor:'banner'},
    {name:'Guard Gallery',short:'Gallery',stone:'#24303e',trim:'#626d87',decor:'window'},
    {name:'Forge Walk',short:'Forge Walk',stone:'#37242c',trim:'#aa6958',decor:'forge'},
    {name:'Royal Gallery',short:'Royal Hall',stone:'#322841',trim:'#856893',decor:'banner'},
    {name:'Iron Vault',short:'Iron Vault',stone:'#28283d',trim:'#7c6ca1',decor:'banner'}
  ],
  lower:[
    {name:'Quartermaster',short:'Stores',stone:'#35272b',trim:'#9a765c',decor:'stores'},
    {name:'Flooded Cells',short:'Flood Cells',stone:'#203033',trim:'#527575',decor:'stores'},
    {name:'Pump Tunnels',short:'Pumps',stone:'#223438',trim:'#517875',decor:'window'},
    {name:'Arc Furnace',short:'Arc Furnace',stone:'#39262b',trim:'#a76554',decor:'forge'},
    {name:'Relic Stores',short:'Relic Stores',stone:'#302941',trim:'#816791',decor:'stores'},
    {name:'Old Barracks',short:'Barracks',stone:'#222c39',trim:'#667991',decor:'window'}
  ]
}
const doors: Door[] = [
  {x:BAY,level:'upper',lock:'brass'},{x:BAY*2,level:'upper',lock:'emerald'},
  {x:BAY*3,level:'upper'},{x:BAY*4,level:'upper',lock:'violet'},{x:BAY*5,level:'upper',security:true},
  {x:BAY,level:'lower',wall:true},{x:BAY*2,level:'lower',lock:'emerald'},
  {x:BAY*3,level:'lower'},{x:BAY*4,level:'lower',lock:'violet'},{x:BAY*5,level:'lower'}
]
const stairs: Stair[]=[
  {upper:220,lower:105},{upper:445,lower:339},{upper:798,lower:967},{upper:1218,lower:1080}
]
const keys: {id: Key; x: number; level: Level}[]=[
  {id:'brass',x:63,level:'lower'}, {id:'emerald',x:386,level:'lower'}, {id:'violet',x:815,level:'lower'}
]
const cores=[168,615,1110]
const captives: Captive[]=[
  {hero:'cap',name:'Captain America',x:114,level:'upper'},
  {hero:'wolverine',name:'Wolverine',x:459,level:'lower'},
  {hero:'torch',name:'Human Torch',x:912,level:'lower'},
  {hero:'cyclops',name:'Cyclops',x:1420,level:'upper'}
]
const wards: {x:number; width:number; level:Level}[]=[
  {x:410,width:32,level:'lower'}, {x:864,width:29,level:'lower'}, {x:1137,width:35,level:'upper'}
]
const lasers: {x:number; level:Level; offset:number}[]=[
  {x:710,level:'upper',offset:.35}, {x:847,level:'lower',offset:1}
]
const vaultConsole=1176
const laserColors={clear:'#7fe6d8',warning:'#ffd079',active:'#ff787b'}
type LaserPhase=keyof typeof laserColors
const patrols: {x:number; span:number; level:Level}[]=[
  {x:634,span:81,level:'upper'}, {x:1153,span:79,level:'lower'}
]
const near=(x:number,target:number,range:number)=>Math.abs(x-target)<=range
const roomAt=(x:number)=>clamp(Math.floor(x/BAY),0,5)
const mix=(a:number,b:number,t:number)=>a+(b-a)*t

function torch(c:CanvasRenderingContext2D,x:number,y:number) {
  const glow=c.createRadialGradient(x,y,1,x,y,35)
  glow.addColorStop(0,'#fbb66d64'); glow.addColorStop(.45,'#ee87452b'); glow.addColorStop(1,'#ee874500')
  c.fillStyle=glow;c.fillRect(x-35,y-35,70,70)
  rect(c,'#a26b51',x-3,y+4,6,9);rect(c,'#e37d49',x-4,y-3,8,8)
  rect(c,'#ffc772',x-2,y-7,5,11);rect(c,'#fff0bc',x,y-3,3,6)
}
function arch(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,trim:string,glass:boolean) {
  for(let j=0;j<6;j++)rect(c,trim,x+Math.max(0,12-j*2),y+j*2,w-2*Math.max(0,12-j*2),2)
  rect(c,trim,x,y+12,w,h-12)
  for(let j=0;j<5;j++)rect(c,glass?'#263b57':'#101623',x+3+Math.max(0,10-j*2),y+3+j*2,w-6-2*Math.max(0,10-j*2),2)
  rect(c,glass?'#273b55':'#111522',x+3,y+13,w-6,h-16)
  if(glass){
    rect(c,'#435c76',x+7,y+16,w-14,2);rect(c,'#152439',x+w/2-1,y+13,2,h-16)
    rect(c,'#91a4b673',x+8,y+20,2,6);rect(c,'#141d31',x+3,y+h-9,w-6,6)
  }
}
function roomArt(c:CanvasRenderingContext2D,room:Room,col:number,level:Level) {
  const x=col*BAY, floor=height[level], top=floor-111
  rect(c,room.stone,x,top,BAY,113)
  const rng=random(col*41+(level==='upper'?275:640))
  for(let j=0;j<14;j++){
    const y=top+j*8
    rect(c,'#00000028',x,y,BAY,1)
    for(let k=-12;k<BAY;k+=26){
      const local=k+(j%2?13:0)
      if(local<0)continue
      rect(c,'#04071369',x+local,y+1,1,7)
      if(rng()>.57)rect(c,'#b4a5a915',x+local+3,y+4,Math.min(12,BAY-local-3),1)
    }
  }
  rect(c,'#05091162',x,top,BAY,16)
  rect(c,room.trim,x,top,BAY,4)
  rect(c,'#1b1822',x,top+4,BAY,8)
  rect(c,'#111522',x,floor,BAY,17)
  rect(c,room.trim,x,floor,BAY,4)
  for(let p=0;p<BAY;p+=16){
    rect(c,room.trim+'8a',x+p+1,floor+7,12,3)
    if(p%32===0)rect(c,'#4b4653',x+p+4,floor+12,14,2)
  }
  if(room.decor==='window'){
    arch(c,x+104,top+30,42,54,room.trim,true)
    rect(c,room.trim,x+100,top+84,50,3)
  }
  if(room.decor==='stores'){
    for(const [offset,h] of [[112,13],[134,20],[155,12]]){
      rect(c,'#1b161a',x+offset,floor-h,17,h)
      rect(c,'#785540',x+offset+1,floor-h+2,15,h-2)
      rect(c,'#ab7654',x+offset+3,floor-h+3,2,h-4)
    }
  }
  if(room.decor==='banner'){
    rect(c,'#866d63',x+108,top+27,37,3)
    rect(c,'#5a3046',x+113,top+30,27,41)
    rect(c,'#b56065',x+117,top+31,2,37)
    rect(c,'#d3a277',x+123,top+44,9,9)
    rect(c,'#5a3046',x+120,top+71,13,3)
  }
  if(room.decor==='forge'){
    arch(c,x+110,floor-39,35,36,room.trim,false)
    rect(c,'#b73e33',x+119,floor-13,16,10)
    rect(c,'#ec7b49',x+122,floor-15,11,10)
    rect(c,'#ffd391',x+126,floor-11,5,6)
  }
  if(col>0){
    const y=top+9, doorTop=floor-42
    rect(c,'#151924',x-5,y,10,doorTop-y)
    rect(c,room.trim,x-3,y,6,doorTop-y)
    for(let j=y+7;j<doorTop;j+=8)rect(c,'#1d1722',x-5,j,10,1)
  }
  label(c,room.name.toUpperCase(),x+BAY/2,top+22,'#dfcbbd',10,'center')
  torch(c,x+35,top+57)
  if(col%2===1) torch(c,x+217,top+60)
}
function stairArt(c:CanvasRenderingContext2D,stair:Stair){
  const steps=19, spread=Math.abs(stair.lower-stair.upper)/steps
  rect(c,'#161621',stair.upper-16,height.upper+3,32,14)
  rect(c,'#887269',stair.upper-16,height.upper+3,32,2)
  for(let i=0;i<=steps;i++){
    const f=i/steps,x=mix(stair.upper,stair.lower,f),y=mix(height.upper,height.lower,f)
    rect(c,'#191722',x-spread*.56,y,spread+7,11)
    rect(c,'#7d6260',x-spread*.56,y,spread+7,4)
    rect(c,'#b58e72',x-spread*.56,y,spread+7,1)
    if(i%4===0){
      rect(c,'#765e5e',x,y-14,2,15)
      if(i<steps)rect(c,'#906e65',x-Math.max(0,-(stair.lower-stair.upper))*4/steps,y-14,Math.min(40,spread*4)+2,2)
    }
  }
  label(c,'↓',stair.upper,height.upper-8,'#e9c39b',12,'center')
  label(c,'↑',stair.lower,height.lower-8,'#e9c39b',12,'center')
}
function doorArt(c:CanvasRenderingContext2D,door:Door,opened:boolean,securityReady=false) {
  const y=height[door.level],x=door.x
  if(door.wall){
    rect(c,'#1d222b',x-6,y-42,12,42)
    rect(c,'#5f5869',x-5,y-42,10,42)
    for(let i=0;i<42;i+=7)rect(c,'#302c3d',x-6,y-42+i,12,1)
    return
  }
  arch(c,x-13,y-42,26,42,'#8d716d',false)
  if(opened) {
    rect(c,'#2a222d',x-9,y-23,3,18)
    rect(c,'#9ee0a1',x-9,y-5,4,2)
    return
  }
  const color=door.lock?keyInfo[door.lock].color:door.security?(securityReady?'#a1ebbd':'#ff8282'):'#dab49b'
  rect(c,'#32222d',x-8,y-28,16,27)
  for(let j=0;j<4;j++)rect(c,color,x-7+4*j,y-28,2,26)
  rect(c,'#171420',x-5,y-16,10,8)
  rect(c,color,x-3,y-14,6,4)
  if(door.lock)label(c,keyInfo[door.lock].mark,x,y-48,color,10,'center')
  if(door.security)label(c,'VAULT',x,y-48,color,9,'center')
}
function laserArt(c:CanvasRenderingContext2D,laser:typeof lasers[number],phase:LaserPhase){
  const {x,level}=laser,floor=height[level],color=laserColors[phase]
  rect(c,'#191d27',x-8,floor-45,16,9)
  rect(c,'#7b6679',x-6,floor-44,12,6)
  rect(c,color,x-3,floor-39,6,3)
  rect(c,color,x-7,floor-2,14,2)
  if(phase==='active'){
    rect(c,'#ff5a6346',x-5,floor-36,10,34)
    rect(c,'#ff676c',x-2,floor-36,4,34)
    rect(c,'#ffe3d8',x,floor-36,1,34)
  }else if(phase==='warning'){
    for(let y=floor-35;y<floor-3;y+=7)rect(c,color,x-1,y,2,3)
  }
}
function consoleArt(c:CanvasRenderingContext2D,enabled:boolean){
  const floor=height.upper
  rect(c,'#202733',vaultConsole-11,floor-23,22,23)
  rect(c,'#526271',vaultConsole-9,floor-22,18,12)
  rect(c,enabled?'#91edb1':'#ffc78b',vaultConsole-6,floor-19,12,4)
  rect(c,'#667481',vaultConsole-4,floor-8,8,6)
  label(c,'VAULT CONTROL',vaultConsole,floor-30,enabled?'#a7e6b4':'#ffc78b',8,'center')
}
function keyArt(c:CanvasRenderingContext2D,x:number,y:number,lock:Key){
  const {color}=keyInfo[lock]
  rect(c,'#241b26',x-9,y-7,18,14)
  rect(c,color,x-8,y-5,9,9);rect(c,'#181821',x-6,y-3,5,5)
  rect(c,color,x,y-2,10,3);rect(c,color,x+5,y+1,2,3);rect(c,color,x+8,y+1,2,4)
}
function powerCore(c:CanvasRenderingContext2D,x:number,y:number){
  rect(c,'#478fa35c',x-8,y-8,16,16)
  rect(c,'#8edff3',x-3,y-6,6,12)
  rect(c,'#8edff3',x-6,y-3,12,6)
  rect(c,'#236784',x-3,y-3,6,6)
  rect(c,'#e4fbff',x-1,y-2,2,4)
}
function cageArt(c:CanvasRenderingContext2D,captive:Captive,freed:boolean) {
  const x=captive.x,y=height[captive.level]
  const edge=freed?'#9ee2b4':'#d2a99b'
  arch(c,x-22,y-48,44,48,freed?'#587a67':'#856775',false)
  if(!freed)sprite(c,captive.hero,x,y-3,1.55)
  rect(c,edge,x-20,y-38,40,3);rect(c,edge,x-20,y-5,40,3)
  for(const d of freed?[-19,-14,14,19]:[-19,-11,-4,4,11,19])rect(c,edge,x+d,y-36,2,32)
  if(freed)label(c,'FREED',x,y-15,'#b2f1bc',9,'center')
  else {
    rect(c,'#261b28',x-5,y-20,10,8)
    rect(c,'#f2bc77',x-3,y-18,6,4)
  }
  label(c,captive.name.toUpperCase(),x,y-54,freed?'#a4dab4':'#f1c39f',9,'center')
}
function visible(x:number,cam:number,margin=50){return x>=cam-margin&&x<=cam+W+margin}
function scenery(c:CanvasRenderingContext2D,cam:number) {
  rect(c,'#0c101b',cam,0,W,H)
  for(const level of levels)for(const [col,room] of rooms[level].entries()){
    if(col*BAY>cam+W|| (col+1)*BAY<cam)continue
    roomArt(c,room,col,level)
  }
  for(const stair of stairs)if(visible(stair.upper,cam,180))stairArt(c,stair)
}
function dungeonPreview(c:CanvasRenderingContext2D){
  rect(c,'#0c101b',0,0,300,132)
  c.save();c.scale(.6,.6);c.translate(-32,-55)
  scenery(c,0)
  for(const door of doors)if(door.x<535)doorArt(c,door,false)
  cageArt(c,captives[0],false);cageArt(c,captives[1],false)
  powerCore(c,cores[0],height.upper-24)
  keyArt(c,keys[0].x,height.lower-25,'brass')
  sprite(c,'thor',193,176,2.35)
  c.restore()
}

type Target =
  | { kind:'key'; entry:typeof keys[number]; x:number }
  | { kind:'door'; entry:Door; x:number }
  | { kind:'stair'; entry:Stair; x:number }
  | { kind:'cage'; entry:Captive; x:number }
  | { kind:'core'; x:number }
  | { kind:'console'; x:number }

export const dungeon: GameInfo={
  slug:'castle-infiltration',title:'Thor: Doom’s Dungeons',genre:'Dungeon rescue',perk:'12 rooms',
  description:'Cross a sprawling dungeon, find keys, and free four heroes as Thor.',
  objective:'Explore the rooms and staircases, unlock doors, and rescue Captain America, Wolverine, Human Torch and Cyclops before Doom reaches the vault.',
  controls:'A/D or Left/Right to walk. E to interact. Up/Down at stairs. M to open the map.',
  guide:{
    touch:'Hold Left or Right to walk. Tap Interact at a key, power core, door, stair landing, or cage. Up and Down also work at stairs. Tap Map to check your route.',
    steps:[
      '<strong>Read the map.</strong> Doom reaches the vault in 85 seconds. Open the map to freeze the countdown. The yellow square marks Thor, red marks Doom and the connecting lines show stairways. Getting caught by Doom ends the rescue immediately.',
      '<strong>Watch Hall.</strong> Walk right to Captain America and interact at his cage. Take the cyan core, then descend the first stairs. Walk left for the brass key. Return upstairs and open the B door.',
      '<strong>Flooded Cells.</strong> Take the Armory stairs down. Walk right to collect the emerald key, free Wolverine and open the E door. Keys work on both floors and stay in your inventory.',
      '<strong>Arc Furnace.</strong> Continue right through Pump Tunnels. Interact to open even unmarked doors. Take the violet key, free Human Torch and climb the stairs to Forge Walk.',
      '<strong>Buy extra time.</strong> Each upper-floor core holds Doom for six seconds. Find all three in Watch Hall, Guard Gallery and Royal Gallery for 18 extra seconds. From Forge Walk, backtrack left for the Guard Gallery core.',
      '<strong>Cross safely.</strong> Cross lasers on cyan. Yellow warns that red is coming. Wait for floor spikes to retract and patrol drones to pass. A hazard hit takes five seconds off the countdown and adds five seconds to your rescue time.',
      '<strong>Iron Vault.</strong> Open the V door to Royal Gallery. Interact with Vault Control, marked ! on the map, then open the vault door. Free Cyclops to finish if all three other portraits are checked.'
    ]
  },
  actions:[['up','▲'],['left','◀'],['down','▼'],['right','▶'],['use','Interact'],['map','Map']],
  width:W,height:H,preview:dungeonPreview,recordId:'thor-cutaway-rescue',
  create({input,finish,sound,reduced}){
    let x=60,level:Level='upper',face=1,moving=false
    let elapsed=0,penalty=0,protection=0,mapOpen=false,ended=false
    let doomTime=0,coreDelay=0,vaultReady=false
    let notice='',noticeUntil=0,travel:Travel|undefined
    let strike:{x:number;level:Level;until:number}|undefined
    const owned=new Set<Key>(),opened=new Set<Door>(),freed=new Set<Captive>()
    const collected=new Set<number>()
    const total=()=>elapsed+penalty
    const remaining=()=>Math.max(0,ARRIVAL-doomTime+coreDelay)
    const doom=()=>mix(-121,WORLD-30,clamp(doomTime/ARRIVAL,0,1))
    const wardPhase=(i:number)=>(elapsed+i*.61)%3.2
    const droneX=(i:number)=>patrols[i].x+Math.sin(elapsed*1.7+i)*patrols[i].span
    const laserPhase=(laser:typeof lasers[number]):LaserPhase=>{
      const cycle=(elapsed+laser.offset)%3.8
      return cycle<1.8?'clear':cycle<2.3?'warning':'active'
    }
    const feet=()=>travel?mix(height[travel.from],height[travel.to],travel.progress):height[level]
    function announce(message:string){notice=message;noticeUntil=elapsed+2.1}
    function complete(won:boolean,title:string){
      ended=true
      finish({won,title,score:won?total():undefined,details:[
        freed.size+' / '+captives.length+' heroes freed',clock(won?total():elapsed)+(won?' rescue time':' survived')
      ]})
    }
    function nearby():Target|undefined{
      const candidates:Target[]=[]
      for(const entry of keys)if(entry.level===level&&!owned.has(entry.id)&&near(x,entry.x,27))candidates.push({kind:'key',entry,x:entry.x})
      for(const entry of captives)if(entry.level===level&&!freed.has(entry)&&near(x,entry.x,34))candidates.push({kind:'cage',entry,x:entry.x})
      if(level==='upper')for(const core of cores)if(!collected.has(core)&&near(x,core,26))candidates.push({kind:'core',x:core})
      if(level==='upper'&&!vaultReady&&near(x,vaultConsole,25))candidates.push({kind:'console',x:vaultConsole})
      for(const entry of stairs)if(near(x,entry[level],22))candidates.push({kind:'stair',entry,x:entry[level]})
      for(const entry of doors)if(entry.level===level&&!entry.wall&&!opened.has(entry)&&near(x,entry.x,25))candidates.push({kind:'door',entry,x:entry.x})
      return candidates.sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0]
    }
    function climb(stair:Stair){
      const to=level==='upper'?'lower':'upper'
      travel={from:level,to,start:stair[level],end:stair[to],progress:0}
      sound('pick')
    }
    function interact(t:Target){
      switch(t.kind){
        case 'key':
          owned.add(t.entry.id);announce(keyInfo[t.entry.id].name+' key collected');sound('pick');break
        case 'core':
          collected.add(t.x);coreDelay+=CORE_DELAY
          announce('Power core collected / +'+CORE_DELAY+' seconds');sound('pick');break
        case 'console':
          vaultReady=true;announce('Iron Vault unlocked');sound('pick');break
        case 'door':
          if(t.entry.lock&&!owned.has(t.entry.lock))announce('Find the '+keyInfo[t.entry.lock].name.toLowerCase()+' key')
          else if(t.entry.security&&!vaultReady)announce('Use Vault Control in the Royal Gallery')
          else {opened.add(t.entry);announce('Door opened');sound('pick')}
          break
        case 'stair':climb(t.entry);break
        case 'cage':
          freed.add(t.entry)
          strike={x:t.x,level,until:elapsed+.28}
          announce(t.entry.name+' freed');sound('pick')
          if(freed.size===captives.length)complete(true,'All heroes rescued')
      }
    }
    function walk(dx:number){
      let next=clamp(x+dx,16,WORLD-17)
      function stopAt(barrier:number){
        const left=barrier-11,right=barrier+11
        if(dx>0&&x<=left&&next>left)next=left
        if(dx<0&&x>=right&&next<right)next=right
      }
      for(const door of doors)if(door.level===level&&!opened.has(door))stopAt(door.x)
      for(const laser of lasers)if(laser.level===level&&laserPhase(laser)==='active')stopAt(laser.x)
      x=next
    }
    function drawMap(c:CanvasRenderingContext2D){
      grid(c,W,H,'#101621','#233040',7)
      label(c,'CASTLE DOOM / DUNGEON MAP',18,24,'#decaab',13)
      label(c,freed.size+' / '+captives.length+' FREED',W-18,24,'#e6ad7f',10,'right')
      const mapX=(world:number)=>19+(world/WORLD)*482
      const mapY={upper:105,lower:211}
      for(const stair of stairs){
        const a=mapX(stair.upper),b=mapX(stair.lower)
        c.strokeStyle='#cf9b6f';c.lineWidth=2
        c.beginPath();c.moveTo(a,125);c.lineTo(b,190);c.stroke()
      }
      for(const lane of levels){
        const y=mapY[lane]
        label(c,lane==='upper'?'UPPER GALLERIES':'LOWER DUNGEON',19,y-37,'#9abcc4',10)
        for(const [i,room] of rooms[lane].entries()){
          const left=mapX(i*BAY),w=77
          rect(c,room.trim,left,y-22,w,45)
          rect(c,'#1b2633',left+1,y-21,w-2,43)
          label(c,room.short,left+w/2,y-8,'#e5dfd3',8,'center')
          const captive=captives.find(v=>v.level===lane&&roomAt(v.x)===i)
          if(captive){
            const released=freed.has(captive)
            sprite(c,captive.hero,left+15,y+18,1)
            label(c,released?'FREED':'CAGED',left+28,y+12,released?'#9be6ac':'#f0b482',8)
          }
        }
        for(const door of doors.filter(d=>d.level===lane)){
          const color=door.wall?'#8b8995':opened.has(door)?'#98e0a6':door.lock?keyInfo[door.lock].color:door.security&&!vaultReady?'#ff8282':'#bd9e8a'
          const cx=mapX(door.x)-2
          rect(c,color,cx-2,y-2,4,21)
          if(door.lock&&!opened.has(door))label(c,keyInfo[door.lock].mark,cx,y+35,color,8,'center')
        }
        for(const entry of keys)if(entry.level===lane&&!owned.has(entry.id))keyArt(c,mapX(entry.x),y+7,entry.id)
      }
      for(const core of cores)if(!collected.has(core))powerCore(c,mapX(core),mapY.upper+9)
      for(const laser of lasers)label(c,'|',mapX(laser.x),mapY[laser.level]+17,laserColors[laserPhase(laser)],12,'center')
      label(c,'!',mapX(vaultConsole),mapY.upper+17,vaultReady?'#a7e6b4':'#ffc78b',13,'center')
      const py=travel?mix(105,211,travel.from==='upper'?travel.progress:1-travel.progress):mapY[level]
      rect(c,'#fff1a6',mapX(x)-3,py-1,6,6)
      if(doom()>0)rect(c,'#ed7975',mapX(doom())-3,mapY.upper+4,6,6)
      label(c,'THOR',22,275,'#fff1a6',9);label(c,'DOOM',67,275,'#ed7975',9)
      powerCore(c,117,272);label(c,'POWER CORE',128,275,'#a7eafd',9)
      label(c,'| LASER   ! VAULT CONTROL',222,275,'#ffd3a2',9)
      label(c,'B BRASS   E EMERALD   V VIOLET',22,296,'#cbd6d2',9)
      label(c,'M / MAP TO RETURN',W-18,296,'#a7c8ca',9,'right')
    }

    return {
      step(dt){
        if(ended)return
        if(input.pressed('map'))mapOpen=!mapOpen
        if(mapOpen)return
        elapsed+=dt;protection-=dt
        const held=Math.min(dt,coreDelay)
        coreDelay-=held;doomTime+=dt-held
        if(remaining()<=0){complete(false,'Doom reached the Iron Vault');return}
        const direction=Number(input.down('right'))-Number(input.down('left'))
        moving=!!direction||!!travel
        if(travel){
          travel.progress=clamp(travel.progress+dt/1.11,0,1)
          x=mix(travel.start,travel.end,travel.progress)
          if(travel.progress===1){level=travel.to;travel=undefined}
        }else{
          if(direction){face=direction;walk(direction*134*dt)}
          const stair=stairs.find(s=>near(x,s[level],22))
          if(stair&&((level==='upper'&&input.pressed('down'))||(level==='lower'&&input.pressed('up'))))climb(stair)
          else if(input.pressed('use')){
            const target=nearby()
            if(target)interact(target)
          }
        }
        if(ended)return
        if(!travel&&protection<=0&&(
          wards.some((w,i)=>w.level===level&&wardPhase(i)>=2.05&&near(x,w.x,w.width/2))||
          lasers.some(laser=>laser.level===level&&laserPhase(laser)==='active'&&near(x,laser.x,12))||
          patrols.some((p,i)=>p.level===level&&near(x,droneX(i),16))
        )){
          penalty+=5;doomTime+=5;protection=2;announce('Dungeon hit / 5 seconds lost');sound('hit')
        }
        if(remaining()<=0){complete(false,'Doom reached the Iron Vault');return}
        if(near(feet(),height.upper,16)&&near(x,doom(),22))complete(false,'Doom caught Thor')
      },
      hud(){
        const room=rooms[level][roomAt(x)]
        const keyIcons=keys.map(({id})=>{
          const {name,color,mark}=keyInfo[id]
          return '<span class="dungeon-key'+(owned.has(id)?' owned':'')+'" style="--key-color:'+color+'" aria-label="'+name+' key '+(owned.has(id)?'collected':'missing')+'" title="'+name+' key">'+mark+'</span>'
        }).join('')
        return '<span>'+room.name+'</span><span>FREED '+freed.size+' / '+captives.length+'</span>'+
          '<span'+(remaining()<=15?' class="dungeon-danger"':'')+'>DOOM IN '+Math.ceil(remaining())+'s '+meter(doomTime/ARRIVAL,'Doom’s approach')+'</span>'+
          '<span class="dungeon-core-count">CORES '+collected.size+'/'+cores.length+'</span>'+
          '<span class="dungeon-keys">'+keyIcons+'</span>'+
          captives.map(v=>'<span class="portrait '+(freed.has(v)?'captured':'')+'" aria-label="'+v.name+(freed.has(v)?' freed':' caged')+'" title="'+v.name+(freed.has(v)?' freed':' caged')+'"><canvas width="20" height="20" data-portrait="'+v.hero+'"></canvas>'+(freed.has(v)?'✓':'')+'</span>').join('')
      },
      draw(c,defeatProgress){
        if(mapOpen&&defeatProgress===undefined){drawMap(c);return}
        const cam=Math.floor(clamp(x-W*.41,0,WORLD-W))
        c.save();c.translate(-cam,0)
        scenery(c,cam)
        for(const door of doors)if(visible(door.x,cam))doorArt(c,door,opened.has(door),vaultReady)
        for(const laser of lasers)if(visible(laser.x,cam))laserArt(c,laser,laserPhase(laser))
        if(visible(vaultConsole,cam))consoleArt(c,vaultReady)
        for(const captive of captives)if(visible(captive.x,cam))cageArt(c,captive,freed.has(captive))
        for(const key of keys)if(!owned.has(key.id)&&visible(key.x,cam)){
          rect(c,'#594854',key.x-10,height[key.level]-14,20,14)
          rect(c,'#a77c6e',key.x-11,height[key.level]-15,22,3)
          keyArt(c,key.x,height[key.level]-24,key.id)
          label(c,keyInfo[key.id].name.toUpperCase(),key.x,height[key.level]-38,keyInfo[key.id].color,8,'center')
        }
        for(const core of cores)if(!collected.has(core)&&visible(core,cam)){
          rect(c,'#354958',core-8,height.upper-13,16,13)
          rect(c,'#678f9e',core-10,height.upper-15,20,3)
          powerCore(c,core,height.upper-24)
        }
        for(const [i,ward] of wards.entries())if(visible(ward.x,cam)){
          const phase=wardPhase(i),floor=height[ward.level],start=ward.x-ward.width/2
          rect(c,'#27252e',start,floor-5,ward.width,6)
          for(let j=2;j<ward.width;j+=7){
            const size=phase>=2.05?10:phase>=1.45?5:1
            rect(c,phase>=2.05?'#ffe4ac':'#bd7b68',start+j,floor-size,3,size)
            if(phase>=2.05)rect(c,'#db6253',start+j-1,floor-3,5,3)
          }
        }
        for(const [i,patrol] of patrols.entries()){
          const dx=droneX(i),y=height[patrol.level]
          if(visible(dx,cam)){
            rect(c,'#e16e7e48',dx-12,y-18,24,12)
            sprite(c,'drone',dx,y-1,1.25)
          }
        }
        if(visible(doom(),cam)){
          rect(c,'#d8516455',doom()-22,height.upper-34,44,34)
          sprite(c,'doom',doom(),height.upper,2.15)
          label(c,'DOOM',doom(),height.upper-47,'#ffa79a',10,'center')
        }
        const y=feet()
        if(defeatProgress!==undefined)defeatedSprite(c,'thor',x,y,1.85,defeatProgress,face)
        else{
          sprite(c,'thor',x,y,1.85,moving&&!reduced?Math.floor(elapsed*12)%2:0,face)
          if(protection>0){c.strokeStyle='#ffbd8b';c.strokeRect(x-15,y-34,30,33)}
        }
        if(strike&&strike.until>elapsed){
          const base=height[strike.level]
          rect(c,'#ffe7a2',strike.x-4,base-54,6,13)
          rect(c,'#fffbdf',strike.x-1,base-41,12,3);rect(c,'#fffbdf',strike.x+8,base-39,4,13)
        }
        c.restore()
        rect(c,'#0a111deb',0,0,W,23)
        label(c,rooms[level][roomAt(x)].name.toUpperCase(),15,16,'#e2c6af',11)
        const t=!travel?nearby():undefined
        const laserAhead=lasers.find(laser=>laser.level===level&&near(x,laser.x,28))
        const hint=t?.kind==='key'?'E / TAKE '+keyInfo[t.entry.id].name.toUpperCase()+' KEY':
          t?.kind==='core'?'E / COLLECT POWER CORE':
          t?.kind==='console'?'E / UNLOCK IRON VAULT':
          t?.kind==='cage'?'E / FREE '+t.entry.name.toUpperCase():
          t?.kind==='stair'?(level==='upper'?'↓ / E / TAKE STAIRS':'↑ / E / TAKE STAIRS'):
          t?.kind==='door'&&t.entry.lock&&!owned.has(t.entry.lock)?'LOCKED / '+keyInfo[t.entry.lock].name.toUpperCase()+' KEY':
          t?.kind==='door'&&t.entry.security&&!vaultReady?'LOCKED / FIND VAULT CONTROL':
          t?.kind==='door'?'E / OPEN DOOR':
          laserAhead?(laserPhase(laserAhead)==='clear'?'LASER CLEAR / CROSS NOW':'LASER GATE / WAIT FOR CYAN'):'M / DUNGEON MAP'
        label(c,noticeUntil>elapsed?notice:hint,W-14,16,'#f4d598',10,'right')
      }
    }
  }
}
