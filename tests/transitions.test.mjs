import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createRequire} from 'node:module';
import {treatments} from '../src/content.mjs';
const require=createRequire(import.meta.url);
const read=p=>readFileSync('dist/'+p,'utf8');
const home=read('index.html'),js=read('assets/transitions.js'),css=read('assets/styles.css');
const title='AYURA – Sri Lankan Ayurveda for Natural Longevity | Colombo';
const meta='Pure Sri Lankan oils, certified Ayurvedic care, and a life free from pain. Book AYURA Colombo’s five signature treatments: Abhyanga, Shirodhara, Pinda Sweda, Swedana, and Mukha Lepa.';

test('Exact homepage search text, brand colors and five CSS arrow reveals',()=>{
  assert.ok(home.includes('<title>'+title+'</title>'));
  assert.ok(home.includes('name="description" content="'+meta+'"'));
  assert.ok(home.includes('property="og:description" content="'+meta+'"'));
  for(const hex of ['#0B3B3C','#F1E3C8','#F2B277','#97C49E'])assert.ok(css.includes(hex));
  for(const name of ['button-02','circle','inner','therapy-select','row-panel']){
    assert.equal(home.split('class="'+name+'"').length-1,5);
  }
  for(const k of ['width: calc(100% - 52px)','scale: 0','0.3s var(--ease-out-quart) 0.1s','translateX(-100%)','backdrop-filter:blur(22px)','background:var(--apricot)'])assert.ok(css.includes(k),k);
  assert.match(read('assets/lotus-turn.svg'),/animation:turn 3\.6s/);
  assert.match(home,/class="arrival"[\s\S]+id="roots"[\s\S]+id="mission" data-st-01="reveal"[\s\S]+id="vision" data-st-01="parallax"[\s\S]+id="treatments"/);
});

test('Single page shell, correct load order, compatible destinations and two-step timing',()=>{
  for(const name of ['index.html','our-story/index.html','404.html','contact/index.html',...treatments.map(x=>'treatments/'+x.slug+'/index.html')]){
    const html=read(name);
    assert.equal(html.split('data-fade-page').length,2);
    assert.equal(html.split('data-persistent-header').length,2);
    assert.ok(!/<a [^>]*href="\/contact\/[^"]*"[^>]*data-fade-link/.test(html));
    if(name==='404.html'||name.startsWith('contact/')){
      assert.ok(!html.includes('data-fade-transition'));continue;
    }
    assert.match(html,/<html [^>]*data-fade-transition/);
    assert.match(html,/gsap\.min\.js[\s\S]*ScrollTrigger\.min\.js[\s\S]*transitions\.js[\s\S]*main\.js/);
    assert.ok(html.includes('data-fade-page tabindex="-1"'));
    assert.ok(!html.includes('<base '));
  }
  for(const k of ['--fade-duration: 0.5s','blur(7px)','fade-page-in var(--fade-duration) var(--fade-ease) var(--fade-duration) both','view-transition-name: fade-header','mix-blend-mode: normal'])assert.ok(css.includes(k),k);
  assert.equal(require('../dist/assets/gsap.min.js').gsap.version,'3.15.1');
  assert.equal(require('../dist/assets/ScrollTrigger.min.js').ScrollTrigger.version,'3.15.1');
});

// Test the real transition resolver with recorded ScrollTrigger calls, without a compositor.
class Element {
  constructor(mode,settings={}){
    this.mode=mode;this.style={};this.dataset=settings;this.offsetHeight=770;
  }
  getAttribute(k){if(k==='data-st-01')return this.mode}
  setAttribute(k,v){this[k]=v}
  querySelector(){return this.overlay}
  append(node){this.overlay=node}
}
class Document {
  constructor(sections){this.sections=sections}
  createElement(){return new Element()}
  querySelectorAll(){return this.sections.filter(s=>s.mode)}
}
function resolve(sections,{mobile=false,strategy='simplify'}={}){
  const log={pins:[],anim:[],timelines:[]};
  sections.forEach((s,i)=>{s.previousElementSibling=sections[i-1];s.nextElementSibling=sections[i+1]});
  const document=new Document(sections);
  const gsap={registerPlugin(){},set:(s,p)=>Object.assign(s.style,p),
    to:(s,p)=>log.anim.push([s,p]),
    timeline:({scrollTrigger})=>{
      log.timelines.push(scrollTrigger);
      return {fromTo:(s,start,end)=>log.anim.push([s,end,start]),to(s,p){log.anim.push([s,p]);return this}};
    }};
  const env={Element,Document,document,gsap,getComputedStyle:el=>({position:el.style.position||'static'}),
    matchMedia:()=>({matches:mobile}),ScrollTrigger:{create:options=>log.pins.push(options)}};
  env.window=env;
  runInNewContext(js,env);
  env.AyuraTransitions.sectionTransition01(document,{mobile:{strategy}});
  return log;
}
test('Desktop reveal, pin, parallax, overlay bounds and missing sibling guards',()=>{
  const first=new Element('reveal'),last=new Element('pin');
  assert.equal(resolve([first,last]).pins.length,0);
  assert.deepEqual(first.style,{});
  assert.equal(resolve([new Element('parallax')]).anim.length,0);
  const roots=new Element(),mission=new Element('reveal',{stY:'145',stOpacity:'.45',stOverlay:'#062c2e'});
  const vision=new Element('parallax',{stY:'300',stOpacity:'1.2'}),cards=new Element();
  const log=resolve([roots,mission,vision,cards]);
  assert.equal(mission.style.position,'sticky');
  assert.equal(roots.style.zIndex,1);
  assert.equal(log.timelines[0].trigger,roots);
  assert.equal(log.timelines[0].end(),'+=770');
  assert.equal(log.anim[0][2].y,145);
  assert.equal(mission.overlay.style.opacity,.45);
  assert.equal(mission.overlay.style.background,'#062c2e');
  assert.equal(log.timelines[1].trigger,cards);
  assert.equal(log.anim[2][1].y,300);
  assert.equal(log.anim[3][1].opacity,1);
  const old=vision.overlay;resolve([roots,mission,vision,cards]);
  assert.ok(old===vision.overlay);
  const pin=new Element('pin',{stY:'900'});
  const pinned=resolve([pin,cards]);
  assert.equal(pinned.pins[0].trigger,cards);
  assert.equal(pinned.pins[0].pinSpacing,false);
  assert.equal(pinned.anim.length,0);
});
test('Mobile simplifies Mission and pins Vision, with explicit same and disable strategies',()=>{
  const sections=[new Element(),new Element('reveal',{stY:'145',stOpacity:'.45'}),new Element('parallax',{stOpacity:'.55'}),new Element()];
  const log=resolve(sections,{mobile:true});
  assert.equal(log.pins[0].pin,sections[2]);
  assert.equal(log.anim.length,2);
  assert.equal(log.anim[0][1].opacity,0);
  assert.equal(log.anim[1][1].opacity,.55);
  const same=resolve(sections,{mobile:true,strategy:'same'});
  assert.equal(same.anim[2][1].y,400);
  assert.equal(resolve(sections,{mobile:true,strategy:'disable'}).anim.length,0);
});

test('The emblem starts once at 40% visibility and falls back to the still with reduced motion',()=>{
  let observer;
  const fake={module:{},IntersectionObserver:class{
    constructor(fn){this.show=ratio=>fn([{isIntersecting:true,intersectionRatio:ratio}]);observer=this}
    observe(){}disconnect(){this.done=true}
  }};
  fake.window=fake;
  runInNewContext(read('assets/main.js'),fake);
  const img={getAttribute:()=>'/still',dataset:{turn:'/turn'},src:'/still',addEventListener(){}};
  fake.document={querySelector:()=>img};
  const reduced=new EventTarget();
  fake.module.exports.footerTurn(reduced,{},null);
  observer.show(.39);assert.equal(img.src,'/still');
  observer.show(.4);assert.ok(observer.done);assert.equal(img.src,'/turn');
  reduced.matches=true;reduced.dispatchEvent(new Event('change'));assert.equal(img.src,'/still');
});
