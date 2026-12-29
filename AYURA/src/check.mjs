// Run with Node 18+ after building. Works offline with no packages.
import {existsSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {families,treatments} from './catalog.mjs'
const paths=['','our-story/','contact/',...families.map(f=>'categories/'+f.id+'/'),...Object.keys(treatments).map(key=>key+'/')]
const read=p=>readFileSync('dist'+p,'utf8')
const refs=new Map()
const titles=new Set()
let links=0
for(const lang of ['','si/'])for(const path of paths){
  const url='/'+lang+path
  const html=read(url+'index.html')
  const title=html.match(/<title>(.*?)<\/title>/)[1]
  assert(!titles.has(title),url+' duplicate page title')
  titles.add(title)
  assert(!/undefined|NaN|\[object Object\]|#FF6A2B|LKR|data-price|\bIngredients\b/i.test(html),url)
  for(const key of ['<h1>','<main ','<footer>','name="description"','class="support"','id="drawer"','id="chat"','/assets/turn.svg']){
    assert.equal(html.split(key).length,2,url+' '+key)
  }
  const ids=[...html.matchAll(/\sid="(.*?)"/g)].map(m=>m[1])
  assert.equal(ids.length,new Set(ids).size,url+' duplicate IDs')
  const header=html.match(/<header class="glass"[^>]*>([\s\S]*?)<\/header>/)[1]
  const languages=header.match(/<div class="languages"[^>]*>(.*?)<\/div>/)[1]
  assert.equal(html.match(/<a [^>]*hreflang=/g)?.length,2,url+' duplicate language links')
  assert(!html.match(/<dialog id="drawer"[\s\S]*?<\/dialog>/)[0].includes('hreflang='),url+' language link in menu')
  const buttons=[...languages.matchAll(/<a lang="(en|si)" hreflang="\1" href="([^"]+)"([^>]*)>(.*?)<\/a>/g)]
  assert.equal(buttons.length,2,url+' language controls')
  for(const [index,code] of ['en','si'].entries()){
    const [,language,href,attrs,label]=buttons[index]
    assert.equal(language,code)
    assert.equal(href,(code==='si'?'/si/':'/')+path,url+' translation')
    assert.equal(attrs.includes('aria-current="page"'),href===url)
    assert.equal(label.includes('i-check'),href===url)
    assert(label.endsWith(code==='si'?'සිංහල':'English'))
  }
  if(!path){
    for(const section of ['roots','mission','vision','treatments','expect','faq',...families.map(f=>f.id)])assert(ids.includes(section))
    const vision=html.match(/id="vision">[\s\S]*?<h2>(.*?)<\/h2>/)[1].replace(/<[^>]+>/g,'')
    assert.equal(vision,lang?'ශ්‍රී ලාංකික ආයුර්වේද සම්බාහනය ඔබේ ජීවිතයට':'To make traditional Sri Lankan massage a trusted part of everyday life in Colombo.')
  }
  const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])
  assert.equal(schema[0].name,'AYURA')
  for(const [,link] of html.matchAll(/(?:href|src|srcset)="([^"]+)"/g)){
    const {pathname,hash}=new URL(link,'https://example.test'+url)
    const p=pathname.endsWith('/')?pathname+'index.html':pathname
    assert(existsSync('dist'+p),url+' missing '+p)
    if(hash)assert(read(p).includes('id="'+hash.slice(1)+'"'),url+' broken '+link)
    links++
  }
  for(const key of paths.slice(3)){
    assert(html.split('<footer>')[1].includes('href="/'+lang+key+'"'),url+' footer '+key)
  }
  refs.set(url,true)
}
for(const [,asset] of read('/site.css').matchAll(/url\((\/assets\/[^)]+)\)/g))assert(existsSync('dist'+asset),asset)
assert.equal(refs.size,36)
console.log('Passed '+refs.size+' pages and '+links+' link and asset checks.')
