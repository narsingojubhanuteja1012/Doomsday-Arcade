import './style.css'
import { castle, preview, sprite, wordmark, type Hero } from './art'
import { playResultSound, type SoundEffect } from './audio'
import { clock, getBest, readStore, saveStore, type Action, type Game, type GameInfo, type Result } from './core'
import { games } from './catalog'
import { arcadeStory, chapters, moviePremise, type Chapter } from './story'

const app=document.querySelector<HTMLDivElement>('#app')!
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const icon=(name:'sound'|'mute'|'arrow'|'play'|'pause')=>{
  const paths={
    sound:'M3 9h4l5-4v14l-5-4H3z M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
    mute:'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',
    arrow:'M4 12h15m-6-6 6 6-6 6',
    play:'M8 4l13 8-13 8z',
    pause:'M9 5v14m6-14v14'
  }
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="square" stroke-linejoin="miter"><path d="'+paths[name]+'"/></svg>'
}
let muted=readStore('muted')==='true'
let audio:AudioContext|undefined
let stopJingle:(()=>void)|undefined
function sound(kind:SoundEffect){
  if(muted||!audio||audio.state!=='running')return
  const ac=audio, osc=ac.createOscillator(),gain=ac.createGain(),now=ac.currentTime
  const frequencies={hit:[130,69],fire:[455,170],pick:[390,675]}
  const [from,to]=frequencies[kind],length=.075
  osc.type=kind==='hit'?'triangle':'square'
  osc.frequency.setValueAtTime(from,now);osc.frequency.exponentialRampToValueAtTime(to,now+length)
  gain.gain.setValueAtTime(kind==='fire'?.018:.036,now);gain.gain.exponentialRampToValueAtTime(.001,now+length)
  osc.connect(gain);gain.connect(ac.destination);osc.start();osc.stop(now+length)
  osc.onended=()=>{osc.disconnect();gain.disconnect()}
}
function enableAudio(){
  if(muted||typeof AudioContext==='undefined')return
  audio??=new AudioContext()
  if(audio.state==='suspended')void audio.resume().catch(()=>{})
}
function soundButton(){
  return '<button class="sound" type="button" aria-label="Mute sound" aria-pressed="'+muted+'">'+icon(muted?'mute':'sound')+'</button>'
}
function header(onHome:boolean){
  return '<header class="top'+(onHome?'':' game-top')+'"><div class="shell top-inner"><a class="brand" href="/" data-route><img src="/arcade-icon.svg" width="28" height="28" alt="">'+
    '<b>DOOMSDAY <em>ARCADE</em></b></a><div class="top-end">'+(onHome?'<a class="nav-games" href="#games">THE GAMES</a><a class="nav-guide" href="#how-to-play">HOW TO PLAY</a>'+soundButton():'<a class="nav-games" href="/" data-route>THE ARCADE</a>')+
    '</div></div></header>'
}
function bindSound(){
  const button=app.querySelector<HTMLButtonElement>('.sound')!
  button.onclick=()=>{
    muted=!muted;saveStore('muted',String(muted));button.setAttribute('aria-pressed',String(muted));button.innerHTML=icon(muted?'mute':'sound')
    if(muted)stopJingle?.()
    enableAudio();sound('pick')
  }
}
const footer=`<footer class="footer"><div class="shell foot-inner">
  <span class="foot-brand"><i></i> CASTLE DOOM ARCADE</span>
  <div class="foot-developer">
    <span class="credit">Developed by <strong>Narsingoju Bhanu Teja</strong></span>
    <nav class="foot-profiles" aria-label="Developer profiles">
      <a href="https://www.linkedin.com/in/narsingoju-bhanu-teja-0571a6453/" target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.06 2.06 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065m1.782 13.019H3.555V9h3.564zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0z"/></svg>
        <span>LinkedIn</span>
      </a>
      <a href="https://github.com/narsingojubhanuteja1012" target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.043-1.61-4.043-1.61-.546-1.387-1.333-1.757-1.333-1.757-1.09-.744.083-.729.083-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.418-1.305.762-1.605-2.665-.3-5.466-1.334-5.466-5.93 0-1.31.468-2.381 1.235-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23a11.52 11.52 0 0 1 3.003-.404c1.02.005 2.045.138 3.003.404 2.292-1.552 3.298-1.23 3.298-1.23.653 1.653.242 2.874.118 3.176.77.84 1.233 1.911 1.233 3.221 0 4.61-2.805 5.625-5.476 5.921.429.372.823 1.102.823 2.222 0 1.606-.015 2.898-.015 3.293 0 .322.216.694.825.576C20.565 22.09 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>
        <span>GitHub</span>
      </a>
    </nav>
  </div>
  <span>Unofficial fan project · Inspired by Avengers: Doomsday</span>
</div></footer>`
const url=(game:GameInfo)=>'/games/'+game.slug
let cleanup:(()=>void)|undefined
const sourceLink=(source:Chapter['source'])=>'<a class="source-link" href="'+source.href+'" target="_blank" rel="noopener noreferrer">'+source.label+' <span aria-hidden="true">↗</span></a>'

function storySection(){
  return '<section class="story" id="story" tabindex="-1" aria-labelledby="story-title">'+
    '<div class="section-head"><h2 id="story-title"><i aria-hidden="true"></i>THE DOOMSDAY STORY</h2></div>'+
    '<div class="story-intro"><article class="story-prologue"><canvas class="story-castle" width="640" height="220" aria-hidden="true"></canvas><p class="story-label">ARCADE STORY · FAN FICTION</p>'+
    '<h3>'+arcadeStory.title+'</h3>'+arcadeStory.paragraphs.map(p=>'<p>'+p+'</p>').join('')+
    sourceLink(arcadeStory.inspiration)+'</article><aside class="story-context"><h3>Official movie premise</h3>'+
    '<p>'+moviePremise.text+'</p>'+sourceLink(moviePremise.source)+'</aside></div>'+
    '<ol class="story-chapters">'+games.map(g=>{
      const chapter=chapters[g.slug]
      return '<li><a href="'+url(g)+'#mission-story" data-route data-chapter="'+g.slug+'"><span>'+g.title+'</span><strong>'+chapter.title+'</strong><p>'+chapter.brief+'</p>'+icon('arrow')+'</a></li>'
    }).join('')+'</ol></section>'
}

function missionStory(chapter:Chapter){
  return '<details class="guide mission-story" id="mission-story"><summary>Story &amp; fan theory</summary>'+
    '<div class="guide-content story-dossier"><h2>'+chapter.title+'</h2>'+
    '<div class="dossier-grid"><section class="dossier-theory"><h3>Published fan theory</h3><p>'+chapter.theory+'</p>'+sourceLink(chapter.source)+'</section>'+
    '<section><h3>Arcade adaptation</h3><p>'+chapter.adaptation+'</p></section></div>'+
    '<div class="dossier-actions"><button class="outline guide-return" type="button">Back to game</button><a class="back" href="/#story" data-route>Full arcade story</a></div>'+
    '</div></details>'
}

function guide(info:GameInfo,single=false){
  return '<details class="guide'+(single?' game-guide':'')+'"><summary>'+(single?'How to play':info.title)+'</summary>'+
    '<div class="guide-content"><p>'+info.objective+'</p><dl><dt>Keyboard</dt><dd>'+info.controls+'</dd>'+
    '<dt>Touch</dt><dd>'+info.guide.touch+'</dd></dl><ol>'+info.guide.steps.map(step=>'<li>'+step+'</li>').join('')+'</ol>'+
    (single?'<p class="guide-pause">Use Esc or the Pause button to pause.</p><button class="outline guide-return" type="button">Back to game</button>':'')+
    '</div></details>'
}

function home(){
  document.title='Doomsday Arcade'
  app.innerHTML=header(true)+'<main class="shell home"><section class="hero" aria-labelledby="hero-title">'+
    '<canvas class="hero-scene" width="640" height="220" aria-hidden="true"></canvas><div class="hero-shade"></div>'+
    '<div class="hero-content"><p class="status"><i></i> CASTLE DOOM <span>//</span> LATVERIA</p>'+
    '<h1 id="hero-title"><span class="sr">Doomsday Arcade</span><canvas class="hero-word" data-word="DOOMSDAY" width="188" height="28" aria-hidden="true"></canvas><canvas class="hero-word arcade-word" data-word="ARCADE" width="140" height="28" aria-hidden="true"></canvas></h1>'+
    '<p class="intro">Four retro challenges. One castle to conquer.</p><div class="hero-links"><a class="primary hero-action" href="#games">'+icon('play')+' SELECT A GAME</a><a class="outline hero-action" href="#story">READ THE STORY</a></div></div></section>'+
    '<section class="catalog" id="games" aria-labelledby="games-title"><div class="section-head"><h2 id="games-title">SELECT YOUR GAME</h2><span><i></i> 4 GAMES</span></div>'+
    '<div class="cards">'+games.map((g,i)=>'<article class="card"><div class="card-preview"><canvas width="300" height="132" data-preview="'+i+'" aria-hidden="true"></canvas></div>'+
    '<div class="card-info"><div class="card-meta">'+g.genre+'<span>'+g.perk+'</span></div><h3>'+g.title+'</h3><p>'+g.description+'</p>'+
    '<a class="play-link" href="'+url(g)+'" data-route aria-label="Play '+g.title+'">'+icon('play')+' PLAY '+icon('arrow')+'</a></div></article>').join('')+
    '</div></section>'+storySection()+'<section class="guides" id="how-to-play" aria-labelledby="guides-title">'+
    '<div class="section-head"><h2 id="guides-title">HOW TO PLAY</h2></div><div class="guide-grid">'+games.map(g=>guide(g)).join('')+'</div></section></main>'+footer
  const heroScene=app.querySelector<HTMLCanvasElement>('.hero-scene')!
  const storyScene=app.querySelector<HTMLCanvasElement>('.story-castle')!
  const drawCastle=(seconds:number)=>castle(heroScene.getContext('2d')!,heroScene.width,heroScene.height,0,seconds)
  drawCastle(0)
  castle(storyScene.getContext('2d')!,storyScene.width,storyScene.height)
  const words=app.querySelectorAll<HTMLCanvasElement>('[data-word]')
  function drawTitle(shift=0){
    words.forEach((canvas,i)=>{
      const ctx=canvas.getContext('2d')!
      ctx.clearRect(0,0,canvas.width,canvas.height)
      wordmark(ctx,canvas.dataset.word!,i?'#8fe4a6':'#f1efdc',4)
      if(!shift)return
      const offset=i?-shift:shift
      const row=offset>0?8:16
      // Move a single pixel row of the lettering and leave a split-color edge.
      ctx.save()
      ctx.beginPath()
      ctx.rect(0,row,canvas.width,4)
      ctx.clip()
      ctx.clearRect(0,row,canvas.width,4)
      ctx.translate(offset,0)
      wordmark(ctx,canvas.dataset.word!,offset>0?'#ff5966':'#52efff',4)
      ctx.translate(-Math.sign(offset),0)
      wordmark(ctx,canvas.dataset.word!,i?'#8fe4a6':'#f1efdc',4)
      ctx.restore()
    })
  }
  drawTitle()
  let visible=false
  let timer:number|undefined
  function updateLights(){
    window.clearInterval(timer)
    drawTitle()
    if(reduce.matches)drawCastle(0)
    else if(visible&&!document.hidden){
      let tick=0
      timer=window.setInterval(()=>{
        drawCastle(performance.now()/1000)
        tick=(tick+1)%48
        if(tick===12)drawTitle(4)
        if(tick===13)drawTitle(-3)
        if(tick===14)drawTitle()
      },125)
    }
  }
  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting
    updateLights()
  })
  observer.observe(heroScene)
  reduce.addEventListener('change',updateLights)
  document.addEventListener('visibilitychange',updateLights)
  cleanup=()=>{
    visible=false
    observer.disconnect()
    window.clearInterval(timer)
    reduce.removeEventListener('change',updateLights)
    document.removeEventListener('visibilitychange',updateLights)
  }
  app.querySelectorAll<HTMLCanvasElement>('[data-preview]').forEach((canvas,i)=>{
    const ctx=canvas.getContext('2d')!
    if(games[i].preview)games[i].preview!(ctx)
    else preview(ctx,i)
  })
  bindSound()
}

const keys:Record<string,Action>={
 ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',
 Space:'fire',KeyE:'use',KeyM:'map'
}
function gamePage(info:GameInfo,moveFocus:boolean){
  document.title=info.title+' | Doomsday Arcade'
  const directions=new Set<Action>(['up','down','left','right'])
  const leftActions=info.actions.filter(([action])=>directions.has(action)||action==='duck')
  const rightActions=info.actions.filter(action=>!leftActions.includes(action))
  const buttons=(actions:GameInfo['actions'])=>actions.map(([a,title])=>'<button type="button" data-action="'+a+'" aria-label="'+(directions.has(a)?'Move '+a:title)+'">'+title+'</button>').join('')
  app.innerHTML=header(false)+'<main class="shell game-page" style="--ratio:'+info.width/info.height+'">'+
    '<div class="game-title"><div><div class="game-eyebrow"><a class="back" href="/" data-route>← BACK TO ARCADE</a><span>'+info.genre+'</span></div><h1 tabindex="-1">'+info.title+'</h1></div>'+
    '<div class="game-tools"><button type="button" class="outline pause" aria-label="Pause" disabled>'+icon('pause')+'<span>Pause</span></button>'+soundButton()+'</div></div>'+
    '<div class="cabinet"><div class="screen"><canvas class="game-canvas" width="'+info.width+'" height="'+info.height+'" tabindex="-1" aria-label="'+info.title+' gameplay"></canvas></div>'+
    '<div class="hud" aria-label="Game status"></div>'+
    '<div class="touch" role="group" aria-label="Touch controls"><div class="movement'+(leftActions.length===4?' dpad':'')+'" role="group" aria-label="Movement">'+buttons(leftActions)+'</div><div class="actions" role="group" aria-label="Game actions">'+buttons(rightActions)+'</div></div><div class="overlay"></div></div>'+
    guide(info,true)+missionStory(chapters[info.slug])+'</main>'+footer
  bindSound()
  const gameTitle=app.querySelector<HTMLDivElement>('.game-title')!
  const canvas=app.querySelector<HTMLCanvasElement>('.game-canvas')!
  const ctx=canvas.getContext('2d')!
  ctx.imageSmoothingEnabled=false
  const overlay=app.querySelector<HTMLDivElement>('.overlay')!, hud=app.querySelector<HTMLDivElement>('.hud')!
  const pauseButton=app.querySelector<HTMLButtonElement>('.pause')!
  const touch=app.querySelector<HTMLDivElement>('.touch')!
  const movement=touch.querySelector<HTMLDivElement>('.movement')!
  const touchButtons=[...touch.querySelectorAll<HTMLButtonElement>('button')]
  const gameGuide=app.querySelector<HTMLDetailsElement>('.game-guide')!
  const dossier=app.querySelector<HTMLDetailsElement>('.mission-story')!
  function openDetails(details:HTMLDetailsElement){
    details.open=true
    details.querySelector('summary')?.focus()
  }
  const keyMap=new Map<string,Action>(), edges=new Set<Action>()
  const pointers=new Map<number,{action:Action|undefined; steering:boolean}>()
  const allowed=new Set(info.actions.map(([a])=>a))
  let state:'start'|'playing'|'paused'|'defeat'|'result'='start', game:Game, result:Result|undefined, option=0
  let frame=0,last=0,hudTime=0,newBest=false
  const down=(a:Action)=>[...keyMap.values()].includes(a)||[...pointers.values()].some(pointer=>pointer.action===a)
  const syncTouch=()=>touchButtons.forEach(button=>button.classList.toggle('held',down(button.dataset.action as Action)))
  const clear=()=>{keyMap.clear();pointers.clear();edges.clear();syncTouch()}
  function updateHUD(){
    const html=game.hud()
    if(hud.dataset.current===html)return
    hud.dataset.current=html;hud.innerHTML=html
    hud.querySelectorAll<HTMLCanvasElement>('[data-portrait]').forEach(p=>sprite(p.getContext('2d')!,p.dataset.portrait as Hero,10,20,1))
  }
  function draw(){
    game.draw(ctx);updateHUD()
  }
  function stopLoop(){cancelAnimationFrame(frame);frame=0;last=0}
  const pointsRecord=info.record==='points'
  const recordKey=info.recordId??(pointsRecord?'points:'+info.slug:info.slug)
  function showResult(focus=true){
    state='result';stopLoop();updateHUD();renderOverlay(focus)
  }
  function finish(value:Result){
    if(state!=='playing')return
    result=value;clear();stopLoop()
    if(value.score!==undefined&&(value.won||pointsRecord)){
      const best=getBest(recordKey)
      newBest=best===null||(pointsRecord?value.score>best:value.score<best)
      if(newBest)saveStore('best:'+recordKey,String(value.score))
    }
    stopJingle?.()
    if(!muted&&audio?.state==='running')stopJingle=playResultSound(audio,value.won)
    if(value.won||reduce.matches||document.hidden){
      game.draw(ctx,value.won?undefined:1);showResult(!document.hidden)
      return
    }
    state='defeat';renderOverlay(false);updateHUD();game.draw(ctx,0)
    let started:number|undefined
    function animate(now:number){
      if(state!=='defeat')return
      started??=now
      const progress=Math.min(1,(now-started)/780)
      game.draw(ctx,progress)
      if(progress===1)showResult()
      else frame=requestAnimationFrame(animate)
    }
    frame=requestAnimationFrame(animate)
  }
  function make(){
    game=info.create({
      input:{down:a=>down(a)||(directions.has(a)&&edges.has(a)),pressed:a=>edges.has(a)},
      finish,sound,reduced:reduce.matches
    },option)
  }
  function loop(now:number){
    if(state!=='playing')return
    let remaining=last?Math.min(.1,(now-last)/1000):1/60
    last=now
    // Catch up after a slow frame with short steps so collisions stay reliable.
    while(remaining>0){
      const step=Math.min(1/60,remaining)
      game.step(step);edges.clear()
      if(state!=='playing')return
      remaining-=step
    }
    game.draw(ctx)
    if(now-hudTime>85){updateHUD();hudTime=now}
    frame=requestAnimationFrame(loop)
  }
  function setPause(focus=true){
    if(state!=='playing')return
    state='paused';clear();stopLoop();renderOverlay(focus)
  }
  function resume(){
    state='playing';clear();stopLoop();renderOverlay(false);enableAudio();frame=requestAnimationFrame(loop)
    gameGuide.open=false
    dossier.open=false
    canvas.focus({preventScroll:true})
    // A start button below the fold may have been scrolled into view before activation.
    if(gameTitle.getBoundingClientRect().top<0)window.scrollTo({top:0,behavior:'instant'})
  }
  function start(){
    stopJingle?.();newBest=false;result=undefined;make();draw();resume()
  }
  function renderOverlay(focus:boolean){
    overlay.hidden=state==='playing'||state==='defeat'
    pauseButton.disabled=state!=='playing'
    touchButtons.forEach(button=>button.disabled=state!=='playing')
    if(overlay.hidden){overlay.innerHTML='';return}
    const best=getBest(recordKey), bestLine=best===null?'':'<p class="best">BEST '+(pointsRecord?best+' PTS':clock(best))+'</p>'
    let html=''
    if(state==='start'){
      html='<p class="overlay-kicker">MISSION BRIEF</p><h2>'+info.title+'</h2><p>'+info.objective+'</p><p class="overlay-controls">'+info.controls+'</p>'+
      (info.options?'<label class="entrance">Entrance <select>'+info.options.map((o,i)=>'<option value="'+i+'" '+(i===option?'selected':'')+'>'+o+'</option>').join('')+'</select></label>':'')+
      bestLine+'<div class="overlay-buttons"><button class="primary" data-menu="start">'+icon('play')+' Start game</button><button class="outline" data-menu="guide">How to play</button><button class="outline" data-menu="story">Story</button></div>'
    }else if(state==='paused'){
      html='<p class="overlay-kicker">MISSION PAUSED</p><h2>Paused</h2><div class="overlay-buttons"><button class="primary" data-menu="resume">Resume</button><button class="outline" data-menu="start">Restart</button><a class="outline" href="/" data-route>Arcade</a></div>'
    }else if(result){
      html='<p class="overlay-kicker">'+(newBest?'NEW BEST':pointsRecord?'RUN OVER':result.won?'MISSION COMPLETE':'MISSION FAILED')+'</p><h2>'+result.title+'</h2><p>'+result.details.join(' · ')+'</p>'+bestLine+
      '<div class="overlay-buttons"><button class="primary" data-menu="start">Play again</button>'+(info.options?'<button class="outline" data-menu="entrance">Change entrance</button>':'')+'<a class="outline" href="/" data-route>Arcade</a></div>'
    }
    overlay.innerHTML='<div class="overlay-box">'+html+'</div>'
    overlay.querySelectorAll<HTMLButtonElement>('[data-menu]').forEach(button=>button.onclick=()=>{
      if(button.dataset.menu==='start')start()
      if(button.dataset.menu==='resume')resume()
      if(button.dataset.menu==='entrance'){state='start';make();draw();renderOverlay(true)}
      if(button.dataset.menu==='guide')openDetails(gameGuide)
      if(button.dataset.menu==='story')openDetails(dossier)
    })
    const select=overlay.querySelector('select')
    if(select)select.onchange=()=>{option=Number(select.value);make();draw()}
    if(focus)overlay.querySelector('button')?.focus({preventScroll:true})
  }
  pauseButton.onclick=()=>setPause()
  const listeners=new AbortController(), opts={signal:listeners.signal}
  for(const details of [gameGuide,dossier]){
    details.addEventListener('toggle',()=>{if(details.open)setPause(false)},opts)
    details.querySelector('.guide-return')?.addEventListener('click',()=>{
      details.open=false
      const returnTarget=overlay.querySelector('button')??pauseButton
      returnTarget.focus()
    },opts)
  }
  window.addEventListener('keydown',event=>{
    if(event.code==='Escape'){
      if(event.repeat)return
      if(state==='playing'){event.preventDefault();setPause()}
      else if(state==='paused'){event.preventDefault();resume()}
      return
    }
    if(state!=='playing'||event.ctrlKey||event.metaKey||event.altKey)return
    const mapped=keys[event.code]
    const a=mapped==='down'&&allowed.has('duck')?'duck':mapped
    if(!a||!allowed.has(a))return
    if(a==='fire'&&event.target instanceof HTMLElement&&(event.target.closest('a,button,select,input,summary')))return
    event.preventDefault()
    if(!event.repeat&&!down(a))edges.add(a)
    keyMap.set(event.code,a);syncTouch()
  },opts)
  window.addEventListener('keyup',event=>{keyMap.delete(event.code);syncTouch()},opts)
  function lostFocus(){
    clear()
    if(state==='defeat'){game.draw(ctx,1);showResult(false)}
    else setPause()
  }
  window.addEventListener('blur',lostFocus,opts)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)lostFocus()},opts)
  touch.addEventListener('contextmenu',event=>event.preventDefault(),opts)
  touch.addEventListener('pointerdown',event=>{
    if(state!=='playing'||event.button!==0||!(event.target instanceof Element))return
    const button=event.target.closest<HTMLButtonElement>('button[data-action]')
    if(!button||button.disabled)return
    const action=button.dataset.action as Action
    event.preventDefault()
    button.setPointerCapture(event.pointerId)
    if(!down(action))edges.add(action)
    pointers.set(event.pointerId,{action,steering:directions.has(action)})
    syncTouch()
  },opts)
  touch.addEventListener('pointermove',event=>{
    const pointer=pointers.get(event.pointerId)
    if(state!=='playing'||!pointer?.steering)return
    const target=document.elementFromPoint(event.clientX,event.clientY)?.closest<HTMLButtonElement>('button[data-action]')
    const action=target&&movement.contains(target)?target.dataset.action as Action:undefined
    if(action===pointer.action)return
    if(pointer.action)edges.delete(pointer.action)
    if(action&&!down(action))edges.add(action)
    pointer.action=action;syncTouch()
  },opts)
  for(const event of ['pointerup','pointercancel','lostpointercapture'] as const){
    touch.addEventListener(event,e=>{if(pointers.delete(e.pointerId))syncTouch()},opts)
  }
  touchButtons.forEach(button=>{
    const a=button.dataset.action as Action
    button.addEventListener('keydown',event=>{
      if(state!=='playing'||!['Enter',' '].includes(event.key))return
      event.preventDefault();event.stopPropagation()
      if(!event.repeat&&!down(a))edges.add(a)
      keyMap.set(event.code,a);syncTouch()
    },opts)
  })
  make();draw();renderOverlay(false)
  if(location.hash==='#mission-story')openDetails(dossier)
  else if(moveFocus)app.querySelector('h1')?.focus({preventScroll:true})
  cleanup=()=>{listeners.abort();stopLoop();clear();stopJingle?.()}
}
function route(moveFocus=false){
  cleanup?.();cleanup=undefined
  const path=location.pathname.replace(/\/+$/,'')
  const chosen=games.find(g=>url(g)===path)
  if(chosen)gamePage(chosen,moveFocus)
  else{
    home()
    if(location.hash==='#story')document.getElementById('story')?.focus()
  }
}
app.addEventListener('click',event=>{
  if(!(event.target instanceof Element))return
  const anchor=event.target.closest<HTMLAnchorElement>('a[data-route]')
  if(!anchor||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
  event.preventDefault();history.pushState(null,'',anchor.href);window.scrollTo(0,0);route(true)
})
window.addEventListener('popstate',()=>route())
route()

