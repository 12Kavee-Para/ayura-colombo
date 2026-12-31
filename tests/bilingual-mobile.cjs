// Touch regression checks for the bilingual production build. No forms are sent.
const {chromium}=require('playwright')
const {createServer}=require('node:http')
const assert=require('node:assert/strict')

async function test(browser,origin){
  const page=await browser.newPage({viewport:{width:360,height:780},hasTouch:true,isMobile:true})
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  page.setDefaultTimeout(12000)
  async function open(path){
    await page.goto(origin+path)
    await page.evaluate(async()=>{
      await document.fonts.ready
      await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
    })
  }
  async function resize(width,height){
    await page.setViewportSize({width,height})
    await page.waitForTimeout(220) // allow the browser toolbar resize debounce
  }
  const stages=['.hero','#roots','#mission','#vision','.overview','#nadi','#thavili','#washpa','#relaxation']
  const tap=selector=>page.locator(selector).tap()
  async function settled(index){
    const selector=stages[index]
    await page.waitForFunction(selector=>{
      if(document.activeViewTransition || document.getAnimations().some(a=>a.effect?.pseudoElement?.startsWith('::view-transition')))return false
      const el=document.querySelector(selector)
      const panels=document.querySelectorAll('.scene.live,.focus.live,.overview.live')
      return el.matches('.live:not([inert])') && getComputedStyle(el).opacity==='1' &&
        panels.length===(el.matches('.scene')?1:2) && getComputedStyle(el).visibility==='visible' &&
        (el.closest('.garden')?.style.clipPath??'none')==='none'
    },selector).catch(error=>{throw new Error('Transition did not settle at '+selector+' on '+page.url(),{cause:error})})
    const issues=await page.evaluate(selector=>{
      const failures=[]
      const rect=el=>el.getBoundingClientRect()
      const header=rect(document.querySelector('.glass'))
      const dock=rect(document.querySelector('.support'))
      const panel=document.querySelector(selector)
      const stage=rect(document.querySelector('.stage'))
      if(Math.abs(stage.height-innerHeight)>1||Math.abs(stage.top)>1)failures.push('viewport')
      if(document.body.scrollWidth>innerWidth+1)failures.push('horizontal overflow')
      for(const el of document.querySelectorAll('.scene:not(.live),.focus:not(.live),.overview:not(.live)')){
        if(!el.inert||getComputedStyle(el).opacity!=='0')failures.push('stale '+el.className)
      }
      for(const el of panel.querySelectorAll('h1,h2,.focus-head p,.paper p,.pill,.arch,.treatment-list a,.tabs button')){
        if(rect(el).top<header.bottom-1||rect(el).bottom>dock.top+1)failures.push('clipped '+el.className)
      }
      for(const el of document.querySelectorAll('.support button,.languages a,.menu,.group-nav:not([hidden]) button,.focus.live .treatment-list a,.overview.live .arch')){
        const {left,top,width,height}=rect(el)
        if(width<43||height<43||!el.contains(document.elementFromPoint(left+width/2,top+height/2)))
          failures.push('unusable '+el.outerHTML.slice(0,70))
      }
      return failures
    },selector)
    assert.deepEqual(issues,[],selector+' '+JSON.stringify(page.viewportSize())+' '+issues.join(', '))
    if(index>=5)assert.equal(await page.locator('.group-nav span').innerText(),'0'+(index-4)+' / 04')
  }
  const touch=await page.context().newCDPSession(page)
  async function swipe(delta){
    const start=delta>0?540:160
    const finger=(type,y)=>touch.send('Input.dispatchTouchEvent',{
      type,touchPoints:y===undefined?[]:[{x:172,y}]
    })
    await finger('touchStart',start)
    for(let i=1;i<=10;i++){
      await finger('touchMove',start-delta*(1-(1-i/10)**2))
      await page.waitForTimeout(18)
    }
    await page.waitForTimeout(100)
    await finger('touchEnd')
  }
  async function support(mode){
    await tap('.support [data-open="'+mode+'"]')
    await page.locator('[data-chat="'+mode+'"]').waitFor()
    if(mode==='ai'){
      await tap('[data-group="2"]')
      await page.locator('[data-options="2"] a').first().waitFor()
    }else await page.locator('#chat .message').waitFor()
    await tap('#chat .close')
    await page.locator('#chat').waitFor({state:'hidden'})
  }
  for(const path of ['/si/','/']){
    await resize(360,780)
    await open(path)
    await settled(0)
    // Address bar expansion used to leave all five panels in the same place.
    await resize(360,730)
    for(const i of [1,2,3,4]){
      await swipe(195)
      await settled(i)
    }
    await tap('.explore-next')
    await settled(5)
    await tap('#nadi [data-filter="1"]')
    assert.equal(await page.locator('#nadi [data-filter="1"]').getAttribute('aria-pressed'),'true')
    for(const [i,step] of [[6,1],[7,1],[8,1],[7,-1],[8,1]]){
      await tap('.group-nav [data-step="'+step+'"]')
      await settled(i)
    }
    await swipe(-190)
    await settled(7)
    await swipe(215)
    await settled(8)
    await support('ai')
    await support('wa')
    for(const [w,h] of [[780,360],[360,780],[360,500],[360,780]]){
      await resize(w,h)
      if(h===780)await settled(8)
      else assert.equal(await page.locator('.journey.film,.stage .live,.stage [inert]').count(),0)
    }
    for(const size of [[320,568],[360,640],[375,667],[390,844],[412,915],[430,932]]){
      await resize(...size)
      await settled(8)
      const fit=await page.evaluate(()=>['.expect','.faq'].map(sel=>document.querySelector(sel).offsetHeight-innerHeight))
      assert.ok(Math.max(...fit)<=1,path+' '+size+' visit/FAQ overflow '+fit)
    }
    await resize(390,844)
    const inset=await page.addStyleTag({content:':root{--bar:110px;--base:45px}'})
    await resize(390,840)
    await settled(8)
    await inset.evaluate(el=>el.remove())
    await resize(390,844)
    await tap('.group-nav [data-step="1"]')
    await page.waitForFunction(()=>Math.abs(document.querySelector('#expect').getBoundingClientRect().top)<2)
    await tap('#expect [data-open="wa"]')
    await page.locator('#chat .message').waitFor()
    await tap('#chat .close')
    await page.locator('#chat').waitFor({state:'hidden'})
    await page.evaluate(()=>scrollTo({top:document.body.scrollHeight,behavior:'instant'}))
    await page.locator('.support.away').waitFor({state:'attached'})
    console.log(path,'section transitions, viewport changes, group controls, support and footer passed')
  }
  await open('/si/#relaxation')
  await settled(8)
  await tap('.languages [hreflang="en"]')
  await page.waitForURL(origin+'/#relaxation')
  await settled(8)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForSelector('.journey:not(.film)')
  assert.equal(await page.locator('.stage .live,.stage [inert]').count(),0)
  await page.emulateMedia({reducedMotion:'no-preference'})
  await settled(8)
  await tap('#relaxation a[href="/head/"]')
  await page.waitForURL(origin+'/head/')
  await page.locator('main h1').waitFor()
  await support('wa')
  await open('/si/contact/#appointment')
  await page.locator('#appointment fieldset:not([hidden])').first().waitFor()
  assert.equal(await page.evaluate(()=>document.body.scrollWidth<=innerWidth+1),true)
  await open('/contact/#enquiry')
  await page.locator('#enquiry').waitFor()
  await tap('.menu')
  await page.locator('#drawer details summary').first().tap()
  await page.locator('#drawer a[href="/knee/"]').first().tap()
  await page.waitForURL(origin+'/knee/')
  assert.deepEqual(errors,[])
  console.log('Language switch, reduced motion, detail routes, menu and contact panels passed')
}

;(async()=>{
  process.argv.push('--bilingual')
  const {handle}=await import('../local-server.mjs')
  const server=createServer((req,res)=>handle(req,res))
  let browser
  try{
    await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve))
    browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:process.env.CHROME_CHANNEL||'chrome'})
    await test(browser,'http://127.0.0.1:'+server.address().port)
  }finally{
    await browser?.close()
    server.close()
  }
})().catch(error=>{console.error(error);process.exitCode=1})
