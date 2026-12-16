import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {treatments} from '../src/content.mjs';
import motion from '../dist/assets/main.js';

const read=path=>readFileSync('dist/'+path,'utf8');
const html=read('index.html'),css=read('assets/styles.css');
const files=['index.html','our-story/index.html','contact/index.html','404.html',
  ...treatments.map(x=>'treatments/'+x.slug+'/index.html')];

test('Every page uses the full source logo and the same drawer with five therapies and booking',()=>{
  for(const file of files){
    const page=read(file),head=page.match(/<header[\s\S]*?<\/header>/)[0];
    assert.match(head,/class="logo-flower"/);
    assert.match(head,/class="logo-type"/);
    assert.equal((head.match(/assets\/ayura\.jpg/g)||[]).length,2);
    assert.match(head,/aria-controls="site-menu" aria-expanded="false"/);
    assert.doesNotMatch(head,/<nav|lotus\.webp/);
    const drawer=page.match(/<dialog class="drawer"[\s\S]*?<\/dialog>/)[0];
    assert.match(drawer,/aria-label="Close menu"/);
    assert.match(drawer,/contact\/#appointment/);
    assert.match(drawer,/our-story\//);
    for(const treatment of treatments)assert.ok(drawer.includes('/treatments/'+treatment.slug+'/'));
    const footer=source=>source.match(/<footer>[\s\S]*?<\/footer>/)[0];
    assert.ok(footer(page)===footer(html));
    assert.match(footer(page),/lotus-still\.svg" data-turn="\/assets\/lotus-turn\.svg"[\s\S]+ayura-forest\.webp/);
  }
  assert.match(css,/\.drawer-sheet\{[^}]+translateX\(100%\)[^}]+\.36s/);
  assert.match(css,/\.drawer\.visible \.drawer-sheet\{transform:none/);
  assert.match(css,/html:has\(\.drawer\[open\]\)[^{]*\{overflow:hidden/);
});

test('Full hero without a Mission link, mirrored mission, vision and five rows',()=>{
  const sections=[...html.matchAll(/<section class="([^ "]+)/g)].map(m=>m[1]);
  assert.deepEqual(sections.slice(0,6),['hero','heritage','mission','vision','treatment-section','steps']);
  const hero=html.match(/<section class="hero"[\s\S]*?<\/section>/)[0];
  assert.doesNotMatch(hero,/mission|scalp-massage|seed/i);
  assert.match(hero,/<img class="slide s0 active"[^>]+island-oils[^>]+fetchpriority="high"/);
  assert.equal((html.match(/>Our mission<\/h2>/g)||[]).length,1);
  assert.match(html,/id="mission"[^>]+>\s*<img[^>]+scalp-massage/);
  assert.match(css,/\.hero-inner\{min-height:100vh;min-height:100dvh/);
  assert.match(css,/\.mission \.scene-copy\{margin-left:auto/);
  assert.match(css,/\.slide\{object-fit:cover/);
  assert.equal((html.match(/class="treatment-row(?: chosen)?"/g)||[]).length,5);
  assert.doesNotMatch(html,/class="card|data-move=|class="browse/);
  for(const item of treatments){
    assert.ok(html.includes(`href="/treatments/${item.slug}/" class="row-link ${item.photo}"`));
    assert.ok(html.includes(item.intro));
  }
  assert.match(css,/@media\(prefers-reduced-motion:reduce\)[\s\S]+animation:none!important/);
});

function element(){
  const listeners={},classes=new Set();
  classes.remove=x=>classes.delete(x);
  return {
    classList:classes,
    addEventListener(type,fn){listeners[type]=fn},
    dispatch(type,props={}){
      const event={target:this,preventDefault(){this.prevented=true},...props};
      listeners[type](event);
      return event;
    },
    setAttribute(k,v){this[k]=v},
    focus(){this.focused=true},
    getBoundingClientRect(){return {height:overrides.height,top:overrides.top}},
    style:{setProperty(k,v){this[k]=v},removeProperty(k){delete this[k]}},
    closest(){return null}
  };
}
const overrides={height:200,top:100};

test('Modal drawer handles open, focus wrap, Escape, outside click, close, links and reduced motion',()=>{
  const trigger=element(),sheet=element(),dialog=element(),close=element(),logo=element(),book=element();
  const reduced={matches:false};
  dialog.querySelector=s=>s==='.drawer-close'?close:sheet;
  dialog.querySelectorAll=()=>[logo,close,book];
  dialog.showModal=()=>{dialog.open=true};
  dialog.close=()=>{dialog.open=false};
  const controller=new AbortController();
  motion.wireDrawer(trigger,dialog,reduced,{signal:controller.signal});
  const open=()=>{
    trigger.focused=false;close.focused=false;trigger.dispatch('click');
    assert.ok(dialog.open&&dialog.classList.has('visible')&&close.focused);
    assert.equal(trigger['aria-expanded'],'true');
  };
  const finished=()=>{
    assert.ok(!dialog.open&&!dialog.classList.has('visible')&&trigger.focused);
    assert.equal(trigger['aria-expanded'],'false');
  };
  const afterAnimation=()=>{
    assert.ok(dialog.open&&!dialog.classList.has('visible'));
    sheet.dispatch('transitionend',{propertyName:'transform'});
    finished();
  };
  open();
  assert.ok(dialog.dispatch('keydown',{key:'Tab',target:book}).prevented&&logo.focused);
  assert.ok(dialog.dispatch('keydown',{key:'Tab',shiftKey:true,target:logo}).prevented&&book.focused);
  assert.ok(dialog.dispatch('cancel').prevented);
  afterAnimation();
  open();dialog.dispatch('click',{target:sheet});assert.ok(dialog.open);
  dialog.dispatch('click');afterAnimation();
  open();close.dispatch('click');afterAnimation();
  open();dialog.dispatch('click',{target:{closest:()=>book}});finished();
  reduced.matches=true;
  open();close.dispatch('click');finished();
  open();controller.abort();finished();
});

test('Five intervals follow the neutral overview, in either direction',()=>{
  for(const height of [390,568,667,740,768,844,900,1034,1080]){
    const range=Math.max(520,.82*height);
    const steps=[-.5,0,.01,.21,.41,.61,.81,1,1.2,.7,.43,.05,0];
    assert.deepEqual(steps.map(progress=>motion.treatmentAt(range*progress,range,5)),[-1,-1,0,1,2,3,4,4,4,3,2,0,-1]);
  }
  assert.equal(motion.treatmentAt(100,0,5),-1);
  assert.ok(!html.includes('class="treatment-row chosen"'));
  assert.equal(html.match(/class="therapy-select"[^>]+aria-expanded="false"/g).length,5);
});
test('Roots fills the usable viewport and keeps the HD source until playback is requested',()=>{
  assert.ok(css.includes('min-height:100dvh'));
  assert.ok(css.includes('url("roots-still.webp")'));
  assert.match(html,/class="roots-play"[^>]*aria-pressed="false"/);
  assert.match(css,/\.roots-play\[aria-pressed="true"\] \+ \.roots-art\{background-image:var\(--roots-motion\),var\(--roots-still\)/);
  assert.ok(!css.includes('45vw,730px'));
});
test('Treatment sources, enlarged emblem and booking routes are present',()=>{
  assert.ok(!css.includes('.arrival.scrub'));
  assert.ok(css.includes('clamp(192px,19.2vw,350px)'));
  assert.ok(!css.toLowerCase().includes('#ff'+'6a2b'));
  for(const t of treatments){
    const src=['swedana','mukha-lepa'].includes(t.photo)?'steam-and-facial.png':t.photo+'-2048.webp';
    assert.ok(html.includes('src="/assets/'+src+'"'));
    assert.ok(read('treatments/'+t.slug+'/index.html').includes('src="/assets/'+src+'"'));
    for(const ending of ['#appointment','&amp;enquiry=1#appointment'])
      assert.ok(html.includes('/contact/?treatment='+t.slug+ending));
  }
});
