// Package the built pages as a single, offline review copy. Production uses dist with server.mjs.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {gallery} from './src/content.mjs';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const read=p=>readFileSync('dist/'+p,'utf8');
const asset=(file,type='image/webp')=>'data:'+type+';base64,'+readFileSync('dist/assets/'+file).toString('base64');
let css=read('assets/styles.css').replace('url("roots-still.webp")','url("'+asset("roots-still.webp")+'")').replace(/url\(([^)]+\.woff2)\)/g,(_,file)=>'url('+asset(file,'font/woff2')+')');
if(existsSync('dist/assets/roots-motion.webp')){
  css+='.roots-play{display:grid}.roots-art{--roots-motion:url("'+asset('roots-motion.webp','image/webp')+'")}';
}
const main=read('assets/main.js');
const form=read('assets/form.js');
const data={},img={pair:asset('steam-and-facial.png','image/png'),ayura:asset('ayura.jpg','image/jpeg'),
  'ayura-forest':asset('ayura-forest.webp'),still:asset('lotus-still.svg','image/svg+xml'),
  turn:asset('lotus-turn.svg','image/svg+xml')};
for(const name of gallery){
  const width=['swedana','mukha-lepa'].includes(name)?880:['pinda-sweda','shirodhara','abhyanga','steamed-poultices','scalp-massage'].includes(name)?2048:['island-oils','pavilion'].includes(name)?1920:1200;
  img[name]=asset(name+'-'+width+'.webp');
}
for(const m of read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)){
  const page=new URL(m[1]),html=read(page.pathname.slice(1)+'index.html');
  const title=html.match(/<title>(.*?)<\/title>/)[1].replaceAll('&amp;','&');
  let body=html.match(/<body[^>]*>([\s\S]*?)<\/body>/)[1]
    .replaceAll('src="/assets/steam-and-facial.png"','data-img="pair"')
    .replaceAll('"/assets/steam-and-facial.png"','"pair"')
    .replace(/src="\/assets\/lotus-still\.svg"/g,'data-img="still"')
    .replace(/data-turn="\/assets\/lotus-turn\.svg"/g,'data-turn="turn"')
    .replace(/src="[./]+assets\/ayura\.jpg"/g,'data-img="ayura"')
    .replace(/ (?:data-)?srcset="[^"]+"/g,'')
    .replace(/((?:data-)?src|\"url\":\s*)=?\"[./]+assets\/([a-z-]+?)(?:-\d+)?\.webp\"/g,(_,attr,key)=>attr.includes('url')?'"url":"'+key+'"':(attr==='src'?'data-img':'data-future')+'="'+key+'"')
    .replace(/href="([^"]+)"/g,(_,v)=>{
      const target=new URL(v,page);
      return target.origin===page.origin?'href="#'+target.pathname+target.search+target.hash+'"':'href="'+v+'"';
    });
  data[page.pathname]={title,body};
}
const safe=v=>JSON.stringify(v).replaceAll('<','\\u003c');
const html=`<!doctype html>
<html lang="en-LK" data-fade-transition><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>AYURA · Offline preview</title><style>${css}</style></head>
<body><noscript>Enable JavaScript to browse this offline copy.</noscript>
<script>${read('assets/gsap.min.js')}</script>
<script>${read('assets/ScrollTrigger.min.js')}</script>
<script>${read('assets/transitions.js')}</script>
<script>
let listeners;
${read('assets/schedule.js')}
const img=${safe(img)};
const content=${safe(data)};
let currentURL='';
function render(route){
  const page=content[route.pathname];
  if(currentURL!==route.pathname+route.search){
    listeners?.abort();
    listeners=new AbortController();
    window.AYURA_OFFLINE={events:{signal:listeners.signal},images:img,search:route.search};
    currentURL=route.pathname+route.search;
    document.title=page.title;
    document.body.className=route.pathname==='/'?'home':'inside';
    document.body.innerHTML=page.body;
    for(const el of document.querySelectorAll('[data-img]'))el.src=img[el.dataset.img];
    for(const el of document.querySelectorAll('[data-future]'))el.dataset.src=img[el.dataset.future];
    ${main}
    if(document.querySelector('#request')){
      ${form}
    }
    document.getElementById('main').focus({preventScroll:true});
  }
  if(route.hash)document.getElementById(route.hash.slice(1))?.scrollIntoView({behavior:'instant'});
  else window.scrollTo({top:0,behavior:'instant'});
}
function visit(){
  let route;
  try{route=new URL(location.hash.slice(1)||'/','https://offline.invalid/')}catch{return}
  if(!Object.hasOwn(content,route.pathname))route=new URL('https://offline.invalid/');
  if(currentURL&&currentURL!==route.pathname+route.search&&document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const transition=document.startViewTransition(()=>render(route));
    transition.ready.catch(()=>{});
  }else render(route);
}
window.addEventListener('hashchange',visit);
document.addEventListener('click',e=>{
  const link=e.target.closest('a');
  if(link&&link.getAttribute('href')===location.hash&&!link.hasAttribute('data-roots-link'))visit();
});
visit();
</script></body></html>`;
writeFileSync(process.argv[2]||'AYURA.html',html);
console.log('Prepared the offline preview.');
