// Optional browser acceptance check. No data is sent to a live clinic.
const { chromium } = require('playwright');
const fs = require('node:fs');
const os = require('node:os');
const http = require('node:http');
const path = require('node:path');
const assert = require('node:assert/strict');

(async()=>{
  const {handle}=await import('../local-server.mjs');
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'ayura-browser-'));
  const server=http.createServer((req,res)=>handle(req,res,temp));
  let browser;
  try {
    await new Promise((yes,no)=>server.once('error',no).listen(0,'127.0.0.1',yes));
    const origin='http://127.0.0.1:'+server.address().port;
    const routes=[...fs.readFileSync('dist/sitemap.xml','utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
    browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:process.env.CHROME_CHANNEL||'chrome'});
    const screens=[[320,568],[390,844],[844,390],[768,1024],[1024,768],[1440,900],[1660,1034],[1837,1032],[1920,1080]];
    for(const [width,height] of screens){
      const page=await browser.newPage({viewport:{width,height},hasTouch:width<960,reducedMotion:'no-preference'});
      page.setDefaultTimeout(5000);
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      await page.goto(origin);
      await page.evaluate(()=>document.fonts.ready);
      await page.waitForTimeout(820);
      const bounds=selector=>page.locator(selector).first().boundingBox();
      const hero=await bounds('.hero'),first=await bounds('.slide.active');
      assert.ok(hero.height>=height-1,`Hero height at ${width} was ${hero.height}`);
      assert.ok(first.width>=width-1&&first.height>=hero.height-1);
      const copy=await bounds('.hero-text'),bar=await bounds('#header'),end=await bounds('.hero-end');
      assert.ok(copy.y>=bar.height-1&&copy.y+copy.height<end.y,`Controls overlap at ${width}`);
      console.log('Testing '+width+' × '+height);
      assert.equal(await page.locator('.hero .mission-link,.hero .seed').count(),0);
      const mission=await bounds('#mission .scene-copy'),vision=await bounds('#vision .scene-copy');
      if(width>760)assert.ok(mission.x>vision.x+width*.25);
      const background=()=>page.locator('.roots-art').evaluate(el=>getComputedStyle(el).backgroundImage);
      assert.match(await background(),/roots-2720\.jpg/);
      assert.doesNotMatch(await background(),/roots-motion\.gif/);
      const button=page.getByRole('button',{name:'Open menu'});
      const drawer=page.locator('#site-menu');
      for(const exit of ['keyboard','outside','close']){
        await button.click();
        await page.waitForFunction(()=>document.querySelector('.drawer-sheet').getBoundingClientRect().right<=innerWidth+.5);
        assert.equal(await drawer.locator('.drawer-treatment').count(),5);
        assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).overflow),'hidden');
        if(exit==='keyboard')await page.keyboard.press('Escape');
        if(exit==='outside')await page.mouse.click(6,100);
        if(exit==='close')await drawer.locator('.drawer-close').click();
        await drawer.waitFor({state:'hidden'});
        assert.equal(await button.evaluate(el=>el===document.activeElement),true);
        assert.equal(await page.evaluate(()=>window.scrollY),0);
      }
      // A native same-document jump must leave exactly one live page.
      await page.evaluate(()=>{window.testHeader=document.getElementById('header')});
      await page.locator('[data-roots-link]').click();
      await page.waitForFunction(()=>Math.abs(document.querySelector('#roots').getBoundingClientRect().top-document.querySelector('header').offsetHeight)<2);
      await page.waitForTimeout(450);
      assert.equal(await page.locator('[data-fade-page]').count(),1);
      assert.equal(await page.locator('.roots-panel').evaluate(el=>getComputedStyle(el).opacity),'1');
      const roots=await bounds('#roots'),story=await bounds('.roots-copy .button');
      assert.ok(Math.abs(roots.y-bar.height)<1 && Math.abs(roots.y+roots.height-height)<1,
        'Roots must exactly fill the viewport below navigation at '+width);
      assert.ok(story.y+story.height<=height && roots.width===width);
      const play=page.locator('.roots-play');
      assert.equal(await play.isVisible(),fs.existsSync('dist/assets/roots-motion.gif'));
      if(await play.isVisible()){
        await play.click();assert.match(await background(),/roots-motion\.gif/);
        await play.click();assert.doesNotMatch(await background(),/roots-motion\.gif/);
      }
      await page.waitForFunction(()=>window.ScrollTrigger?.getAll().length>=2);
      assert.equal(await page.locator('[data-st-overlay-el]').count(),2);
      await page.evaluate(()=>{
        const top=document.querySelector('.arrival').getBoundingClientRect().bottom+scrollY;
        window.scrollTo({top,behavior:'instant'});
      });
      await page.waitForFunction(()=>getComputedStyle(document.querySelector('#mission .scene-copy')).opacity==='1');
      await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
      await page.locator('.hero .gold').click();
      await page.locator('.treatment-row.row-enter').first().waitFor();
      const list=page.locator('#treatment-list');
      await page.waitForTimeout(1050);
      assert.equal(await list.locator('.treatment-row').count(),5);
      assert.equal(await list.locator('.chosen').count(),0);
      assert.equal(await page.locator('#treatments').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(151, 196, 158)');
      const pos=await page.evaluate(()=>{
        const track=document.querySelector('.therapy-track'),stage=track.firstElementChild;
        const start=Math.min(innerHeight-document.querySelector('#treatment-list').offsetHeight-34,document.querySelector('header').offsetHeight+25);
        return {first:track.getBoundingClientRect().top+scrollY-start,
                range:track.offsetHeight-stage.offsetHeight+Math.max(0,start-parseFloat(stage.style.top))};
      });
      const move=y=>page.evaluate(top=>window.scrollTo({top,behavior:'instant'}),y);
      await move(pos.first-6);await page.waitForTimeout(90);
      assert.equal(await list.locator('.chosen').count(),0);
      assert.ok(await list.evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
      for(let i=0;i<5;i++){
        await move(pos.first+pos.range*(i+.5)/5);
        await page.waitForFunction(i=>document.querySelector('#therapy-'+i).getAttribute('aria-expanded')==='true',i);
        const panel=page.locator('#preview-'+i);
        assert.equal(await list.locator('.chosen').count(),1);
        assert.equal(await panel.evaluate(el=>el.inert),false);
        await panel.locator('img').evaluate(el=>el.decode());
        assert.ok((await panel.locator('img').evaluate(el=>el.naturalWidth))>=1774);
        assert.equal(await list.locator('.chosen .name').evaluate(el=>getComputedStyle(el).color),'rgb(242, 178, 119)');
      }
      await move(pos.first-30);
      await page.waitForTimeout(420);
      assert.equal(await list.locator('.chosen').count(),0);
      if(width>=1024){
        await page.locator('#therapy-1').hover();
        await page.waitForSelector('#preview-1.current');
      }else{
        await page.locator('#therapy-1').tap();
        await page.waitForSelector('#preview-1.current');
      }
      await page.locator('#therapy-1').focus();
      await page.keyboard.press('End');
      await page.waitForSelector('#preview-4.current');
      await page.waitForTimeout(440);
      await page.locator('#preview-4 .row-link').click();
      await page.waitForURL(/mukha-lepa-herbal-facial/);
      await page.waitForTimeout(1100);
      assert.equal(await page.evaluate(()=>window.testHeader===document.getElementById('header')),true);
      assert.equal(await page.evaluate(()=>window.ScrollTrigger.getAll().length),0);
      assert.ok((await page.title()).includes('Mukha Lepa'));
      await page.goBack();
      await page.waitForSelector('#treatments');
      await page.waitForTimeout(1180);
      assert.equal(await page.locator('[data-st-overlay-el]').count(),2);
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://ayura.lk/');
      await page.locator('.lotus-turn').scrollIntoViewIfNeeded();
      await page.waitForFunction(()=>document.querySelector('.lotus-turn img').src.endsWith('lotus-turn.svg'));
      await page.locator('.canopy img').evaluate(el=>el.decode());
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.waitForFunction(()=>!document.querySelector('.row-enter'));
      const lotus=await bounds('.lotus-turn img');
      assert.ok(lotus.width>=190 && (width<1660||lotus.width>=318));
      await page.waitForFunction(()=>document.querySelector('.lotus-turn img').src.endsWith('lotus-still.svg'));
      assert.equal(await page.locator('[data-st-overlay-el]').count(),0);
      assert.deepEqual(errors,[]);
      console.log(`Checked the full screen, drawer, mirrored scenes and treatment panels at ${width} × ${height}`);
      await page.close();
    }
    for(const width of [320,390,768,1024,1440]){
      const page=await browser.newPage({viewport:{width,height:width<=390?844:960},isMobile:width<768,hasTouch:width<768,reducedMotion:'reduce'});
      page.setDefaultTimeout(5000);
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
      for(const route of routes){
        await page.goto(origin+route);
        await page.evaluate(()=>document.fonts.ready);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route+' overflows at '+width);
        assert.equal(await page.locator('h1').count(),1);
        assert.ok(await page.locator('.brand img').first().evaluate(x=>x.naturalWidth>0));
      }
      await page.goto(origin);
      assert.equal(await page.locator('.row-enter').count(),0);
      await page.getByRole('button',{name:'Next slide'}).click();
      assert.equal(await page.textContent('#slide-num'),'02');
      await page.getByRole('button',{name:'View Gallery'}).click();
      await page.keyboard.press('ArrowRight');
      assert.equal(await page.textContent('#photo-num'),'03');
      await page.keyboard.press('Escape');
      await page.getByRole('button',{name:'Open menu'}).click();
      await page.locator('.drawer-treatment').first().click();
      await page.locator('.detail .button').click();
      await page.waitForURL(/contact\/\?treatment=abhyanga-oil-massage/);
      assert.equal(await page.inputValue('[name=treatment]'),'abhyanga-oil-massage');
      await page.fill('[name=name]','Test guest');
      await page.fill('[name=phone]','+94 77 000 0000');
      await page.fill('[name=email]','test@example.test');
      await page.fill('[name=date]','2099-04-04');
      await page.selectOption('[name=time]','11:00');
      await page.locator('input[name=source]').first().check();
      await page.getByRole('button',{name:'Review request'}).click();
      await page.check('#agree');
      await page.click('#send');
      await page.waitForSelector('.success:visible');
      assert.match(await page.textContent('#receipt'),/AY-[A-F0-9]{10}/);
      assert.deepEqual(errors,[]);
      console.log('Passed all 8 routes and the request flow at '+width+'px');
      await page.close();
    }
  } finally {
    if(browser)await browser.close();
    server.close();
    fs.rmSync(temp,{recursive:true,force:true});
  }
})().catch(error=>{ console.error(error);process.exitCode=1 });
