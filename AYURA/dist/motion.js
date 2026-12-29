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
  const support=document.querySelector('.support')
  const heightUnits=[0,.9,1.7,2.54,3.45,4.32,5.12,5.92,6.72]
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
    support.classList.toggle('lifted',!shortcut&&(index===2||index===3))
    support.classList.toggle('raised',index===8&&unit<720&&scrollY<unit*7.02)
    if(current<=1||shortcut){
      const p=shortcut?0:phase(0)
      move(hero.querySelector('picture'),0,-3*p,1+.04*p)
      move(roots,0,100-100*p)
      roots.style.clipPath='polygon('+jagged+')'
      roots.style.opacity=1
      roots.querySelector('.paper>div').style.opacity=clamp((p-.28)*1.5)
    }
    if(current>1)roots.style.transform='none'
    if(current>=1 && current<=2){
      const p=phase(1)
      roots.style.transform='none'
      roots.style.opacity=1-clamp(p*1.8)
      mission.style.opacity=clamp((p-.37)*1.6)
      mission.style.clipPath='none'
      roots.querySelector('.paper>div').style.opacity=1
      move(mission.querySelector('img'),0,0,1.06-.06*p)
      move(mission.lastElementChild,0,(1-p)*11)
    }
    if(current>=2 && current<=3){
      const p=phase(2)
      mission.style.opacity=1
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
    if(current<3){
      pages.forEach(page=>visible(page,false,false))
    }else{
      const pos=Math.max(0,current-4)
      pages.forEach((page,i)=>{
        const diff=i-pos
        visible(page,Math.abs(diff)<1,Math.round(pos)===i)
        if(Math.abs(diff)>=1||!i)return
        const entering=i===1 && pos<=1
        const opacity=entering?clamp((pos-.54)/.32):1-Math.abs(diff)
        page.style.opacity=opacity
        if(entering){
          page.style.transform='none'
          page.querySelector('.arch').style.opacity=clamp((pos-.86)/.14)
        }else{
          move(page,narrow.matches?0:diff*4,diff*(narrow.matches?22:12))
          page.querySelector('.arch').style.opacity=1
        }
        for(const [j,item] of page.querySelectorAll('.treatment-list a').entries()){
          const amount=clamp(opacity*1.5-j*.12)
          item.style.opacity=amount
          move(item,0,(1-amount)*37)
        }
      })
      if(pos<=1){
        for(const el of overview.children)if(!el.matches('.arches')) el.style.opacity=clamp(1-pos*2)
        arches.forEach((card,i)=>{
          if(i===0){
            card.style.opacity=1-clamp((pos-.92)/.08)
            const [x,y,k]=cardDelta
            card.style.transform=`translate3d(${x*pos}px,${y*pos}px,0) scale(${1+(k-1)*pos})`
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
    if(instant||Math.abs(next-from)>1.99){
      current=next
      if(next===4&&!instant)current=3.0001
      else {paint();return}
      from=3
    }
    span=from>=4&&target>=4?760:from>=3&&target>=3?1100:870
    animStart=performance.now()
    frame=requestAnimationFrame(play)
  }
  function check(instant=false){
    if(!film)return
    const y=(scrollY-offset)/unit
    if(y>7.05)support.classList.remove('raised')
    let next=0
    for(let i=1;i<heightUnits.length;i++){
      if(y>=(heightUnits[i-1]+heightUnits[i])*.5)next=i
    }
    go(next,instant||y>7.23)
  }
  function resize(){
    const old=unit
    const wasFilm=film
    unit=window.innerHeight
    const eligible=!reduced.matches&&unit>=560&&innerWidth>=320&&
      CSS.supports('clip-path','polygon(0 0,100% 0,0 100%)')
    root.classList.toggle('film',eligible)
    film=eligible
    if(film){
      // Avoid clipping content at high text zoom, or on a short landscape phone.
      // Transformed backgrounds extend past a scene by design. Measure only the
      // content boxes, at their natural size, independent of animation progress.
      root.classList.add('measuring')
      const tooTall=[hero,roots,mission,vision,overview,...focuses].some(el=>el.offsetHeight>unit+3)
      root.classList.remove('measuring')
      if(tooTall)film=false
    }
    if(!film){
      cancelAnimationFrame(frame)
      root.classList.remove('film')
      root.style.height=''
      for(const el of stage.querySelectorAll('[style],.live,[inert]')){
        if(!el.matches('.meter i,.treatment-list a'))el.removeAttribute('style')
        else {el.style.opacity='';el.style.transform=''}
        visible(el,true)
      }
      support.classList.remove('lifted','raised')
      return
    }
    offset=root.getBoundingClientRect().top+scrollY
    root.style.height=(unit*(heightUnits.at(-1)+1))+'px'
    const a=arches[0],b=focuses[0].querySelector('.arch')
    const center=el=>[el.offsetLeft+el.offsetWidth/2,el.offsetTop+el.offsetHeight/2]
    const [x,y]=center(a),[u,v]=center(b)
    cardDelta=[u-x,v-y,b.offsetWidth/a.offsetWidth]
    if(wasFilm && old && old!==unit && scrollY<old*6.72){
      scrollTo({top:scrollY*unit/old,behavior:'instant'})
    }
    if(!wasFilm||!frame)check(true)
  }
  const stops=[...scenes,...focuses]
  function jump(idx,instant=false){
    if(!film){
      stops[idx].scrollIntoView({block:'start'})
      return
    }
    scrollTo({top:offset+heightUnits[idx]*unit,behavior:'instant'})
    go(idx,instant)
  }
  root.querySelector('.explore-next').addEventListener('click',()=>jump(5))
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
  addEventListener('scroll',()=>{
    if(scrollTick||!film)return
    scrollTick=requestAnimationFrame(()=>{scrollTick=0;check()})
  },{passive:true})
  // Stabilize mobile address-bar resize during a running wipe.
  let resizeTimer
  addEventListener('resize',()=>{
    clearTimeout(resizeTimer)
    resizeTimer=setTimeout(resize,110)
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
  addEventListener('hashchange',()=>{if(location.hash==='#treatments')jump(4)})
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
  if(reduced.matches||!('IntersectionObserver' in window))return
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      entry.target.animate([{opacity:0,translate:'0 32px'},{opacity:1,translate:'0 0'}],{duration:780,easing:'cubic-bezier(.17,.7,.28,1)'})
      observer.unobserve(entry.target)
    }
  },{threshold:.08})
  document.querySelectorAll('.block>*:not(.crumb),.split>div,.single .treatment-list a').forEach(el=>{
    if(el.getBoundingClientRect().top>innerHeight)observer.observe(el)
  })
}
