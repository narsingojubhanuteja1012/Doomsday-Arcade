import { clamp, clock, label, meter, rect, type GameInfo } from './core'
import { defeatedSprite, rooftops, sprite } from './art'

const W=480,H=270
type Platform={a:number;b:number;y:number;upper?:boolean}
export const roofs:Platform[]=[
 {a:0,b:310,y:218},{a:420,b:1040,y:218},{a:1115,b:1590,y:215},{a:1675,b:2080,y:217},
 {a:2080,b:3900,y:222},{a:2330,b:2700,y:166,upper:true},{a:2732,b:3200,y:155,upper:true},{a:3235,b:3900,y:162,upper:true},
 {a:3900,b:4450,y:222},{a:4528,b:4920,y:216},{a:5000,b:5660,y:216},{a:5915,b:6300,y:211}
]
const anchors=[
 {x:386,y:77},{x:1086,y:74},{x:1638,y:71},{x:2295,y:44},{x:2660,y:39},{x:2930,y:36},
 {x:3195,y:36},{x:3510,y:49},{x:4494,y:67},{x:4965,y:63},{x:5805,y:27}
]
type Obstacle={x:number; roof:number; kind:'crate'|'sign'}
const obstacles:Obstacle[]=[
 {x:690,roof:1,kind:'crate'}, {x:855,roof:1,kind:'sign'}, {x:1350,roof:2,kind:'sign'},
 {x:1925,roof:3,kind:'crate'}, {x:2560,roof:5,kind:'crate'}, {x:2845,roof:4,kind:'sign'},
 {x:3050,roof:6,kind:'sign'}, {x:3500,roof:4,kind:'crate'}, {x:3650,roof:7,kind:'crate'},
 {x:4160,roof:8,kind:'crate'}, {x:4770,roof:9,kind:'sign'}, {x:5260,roof:10,kind:'crate'},
 {x:5455,roof:10,kind:'sign'}
]
const lowerRoofs=roofs.filter(r=>!r.upper)
const gapEdges=lowerRoofs.filter((roof,i)=>i+1<lowerRoofs.length&&lowerRoofs[i+1].a-roof.b>=70)
const landings=lowerRoofs.filter((roof,i)=>i>0&&roof.a-lowerRoofs[i-1].b>=70)
function obstacleBox(o:Obstacle){
 const floor=roofs[o.roof].y
 return o.kind==='crate'?{top:floor-20,bottom:floor,half:11}:{top:floor-54,bottom:floor-23,half:14}
}
function drawObstacle(c:CanvasRenderingContext2D,o:Obstacle,cam:number,cleared:boolean){
 const x=o.x-cam,{top,bottom,half}=obstacleBox(o)
 if(o.kind==='crate'){
  rect(c,'#171b27',x-half-2,top-2,half*2+4,bottom-top+2)
  rect(c,'#8e573e',x-half,top,half*2,bottom-top)
  rect(c,'#e5a06b',x-half,top,half*2,3)
  for(let i=0;i<4;i++)rect(c,'#e0a562',x-half+3+i*4,top+4+i*3,4,3)
  rect(c,'#2e2831',x-half,bottom-4,half*2,2)
 }else{
  rect(c,'#705c6d',x-half+3,top-18,2,18)
  rect(c,'#705c6d',x+half-5,top-18,2,18)
  rect(c,'#232335',x-half-2,top-1,half*2+4,bottom-top+1)
  rect(c,'#8c6d8a',x-half,top,half*2,bottom-top)
  rect(c,'#e4a885',x-half,bottom-4,half*2,3)
  label(c,'▼',x,bottom-10,'#ffe7c5',10,'center')
 }
 if(!cleared)label(c,o.kind==='crate'?'JUMP':'DUCK',x,top-(o.kind==='sign'?20:7),'#ffdb9f',9,'center')
}
const checkpoints=[
 {x:54,y:218},{x:443,y:218},{x:1145,y:215},{x:1720,y:217},{x:2120,y:222},
 {x:3170,y:222},{x:3950,y:222},{x:4570,y:216},{x:5050,y:216},{x:5520,y:216}
]
const portal=6210
const bridgeLaunch=2205
const impactStart=.92, impactEnd=1.23
const debrisTop=190, debrisBottom=223
export const runner:GameInfo={
 slug:'spider-man-escape',title:'Spider-Man: Escape from Doom',genre:'Rooftop runner',perk:'2 bridge routes',
 description:'Jump crates, duck hanging signs, and web-swing across gaps to outrun Doom.',
 objective:'Reach the extraction portal before Doom closes in. Jump over crates, duck under hanging signs, and use web anchors to cross the wider gaps.',
 controls:'Space to jump. Press and hold Space again in the air to swing. Hold Down or S to duck.',
 guide:{
  touch:'Tap Jump / Web to jump. Lift your finger, then press and hold it again while airborne to swing. Release to launch. Hold Duck until you pass a hanging sign.',
  steps:[
   '<strong>First gap.</strong> Spider-Man runs automatically. The gold stripe on the roof marks your takeoff point. Tap Jump there and release. While airborne, press again and hold when the diamond ahead turns gold.',
   '<strong>Release the web.</strong> Keep holding as you swing under the diamond. Release just after passing it to fly forward. If the web fails to appear, check that you lifted your finger or released Space between presses.',
   '<strong>Read the obstacles.</strong> Jump just before a wooden crate. Hold Duck before an overhead sign and stay low until you clear its far edge.',
   '<strong>Watch Doom’s warnings.</strong> A thin green line signals a beam. Duck until it disappears. An orange zone labeled DEBRIS marks the impact area. Jump over it as you approach.',
   '<strong>Choose a bridge route.</strong> Keep running on the lower deck for the easier path. For the faster upper deck, jump at the Storm Bridge gold stripe, wait until near the top of your jump, then hold the web through the upswing. Jump the short gaps between upper roofs.',
   '<strong>Read the HUD.</strong> The percentage shows distance traveled. The DOOM bar shows how close Doom is. Crates and signs add 16 percentage points, attacks add 23 and falls add 26. Clean running slowly drains the bar. A full bar ends the chase.',
   '<strong>Reach extraction.</strong> A fall returns you to your last rooftop checkpoint. At the final wide gap, jump at gold and hold the web through the long arc. Land on the last roof and run into the purple portal to save your escape time.'
  ]
 },
 actions:[['duck','Duck'],['fire','Jump / Web']],width:W,height:H,
 create({input,finish,sound,reduced}){
  let x=54,y=218,vx=72,vy=0,t=0,chase=.13,grounded=true,invulnerable=0,falls=0,hits=0
  let rope:{x:number;y:number;radius:number;angle:number}|null=null
  let hazard:{kind:'beam'|'debris';x:number;age:number;hit:boolean}|null=null
  let checkpoint=checkpoints[0],nextHazard=9,upperTime=0
  let ducking=false, obstacleWarning=0, ended=false
  const contacted=new Set<Obstacle>()
  const highlight=()=>anchors.find(a=>a.x>x+12&&a.x-x<196&&y-a.y>26&&Math.hypot(a.x-x,a.y-y)<245)
  const section=()=>x<2080?'ROOFTOP TOWERS':x<3900?'STORM BRIDGE':x<5520?'DOOM DISTRICT':'EXTRACTION'
  function caught(){
    if(chase>=1){ended=true;finish({won:false,title:'Doom caught up',details:[clock(t)+' survived',falls+' falls · '+hits+' hits']});return true}
    return false
  }
  function hit(cost:number){
    chase+=cost;hits++;invulnerable=1.5;sound('hit')
    return caught()
  }
  function release(){
    if(!rope)return
    const {angle,radius}=rope
    vx=clamp(Math.cos(angle)*radius*1.92,100,233)
    vy=clamp(-Math.sin(angle)*radius*1.92,-248,32)
    rope=null
  }
  return {
   step(dt){
    if(ended)return
    t+=dt;invulnerable-=dt;obstacleWarning-=dt
    const floor=roofs.find(r=>x>=r.a&&x<=r.b&&Math.abs(y-r.y)<1)
    if(grounded&&floor?.upper)upperTime+=dt
    if(input.pressed('fire')){
      if(grounded){vy=-174;grounded=false;sound('fire')}
      else if(!rope){
        const a=highlight()
        if(a){const dx=x-a.x,dy=y-a.y;rope={...a,radius:Math.hypot(dx,dy),angle:Math.atan2(dx,dy)};sound('pick')}
      }
    }
    if(rope&&!input.down('fire'))release()
    const previousY=y
    if(rope){
      rope.angle+=dt*1.92
      x=rope.x+Math.sin(rope.angle)*rope.radius
      y=rope.y+Math.cos(rope.angle)*rope.radius
      if(rope.angle>.86)release()
    }else{
      const runSpeed=floor?.upper?103:72
      vx+=(runSpeed-vx)*Math.min(1,dt*(grounded?3.7:1.6))
      x+=vx*dt
      if(grounded&&!roofs.some(r=>x>=r.a&&x<=r.b&&Math.abs(y-r.y)<1))grounded=false
      if(!grounded){vy+=377*dt;y+=vy*dt}
    }
    if(y>=previousY)for(const r of roofs){
      if(x>=r.a&&x<=r.b&&previousY<=r.y+.1&&y>=r.y){
        y=r.y;vy=0;grounded=true;rope=null;break
      }
    }
    ducking=grounded&&input.down('duck')
    // Register checkpoints only after reaching a roof, including the upper bridge.
    if(grounded)for(const cp of checkpoints)if(x>=cp.x&&cp.x>checkpoint.x&&y<=cp.y)checkpoint=cp
    if(y>H+25){
      x=checkpoint.x;y=checkpoint.y;vx=72;vy=0;rope=null;grounded=true
      contacted.clear()
      falls++;chase+=.26;invulnerable=1.5;hazard=null;nextHazard=t+3;sound('hit')
      if(caught())return
    }
    const bodyHeight=ducking?18:33
    for(const obstacle of obstacles){
      const {top,bottom,half}=obstacleBox(obstacle)
      if(!contacted.has(obstacle)&&Math.abs(x-obstacle.x)<half+6&&y-bodyHeight<bottom-1&&y>top+2){
        contacted.add(obstacle)
        if(invulnerable<=0){
          obstacleWarning=1.2
          if(hit(.16))return
        }
      }
    }
    const underBridge=x>=2330&&x<3900&&y>175
    if(t>=nextHazard&&x>550&&x<5520&&!underBridge){
      const kind=Math.floor(t)%2?'beam':'debris'
      const target=x+(kind==='beam'?102:142)
      const nearRequiredJump=gapEdges.some(r=>Math.abs(target-r.b)<125)||landings.some(r=>Math.abs(target-r.a)<85)
      if(nearRequiredJump||obstacles.some(o=>Math.abs(target-o.x)<80)){
        nextHazard=t+1.3
      }else{
        hazard={kind,x:target,age:0,hit:false}
        nextHazard=t+5.3
      }
    }
    if(hazard){
      hazard.age+=dt
      const active=hazard.age>=impactStart&&hazard.age<impactEnd
      const contact=hazard.kind==='beam'
        ?Math.abs(x-hazard.x)<65&&y-bodyHeight<197&&y>190
        :Math.abs(x-hazard.x)<25&&y-bodyHeight<debrisBottom&&y>debrisTop
      if(active&&contact&&!hazard.hit&&invulnerable<=0){
        hazard.hit=true
        if(hit(.23))return
      }
      if(hazard.age>=impactEnd)hazard=null
    }
    chase=Math.max(.08,chase-dt*(grounded?.006:.008))
    if(Math.abs(x-portal)<19&&y>143&&y-bodyHeight<211){
      ended=true
      finish({won:true,title:'Extraction complete',score:t,details:[clock(t)+' escape time',upperTime>=2?'Storm Bridge upper route':'Storm Bridge lower route',falls+' falls · '+hits+' hits']})
    }
   },
   hud(){return '<span>'+section()+'</span><span>DOOM '+meter(chase,'Doom chase meter')+'</span><span>'+Math.min(100,Math.floor(x/portal*100))+'%</span><span>'+clock(t)+'</span>'},
   draw(c,defeatProgress){
    const cam=Math.max(0,x-119)
    rooftops(c,W,H,cam)
    for(const r of roofs){
      if(r.b<cam||r.a>cam+W)continue
      const left=Math.max(r.a-cam,0),right=Math.min(r.b-cam,W),depth=r.upper?9:H-r.y
      rect(c,r.upper?'#333047':'#202336',left,r.y,right-left,depth)
      rect(c,r.upper?'#bd8d98':'#9d7687',left,r.y,right-left,3)
      for(let i=Math.max(0,Math.ceil((cam-r.a)/22));r.a+i*22<r.b&&r.a+i*22<cam+W;i++){
        rect(c,'#5a455b',r.a+i*22-cam,r.y+6,15,2)
        if(!r.upper)rect(c,'#594158',r.a+i*22-cam,r.y+17,5,8)
      }
    }
    for(const o of obstacles)if(o.x>=cam-30&&o.x<=cam+W+30)drawObstacle(c,o,cam,x>o.x+18)
    for(const gap of gapEdges)if(gap.b>cam&&gap.b-27<cam+W)rect(c,'#f0bc74',gap.b-27-cam,gap.y-5,27,3)
    if(bridgeLaunch+22>cam&&bridgeLaunch<cam+W)rect(c,'#f0bc74',bridgeLaunch-cam,217,22,3)
    const marked=highlight()
    for(const a of anchors)if(a.x>cam-10&&a.x<cam+W+10){
      const px=a.x-cam
      rect(c,'#42394e',px-2,a.y-18,4,18)
      c.strokeStyle=a===marked?'#fff4ad':'#c4b7ad';c.lineWidth=2;c.beginPath()
      c.moveTo(px,a.y-7);c.lineTo(px+7,a.y);c.lineTo(px,a.y+7);c.lineTo(px-7,a.y);c.closePath();c.stroke()
      rect(c,a===marked?'#ffdf85':'#b38b92',px-2,a.y-2,4,4)
    }
    if(hazard){
      const hx=hazard.x-cam,active=hazard.age>=impactStart
      if(hazard.kind==='beam'){
        rect(c,active?'#a2ffad':'#82d889',hx-58,190,116,active?7:2)
        if(!active)label(c,'BEAM',hx,184,'#cbffd0',9,'center')
      }else{
        rect(c,active?'#ec7d61':'#a66855',hx-19,debrisTop,38,debrisBottom-debrisTop)
        for(let i=-16;i<17;i+=8)rect(c,active?'#ffcf8f':'#ffc278',hx+i,214,4,4)
        if(!active)label(c,'DEBRIS',hx,debrisTop-7,'#ffcc9a',9,'center')
      }
    }
    if(rope&&defeatProgress===undefined){
      c.strokeStyle='#fff2dc';c.lineWidth=2;c.beginPath();c.moveTo(x-cam,y-21);c.lineTo(rope.x-cam,rope.y);c.stroke()
    }
    const px=x-cam
    const doomX=px-130+chase*91
    sprite(c,'doom',doomX,Math.min(y+1,220),2,Math.floor(t*7)%2)
    if(defeatProgress!==undefined)defeatedSprite(c,'spider',px,y,2,defeatProgress)
    else sprite(c,'spider',px,y,2,grounded&&!reduced?Math.floor(t*12)%2:1,1,rope?'swing':ducking?'duck':'normal')
    if(portal-cam<W+30){
      rect(c,'#483369',portal-cam-13,143,26,68);rect(c,'#9b7df2',portal-cam-10,147,20,62)
      rect(c,'#ddbcfb',portal-cam-6,150,12,57);label(c,'EXTRACT',portal-cam,137,'#f0d6ff',9,'center')
    }
    const message=obstacleWarning>0?'OBSTACLE HIT · DOOM IS CLOSER':x<283&&grounded?'JUMP AT THE GOLD STRIPE':x<310&&grounded?'JUMP NOW':x<421&&!rope&&x<386?'PRESS AGAIN AND HOLD TO WEB':x<431?'HOLD WEB · RELEASE PAST ANCHOR':x>=565&&x<690?'JUMP OVER THE CRATE':x>=745&&x<855?'HOLD DUCK UNDER THE SIGN':x>2110&&x<2295?'UPPER ROUTE · JUMP AT GOLD, WEB AT THE TOP':x>5500&&x<5880?'FINAL SWING · HOLD THROUGH THE ARC':''
    if(message){rect(c,'#131726',12,12,message.length*6.2+16,19);label(c,message,20,25,'#f7d9b7',10)}
  }
  }
 }
}
