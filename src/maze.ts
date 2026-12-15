import { clamp, clock, hearts, label, rect, type Action, type GameInfo } from './core'
import { defeatedSprite, sprite, type Hero } from './art'

export const mazeRows = [
 '#####################',
 '#.....#.......#.....#',
 '#.###.#.#####.#.###.#',
 '#.#...#...#...#...#.#',
 '#.#.#####.#.#####.#.#',
 '#.#...............#.#',
 '#.###.##.#.#.##.###.#',
 '#.....#.......#.....#',
 '###.#.#.##.##.#.#.###',
 '#...#...........#...#',
 '#.###.#.#####.#.###.#',
 '#.....#.......#.....#',
 '#.###.###.#.###.###.#',
 '#.........#.........#',
 '#####################'
]
type Point=[number,number]
const stride=23
const duration=105
const recharge=3
const captureRange=1.4
const droneStarts:Point[]=[[10,5],[19,9]]
const dirs: [Action,Point][]=[['left',[-1,0]],['right',[1,0]],['up',[0,-1]],['down',[0,1]]]
const same=(a:Point,b:Point)=>a[0]===b[0]&&a[1]===b[1]
const plus=(a:Point,b:Point):Point=>[a[0]+b[0],a[1]+b[1]]
const open=([x,y]:Point)=>mazeRows[y]?.[x]==='.'
const distance=(a:Point,b:Point)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])
const key=(p:Point)=>p.join(',')
function withinCapture(from:Point,to:Point){
  if(distance(from,to)>captureRange)return false
  const [dx,dy]=[to[0]-from[0],to[1]-from[1]]
  for(let i=1;i<8;i++){
    if(!open([Math.round(from[0]+dx*i/8),Math.round(from[1]+dy*i/8)]))return false
  }
  return true
}
export function mazePath(from:Point,to:Point):Point {
  const queue:{point:Point; first:Point}[]=[{point:from,first:from}]
  const seen=new Set([key(from)])
  for(let i=0;i<queue.length;i++){
    const {point,first}=queue[i]
    if(same(point,to))return first
    for(const [,d] of dirs){
      const next=plus(point,d),id=key(next)
      if(open(next)&&!seen.has(id)){seen.add(id);queue.push({point:next,first:i===0?next:first})}
    }
  }
  return from
}
export const mazeStart:Point=[1,13]
export const coreTiles:Point[]=[[2,13],[5,1],[15,1],[10,7],[19,13]]
export const patrols:{hero:Hero;name:string;route:Point[];speed:number}[]=[
  {hero:'cap',name:'Captain America',route:[[9,7],[13,7],[13,9],[7,9],[7,7]],speed:2.1},
  {hero:'wolverine',name:'Wolverine',route:[[17,3],[19,1],[19,7],[15,7],[19,11],[19,13]],speed:2.25},
  {hero:'torch',name:'Human Torch',route:[[1,1],[5,3],[1,5],[5,9],[1,11],[5,13]],speed:3}
]
interface Actor { at:Point; next:Point; progress:number }
const actor=(p:Point):Actor=>({at:p,next:p,progress:0})
const position=(a:Actor):Point=>[a.at[0]+(a.next[0]-a.at[0])*a.progress,a.at[1]+(a.next[1]-a.at[1])*a.progress]
function move(a:Actor, amount:number, choose:()=>Point){
  while(amount>0){
    if(same(a.at,a.next))a.next=choose()
    if(same(a.at,a.next))return
    const remaining=1-a.progress
    if(amount<remaining){a.progress+=amount;return}
    amount-=remaining
    a.at=a.next;a.progress=0
  }
}

function mazeFloor(c:CanvasRenderingContext2D,tileSize:number){
  const small=tileSize<20
  rect(c,'#171921',0,0,mazeRows[0].length*tileSize,mazeRows.length*tileSize)
  mazeRows.forEach((row,y)=>[...row].forEach((tile,x)=>{
    const px=x*tileSize,py=y*tileSize
    if(tile==='.') {
      rect(c,(x+y)%2?'#1b2028':'#181c23',px+1,py+1,tileSize-1,tileSize-1)
      if((x+y)%4===0)rect(c,'#293039',px+tileSize-5,py+tileSize-4,2,1)
      return
    }
    rect(c,'#292c3a',px,py,tileSize,tileSize)
    rect(c,'#414453',px,py,tileSize,2)
    rect(c,'#11151e',px,py+tileSize-3,tileSize,3)
    const mortar=Math.floor(tileSize/2)
    rect(c,'#1c202a',px,py+mortar,tileSize,1)
    rect(c,'#1c202a',px+(x%2?5:tileSize-6),py+2,1,mortar-2)
    rect(c,'#1c202a',px+(x%2?tileSize-6:5),py+mortar+1,1,tileSize-mortar-4)
    if(!small&&(x+4*y)%11===0&&open([x,y+1])){
      rect(c,'#734636',px+8,py+8,7,10)
      rect(c,'#db8650',px+10,py+9,3,4)
      rect(c,'#f6cd86',px+11,py+8,1,3)
    }
  }))
}
function coreSprite(c:CanvasRenderingContext2D,x:number,y:number,fill:number){
  rect(c,'#294c40',x-6,y-6,12,12)
  rect(c,'#101c1b',x-4,y-4,8,8)
  if(fill===1){
    rect(c,'#77dfaa',x-3,y-3,6,6)
    rect(c,'#d5ffba',x-1,y-1,2,2)
  }else{
    rect(c,'#57796a',x-4,y+2,Math.floor(8*fill),2)
  }
}
function droneSprite(c:CanvasRenderingContext2D,x:number,y:number,warning:boolean){
  rect(c,'#0c0d15',x-9,y-6,18,13)
  rect(c,'#62566a',x-8,y-4,16,8)
  rect(c,'#a491aa',x-5,y-6,10,2)
  rect(c,'#292034',x-6,y-2,12,5)
  rect(c,warning?'#ff9a74':'#df6571',x-3,y-1,6,2)
  rect(c,'#956e96',x-6,y+5,3,2)
  rect(c,'#956e96',x+3,y+5,3,2)
}
export function mazePreview(c:CanvasRenderingContext2D){
  c.save();c.translate(3,-36)
  mazeFloor(c,14)
  const [cx,cy]=[10.5*14,7.5*14]
  coreSprite(c,cx,cy,1)
  coreSprite(c,2.5*14,7.5*14,1)
  sprite(c,'doom',cx-28,cy+9,1.35)
  sprite(c,'cap',cx+43,cy+37,1)
  sprite(c,'wolverine',cx+98,cy-20,1)
  sprite(c,'torch',cx-98,cy-20,1)
  droneSprite(c,cx+82,cy+24,true)
  c.restore()
}
export const maze:GameInfo={
 slug:'capture-maze',title:'Doom’s Capture Maze',genre:'Maze chase',perk:'3 targets',
 description:'Trap three heroes in Doom’s castle-prison labyrinth while evading security drones.',
 objective:'Trap Captain America, Wolverine and Human Torch before time runs out. Green brackets mark a hero in range. Collect power cores for charges. Each core recharges in three seconds.',
 controls:'WASD or arrows to move. Space to capture a nearby hero.',
 guide:{
  touch:'Steer with the D-pad. Tap Capture when a hero has green brackets.',
  steps:[
   '<strong>Get a second charge.</strong> You have 105 seconds and three hearts. Move right from the S tile in the bottom-left corner to collect the first green core.',
   '<strong>Plan your turns.</strong> Doom keeps moving until he hits a wall. Tap a direction early to turn at the next opening, or press the opposite direction to reverse immediately.',
   '<strong>Intercept the patrols.</strong> Look for Human Torch on the left, Captain America in the center and Wolverine on the right. Wait at a junction for Human Torch to slow down between bursts.',
   '<strong>Time the trap.</strong> Get within about one tile with a clear path. Press Capture once when green brackets appear. A check mark on the portrait confirms the catch.',
   '<strong>Recover a missed trap.</strong> Each attempt spends one charge. You can carry four. Return to a used core after three seconds or find a fresh one. With zero charges, the targeting brackets disappear.',
   '<strong>Evade drones.</strong> A hit costs one heart and sends you back to S with about four seconds of protection. Your captures stay checked. Catch all three before time or hearts run out to record a clear time.'
  ]
 },
 actions:[['up','▲'],['left','◀'],['down','▼'],['right','▶'],['fire','Capture']],width:483,height:345,
 preview:mazePreview,
 create({input,finish,sound,reduced}){
  let player=actor(mazeStart),wish:Point=[0,0],heading:Point=[0,0],time=0,life=3,charges=1,safe=0
  let notice='',noticeTime=0,noticeColor='#dcffcf',ended=false
  let pulse:{center:Point;until:number;hit:boolean}|undefined
  const heroes=patrols.map(p=>({...p,actor:actor(p.route[0]),waypoint:1,captured:false}))
  const drones=droneStarts.map(actor)
  const cores=coreTiles.map(at=>({at,ready:0}))
  const atPixel=([x,y]:Point):Point=>[x*stride+stride/2,y*stride+stride/2]
  function tell(message:string,warning=false){
    notice=message;noticeTime=1.8;noticeColor=warning?'#ffbb9c':'#dcffcf'
  }
  function target(){
    const from=position(player)
    return heroes.filter(h=>!h.captured&&withinCapture(from,position(h.actor)))
      .sort((a,b)=>distance(position(a.actor),from)-distance(position(b.actor),from))[0]
  }
  function end(won:boolean,title:string){
    ended=true
    finish({won,title,score:won?time:undefined,details:[
      heroes.filter(h=>h.captured).length+' / 3 heroes captured',
      won?clock(time)+' clear time':clock(time)+' survived',
      life+' / 3 hearts remaining'
    ]})
  }
  return {
   step(dt){
    if(ended)return
    time+=dt;safe-=dt;noticeTime-=dt
    if(time>=duration){end(false,'Time expired');return}
    // Resolve a trap against the same positions used to draw its green brackets.
    if(input.pressed('fire')){
      if(charges>0){
        const nearby=target()
        charges--
        pulse={center:position(player),until:time+.3,hit:!!nearby}
        if(nearby){nearby.captured=true;sound('pick');tell(nearby.name+' captured')}
        else{tell('Missed trap · collect a power core',true);sound('hit')}
      }else tell('No charges · collect a power core',true)
      if(heroes.every(h=>h.captured)){end(true,'All heroes captured');return}
    }
    for(const [action,d] of dirs) if(input.pressed(action))wish=d
    // A reverse input can turn around immediately. Cross turns wait for a junction.
    if(player.progress>0&&wish[0]===-heading[0]&&wish[1]===-heading[1]){
      [player.at,player.next]=[player.next,player.at]
      player.progress=1-player.progress;heading=wish
    }
    move(player,dt*7,()=>{
      if(open(plus(player.at,wish)))heading=wish
      const next=plus(player.at,heading)
      return open(next)?next:player.at
    })
    for(const core of cores) if(time>=core.ready&&distance(position(player),core.at)<.24&&charges<4){
      core.ready=time+recharge;charges++;sound('pick');tell('Power core collected · +1 charge')
    }
    heroes.forEach(h=>{
      if(h.captured)return
      const speed=h.hero==='torch'?(time%2.8<.85?h.speed*2:.65):h.speed
      move(h.actor,dt*speed,()=>{
        if(same(h.actor.at,h.route[h.waypoint]))h.waypoint=(h.waypoint+1)%h.route.length
        return mazePath(h.actor.at,h.route[h.waypoint])
      })
    })
    for(const [i,drone] of drones.entries()){
      move(drone,dt*(i===0?2.35:2.15),()=>mazePath(drone.at,i===0?player.at:player.next))
      if(safe<=0&&distance(position(drone),position(player))<.58){
        life--;sound('hit')
        if(!life){end(false,'Security breach');return}
        safe=4.2;player=actor(mazeStart);heading=[0,0];wish=[0,0]
        drones.splice(0,drones.length,...droneStarts.map(actor))
        tell('Drone hit · returned to the safe tile',true)
        break
      }
    }
   },
   hud(){
    const seconds=Math.max(0,Math.ceil(duration-time))
    return hearts(life)+'<span'+(seconds<=15?' class="maze-warning"':'')+'>'+seconds+'s</span><span class="'+(charges===0?'maze-warning':target()?'maze-ready':'')+'">CHARGES × '+charges+'</span>'+
      heroes.map(h=>'<span class="portrait '+(h.captured?'captured':'')+'" aria-label="'+h.name+(h.captured?' captured':' free')+'" title="'+h.name+(h.captured?' captured':' free')+'"><canvas width="20" height="20" data-portrait="'+h.hero+'"></canvas>'+(h.captured?'✓':'')+'</span>').join('')
   },
   draw(c,defeatProgress){
    mazeFloor(c,stride)
    const [sx,sy]=atPixel(mazeStart)
    rect(c,'#296351',sx-10,sy-10,20,20)
    rect(c,'#19352e',sx-8,sy-8,16,16)
    label(c,'S',sx,sy+4,'#b4ebbd',11,'center')
    cores.forEach(({at,ready})=>{
      const [x,y]=atPixel(at)
      coreSprite(c,x,y,clamp(1-(ready-time)/recharge,0,1))
    })
    const selected=charges>0?target():undefined
    for(const h of heroes)if(!h.captured){
      const [x,y]=atPixel(position(h.actor))
      if(h.hero==='torch'&&time%2.8<.85){
        const dx=h.actor.next[0]-h.actor.at[0],dy=h.actor.next[1]-h.actor.at[1]
        rect(c,'#8c4130',x-dx*12-3,y-dy*12+3,6,4)
        if(!reduced)rect(c,'#be6640',x-dx*16-1,y-dy*16+3,3,2)
      }
      sprite(c,h.hero,x,y+9,1,h.actor.progress>.5?1:0,h.actor.next[0]<h.actor.at[0]?-1:1)
      if(h===selected)for(const dx of [-10,7]) for(const dy of [-11,9]){
        rect(c,'#a0ffb5',x+dx,y+dy,4,2)
      }
    }
    for(const drone of drones){
      const [x,y]=atPixel(position(drone));droneSprite(c,x,y,distance(position(drone),position(player))<3)
    }
    const [x,y]=atPixel(position(player))
    const facing=heading[0]===-1?-1:1
    if(defeatProgress!==undefined)defeatedSprite(c,'doom',x,y+9,1,defeatProgress,facing)
    else{
      if(safe>0){c.strokeStyle='#a8f9bb';c.strokeRect(x-9,y-9,18,18)}
      sprite(c,'doom',x,y+9,1,player.progress>.5?1:0,facing)
    }
    if(pulse&&pulse.until>time){
      const [px,py]=atPixel(pulse.center)
      const radius=reduced?15:10+18*clamp(1-(pulse.until-time)/.3,0,1)
      c.strokeStyle=pulse.hit?'#a0ffb5':'#e6ab78'
      c.beginPath();c.moveTo(px,py-radius);c.lineTo(px+radius,py);c.lineTo(px,py+radius);c.lineTo(px-radius,py);c.closePath();c.stroke()
    }
    if(noticeTime>0){rect(c,'#090e13',72,3,339,17);label(c,notice,241,15,noticeColor,11,'center')}
   }
  }
 }
}
