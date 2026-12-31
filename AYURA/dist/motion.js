// Window scroll owns the position. Each stop completes its transition even
// if a touch gesture ends partway through the distance between two stops.
const clamp = x => Math.min(1, Math.max(0, x))
const ease = x => x*x*(3-2*x)
const move = (el, x, y, amount=1) => {
  el.style.transform = `translate3d(${x}%,${y}%,0) scale(${amount})`
}
const visible = (el, show, active=show) => {
  el.classList.toggle('live', show)
  el.inert = !active
  if (active) el.removeAttribute('aria-hidden')
  else el.setAttribute('aria-hidden', 'true')
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const narrow = matchMedia('(max-width:760px)')

// A lobed clipping contour expands through the three outlined petals.
function iris(amount) {
  const pts = []
  for(let i=0; i<=100; i++){
    const theta=i*Math.PI/100
    const r=amount*(1-.32*Math.abs(Math.cos(theta*3)))
    pts.push(`calc(50% + ${r*Math.cos(theta)}vmax) calc(101% - ${r*Math.sin(theta)}vmax)`)
  }
  return 'polygon('+pts.join(',')+')'
}
const jagged = Array.from({length:151},(_,i)=>{
  const y=5.2-i/36+.4*Math.sin(i*.4)+.35*Math.cos(i*2.21)+.26*Math.sin(i*5.1)
  return (i/1.5)+'% '+y+'%'
}).join(',')+',100% 100%,0% 100%'

export function journey(root){
  const stage=root.querySelector('.stage')
  const scenes=[...stage.querySelectorAll('.scene')]
  const [hero,roots,mission,vision,garden]=scenes
  const bloom=stage.querySelector('.bloom')
  const overview=garden.querySelector('.overview')
  const focuses=[...garden.querySelectorAll('.focus')]
  const arches=[...overview.querySelectorAll('.arch')]
  const pages=[overview,...focuses]
  const controls=garden.querySelector('.group-nav')
  const counter=controls.querySelector('span')
  const stops=[...scenes,...focuses]
  const moving=[...scenes, ...pages, ...stage.querySelectorAll('.hero picture,.paper>div,.principle>*,.bloom,.overview>*,.arch,.treatment-list a')]
  const smallSteps=[0,.74,1.45,2.16,2.92,3.64,4.36,5.08,5.8]
  let width=0,previousHeight=0
  let heightUnits
  const largeSteps=[0,.9,1.7,2.54,3.45,4.32,5.12,5.92,6.72]
  let unit=0,offset=0,film=false,current=0,target=0,frame,scrollTick,animStart=0,from=0,span=0
  let cardDelta
  let shortcut=false
  const phase=idx=>clamp(current-idx)
  function paint(){
    const index=Math.round(current)
    const mainIndex=Math.min(index,4)
    if(current>=4||current<3)shortcut=false
    scenes.forEach((s,i)=>visible(s, i===4?current>3:Math.abs(i-current)<1, i===mainIndex))
    if(shortcut){
      visible(vision,false,false)
      visible(hero,true,false)
    }
    controls.hidden=index<5||!narrow.matches
    const count=[index-scenes.length+1,focuses.length].map(n=>String(n).padStart(2,'0')).join(' / ')
    if(!controls.hidden&&counter.textContent!==count)counter.textContent=count
    if(current<=1||shortcut){
      const p=shortcut?0:phase(0)
      move(hero.querySelector('picture'),0,-3*p,1+.04*p)
      move(roots,0,100-100*p)
      roots.style.clipPath=p===1?'none':'polygon('+jagged+')'
      roots.style.opacity=1
      roots.querySelector('.paper>div').style.opacity=clamp((p-.28)*1.5)
    }
    if(current>1)roots.style.transform='none'
    if(current>=1 && current<=2){
      const p=phase(1)
      roots.style.transform='none'
      roots.style.clipPath='none'
      roots.style.opacity=1-clamp(p*2)
      mission.style.opacity=clamp((p-.5)*2)
      mission.style.clipPath='none'
      roots.querySelector('.paper>div').style.opacity=1
      move(mission.querySelector('img'),0,0,1.06-.06*p)
      move(mission.lastElementChild,0,(1-p)*11)
    }
    if(current>=2 && current<=3){
      const p=phase(2)
      mission.style.opacity=1
      mission.style.clipPath='none'
      const isPhone=narrow.matches
      // Two page halves wipe in opposing directions, with an image-first mobile layout.
      const split=isPhone?
        `0 0,100% 0,100% ${p*55}%,0 ${p*55}%,0 ${100-p*45}%,100% ${100-p*45}%,100% 100%,0 100%`:
        `0 0,50% 0,50% ${100-p*100}%,100% ${100-p*100}%,100% 100%,50% 100%,50% ${p*100}%,0 ${p*100}%`
      vision.style.clipPath=p===1?'none':'polygon('+split+')'
      move(vision.firstElementChild,0,-12*(1-p),1+.025*(1-p))
      move(vision.lastElementChild,0,35*(1-p))
      move(mission.firstElementChild,0,p*10,1.01)
      move(mission.lastElementChild,0,-p*27)
    }
    if(current>=3 && current<4){
      vision.style.clipPath='none'
      move(vision.firstElementChild,0,0,1)
      move(vision.lastElementChild,0,0)
      const p=phase(3)
      bloom.style.visibility='visible'
      bloom.style.opacity=clamp((1-p)*5)
      bloom.style.transform=`scale(${p*2.82})`
      // Place the opening above the petals and the petals above Vision.
      garden.style.zIndex=3
      bloom.style.zIndex=2
      garden.style.clipPath=iris(clamp((p-.38)/.62)*170)
    }else{
      bloom.style.visibility='hidden'
      garden.style.clipPath='none'
    }
    if(current<=3){
      pages.forEach(page=>visible(page,false,false))
    }else{
      const pos=Math.max(0,current-4)
      // Clear the old list completely before admitting a new one. Only the
      // first arch travels across the overview, never a second copy of its text.
      const active=Math.round(pos)
      visible(overview,pos<.9,active===0)
      focuses.forEach((page,i)=>{
        const diff=i+1-pos
        const entering=i===0&&pos<=1
        const opacity=entering?clamp((pos-.51)/.39):clamp(1-2*Math.abs(diff))
        visible(page,opacity>0,active===i+1&&opacity>0)
        if(!opacity)return
        page.style.opacity=opacity
        if(entering)page.style.transform='none'
        else move(page,narrow.matches?0:diff*5,diff*(narrow.matches?20:13))
        page.querySelector('.arch').style.opacity=entering&&pos<.9?0:1
        for(const [j,item] of page.querySelectorAll('.treatment-list a').entries()){
          const amount=clamp(opacity*1.55-j*.115)
          item.style.opacity=amount
          move(item,0,(1-amount)*32)
        }
      })
      if(pos<=1){
        for(const el of overview.children)if(!el.matches('.arches')) el.style.opacity=clamp(1-pos*2)
        arches.forEach((card,i)=>{
          if(i===0){
            card.style.opacity=1
            const [x,y,k]=cardDelta
            const t=clamp(pos/.9)
            card.style.transform=`translate3d(${x*t}px,${y*t}px,0) scale(${1+(k-1)*t})`
          }else{
            card.style.opacity=clamp(1-pos*2)
            move(card,0,pos*12,1-pos*.1)
          }
        })
      }
    }
  }
  function play(time){
    const progress=clamp((time-animStart)/span)
    current=from+(target-from)*ease(progress)
    if(progress>=1)current=target
    paint()
    frame=progress<1?requestAnimationFrame(play):0
  }
  function go(next,instant=false){
    if(next===target&&!instant)return
    cancelAnimationFrame(frame)
    from=current
    target=next
    shortcut=!instant&&next===4&&from<.5
    if(instant||next===from){current=next;frame=0;paint();return}
    // A second flick replaces the pending destination without playing a queue
    // of unrelated stages. Preserve the direct hero-to-lotus shortcut.
    if(shortcut)from=3
    else if(Math.abs(next-from)>1.35)from=next-Math.sign(next-from)
    const phone=narrow.matches
    span=from>=4&&target>=4?(phone?560:760):from>=3&&target>=3?(phone?820:1100):(phone?630:870)
    animStart=performance.now()
    frame=requestAnimationFrame(play)
  }
  function check(instant=false){
    if(!film)return
    const y=(scrollY-offset)/unit
    let next=0
    for(let i=1;i<heightUnits.length;i++){
      if(y>=(heightUnits[i-1]+heightUnits[i])*.5)next=i
    }
    if(y>heightUnits.at(-1)+.44 && current===next && target===next)return
    go(next,instant||y>heightUnits.at(-1)+.44)
  }
  function resetStage(){
    cancelAnimationFrame(frame)
    frame=0
    shortcut=false
    controls.hidden=true
    root.classList.remove('film','measuring','compact')
    root.style.removeProperty('height')
    for(const el of moving){
      for(const prop of ['transform','opacity','clip-path','visibility','z-index'])el.style.removeProperty(prop)
      el.classList.remove('live')
      el.removeAttribute('inert')
      // The decorative lotus has a permanent aria-hidden attribute.
      if(el!==bloom)el.removeAttribute('aria-hidden')
    }
  }
  // A layout change above the visit section must not move the FAQ or footer
  // out from under the reader when rotating a phone or changing text size.
  function restoreTail(before){
    scrollBy({top:root.getBoundingClientRect().bottom-before,behavior:'instant'})
  }
  // Save the visible section before portrait CSS can reflow a landscape page.
  // On resize the browser has already recalculated all of the normal-flow tops.
  let flowPosition
  function rememberFlow(){
    if(film||innerWidth!==width||innerHeight!==previousHeight)return
    let index=0
    stops.forEach((el,i)=>{
      if(el.getBoundingClientRect().top<=innerHeight/2)index=i
    })
    const tail=root.getBoundingClientRect().bottom
    flowPosition={index,tail,inStage:tail>=innerHeight-1}
  }
  function resize(){
    const wasFilm=film
    const wasWidth=width
    const oldHeight=previousHeight
    const saved=wasFilm?null:flowPosition
    const oldIndex=saved?.index??target
    const tail=saved?.tail??root.getBoundingClientRect().bottom
    const inStage=saved?.inStage??(tail>=innerHeight-1)
    width=innerWidth
    previousHeight=innerHeight
    const animated=!reduced.matches&&width>=320&&innerHeight>=530&&
      CSS.supports('clip-path','polygon(0 0,100% 0,0 100%)')
    film=animated
    if(film){
      root.classList.add('film','measuring')
      // Measure at the current visual height, including the browser toolbar.
      const available=stage.clientHeight
      const fits=()=>[hero,roots,mission,vision,...pages].every(el=>el.offsetHeight<=available+1)
      root.classList.remove('compact')
      film=fits()
      if(!film&&narrow.matches){
        // Use the available space between the header and support buttons on
        // phones with a notch or a tall bottom toolbar. Never clip bigger text.
        root.classList.add('compact')
        film=fits()
      }
      root.classList.remove('measuring')
    }
    if(!film){
      clearSwipe()
      if(wasFilm||root.classList.contains('film'))resetStage()
      if(wasFilm||saved&&width!==wasWidth){
        if(inStage)stops[oldIndex].scrollIntoView({block:'start',behavior:'instant'})
        else restoreTail(tail)
      }
      rememberFlow()
      return
    }
    flowPosition=null
    heightUnits=narrow.matches?smallSteps:largeSteps
    // Keep scroll distances stable while the mobile address bar retracts.
    // Only the visible stage follows dvh. Never scroll the window on a bar resize.
    const reflow=!wasFilm||width!==wasWidth||!narrow.matches||Math.abs(innerHeight-oldHeight)>180
    if(reflow){
      clearSwipe()
      unit=stage.clientHeight
    }
    offset=root.getBoundingClientRect().top+scrollY
    root.style.height='calc(var(--screen) + '+unit*heightUnits.at(-1)+'px)'
    const center=el=>[el.offsetLeft+el.offsetWidth/2,el.offsetTop+el.offsetHeight/2]
    const a=arches[0],b=focuses[0].querySelector('.arch')
    const [x,y]=center(a),[u,v]=center(b)
    cardDelta=[u-x,v-y,b.offsetWidth/a.offsetWidth]
    if(reflow&&wasWidth&&inStage&&scrollY>offset)
      scrollTo({top:offset+heightUnits[oldIndex]*unit,behavior:'instant'})
    else if(reflow&&wasWidth&&!inStage)restoreTail(tail)
    if(reflow||!frame)check(true)
  }
  function jump(idx,instant=false){
    if(!film){
      stops[idx].scrollIntoView({block:'start'})
      return
    }
    scrollTo({top:offset+heightUnits[idx]*unit,behavior:'instant'})
    go(idx,instant)
  }
  root.querySelector('.explore-next').addEventListener('click',()=>jump(5))
  controls.addEventListener('click',event=>{
    const step=event.target.closest('button')?.dataset.step
    if(!step)return
    const next=target+Number(step)
    if(next>=stops.length)document.querySelector('#expect').scrollIntoView({block:'start'})
    else jump(Math.max(4,next))
  })
  document.addEventListener('click',e=>{
    const link=e.target.closest('a[href]')
    if(!link||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
    if(link.pathname===location.pathname&&link.hash==='#treatments'){
      e.preventDefault()
      if(location.hash!==link.hash)history.pushState(null,'',link.hash)
      jump(4)
      setTimeout(()=>garden.focus({preventScroll:true}),1150)
    }
  })
  // Short swipes can end between stops without crossing the midpoint. Let
  // native momentum finish, then align the scroll offset inside the pinned
  // stage. Never intercept a gesture, a tap, zoom, a dialog or the visit area.
  let swipe,settleTimer
  const inSequence=()=>film&&narrow.matches&&!(window.visualViewport?.scale>1)&&scrollY>=offset-1&&
    scrollY<=offset+heightUnits.at(-1)*unit+1&&!document.querySelector('dialog[open]')
  function clearSwipe(){
    clearTimeout(settleTimer)
    swipe=null
  }
  function settleSwipe(){
    if(!swipe?.released)return
    const {start,index}=swipe
    clearSwipe()
    const distance=scrollY-start
    if(!inSequence()||Math.abs(distance)<48)return
    check()
    const next=index===target?index+Math.sign(distance):target
    if(next>=0&&next<stops.length)jump(next)
  }
  addEventListener('touchstart',event=>{
    clearSwipe()
    if(event.touches.length===1&&inSequence())swipe={start:scrollY,index:target,y:event.touches[0].clientY}
  },{passive:true})
  addEventListener('touchcancel',clearSwipe,{passive:true})
  addEventListener('touchend',event=>{
    if(!swipe||Math.abs(event.changedTouches[0].clientY-swipe.y)<24)return clearSwipe()
    swipe.released=true
    settleTimer=setTimeout(settleSwipe,150)
  },{passive:true})
  addEventListener('scroll',()=>{
    if(swipe?.released){
      clearTimeout(settleTimer)
      settleTimer=setTimeout(settleSwipe,150)
    }
    if(scrollTick)return
    scrollTick=requestAnimationFrame(()=>{
      scrollTick=0
      if(film)check()
      else rememberFlow()
    })
  },{passive:true})
  // Stabilize mobile address-bar resize during a running wipe.
  let resizeTimer
  addEventListener('resize',()=>{
    clearTimeout(resizeTimer)
    resizeTimer=setTimeout(resize,80)
  })
  reduced.addEventListener('change',resize)
  resize()
  document.fonts.ready.then(resize)
  addEventListener('pageshow',e=>{
    // A locale change can land on any scene, including a single treatment group.
    const idx=stops.findIndex(section=>section.id && '#'+section.id===location.hash)
    if(idx>=0&&!e.persisted)jump(idx,idx!==4)
    else check(true)
  })
  addEventListener('hashchange',()=>{
    const idx=stops.findIndex(section=>section.id&&'#'+section.id===location.hash)
    if(idx>=0)jump(idx)
  })
}

export function pageMotion(){
  // Ordinary links keep native history, fragment targeting and BFCache.
  if(!('onpageswap' in window)){
    try{
      if(sessionStorage.getItem('ayura-transition')===location.pathname){
        sessionStorage.removeItem('ayura-transition')
        document.documentElement.classList.add('soft-enter')
        setTimeout(()=>document.documentElement.classList.remove('soft-enter'),550)
      }
    }catch{}
    document.addEventListener('click',e=>{
      const a=e.target.closest('a[href]')
      if(!a||e.defaultPrevented||e.metaKey||e.shiftKey||e.altKey||e.ctrlKey||e.button||a.target||a.hasAttribute('download')||a.origin!==location.origin||a.pathname===location.pathname||reduced.matches)return
      e.preventDefault()
      try{sessionStorage.setItem('ayura-transition',a.pathname)}catch{}
      document.documentElement.classList.add('soft-exit')
      setTimeout(()=>location.assign(a.href),490)
    })
    addEventListener('pageshow',()=>document.documentElement.classList.remove('soft-exit'))
  }
  if(!('IntersectionObserver' in window))return
  // Short, landscape and enlarged-text layouts keep normal scrolling. Animate
  // only the content as it enters, leaving the entire page readable without JS.
  const flow=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting||reduced.matches||target.closest('.film'))continue
      target.animate([{opacity:.15,transform:'translateY(22px)'},{opacity:1,transform:'none'}],
        {duration:520,easing:'cubic-bezier(.17,.7,.28,1)'})
    }
  },{threshold:.15})
  document.querySelectorAll('.journey .paper>div,.journey .principle>div,.journey .overview>h2,.journey .focus-head,.journey .focus-body').forEach(el=>flow.observe(el))
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting&&!reduced.matches){
      entry.target.animate([{opacity:0,translate:'0 32px'},{opacity:1,translate:'0 0'}],{duration:780,easing:'cubic-bezier(.17,.7,.28,1)'})
      observer.unobserve(entry.target)
    }
  },{threshold:.08})
  document.querySelectorAll('.block>*:not(.crumb),.split>div,.single .treatment-list a,.contact .desk').forEach(el=>{
    if(el.getBoundingClientRect().top>innerHeight)observer.observe(el)
  })
}
