import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {Readable} from 'node:stream';
import {randomBytes} from 'node:crypto';
import {handle,validate,readRequest} from '../local-server.mjs';
import {treatments,discovery} from '../src/content.mjs';
import schedule from '../dist/assets/schedule.js';

const base='https://'+JSON.parse(readFileSync('src/clinic.json')).domain;
async function request(url,body,dir,host=base,method=body?'POST':'GET'){
  const req=Readable.from(body?[Buffer.from(JSON.stringify(body))]:[]);
  req.method=method;req.url=url;req.socket={remoteAddress:'127.0.0.1'};
  req.headers={host:new URL(base).host,origin:host,'content-type':'application/json'};
  let status,headers,data;
  await handle(req,{writeHead(st,h){status=st;headers=h},end(d){data=d}},dir);
  return {status,headers,body:String(data),data};
}
const fresh=()=>({name:'Test guest',phone:'+94 77 000 0000',email:'guest@example.test',
  treatment:treatments[0].slug,date:'2099-01-01',time:'18:00',mode:'appointment',
  requestID:randomBytes(16).toString('hex'),consent:true,notes:'Sample notes only',source:discovery[1]});
test('All eight canonical pages, navigation, alt text, schema, images and internal links',async()=>{
  const map=await request('/sitemap.xml');
  const pages=[...map.body.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
  assert.equal(new Set(pages).size,8);
  const titles=new Set(),descriptions=new Set(),resources=new Set(),anchors=[];
  const documents=new Map();
  for(const url of pages){
    assert.ok(url.startsWith(base+'/'));
    const path=new URL(url).pathname;
    const {status,body}=await request(path);
    documents.set(path,body);
    assert.equal(status,200);
    assert.ok(body.includes('rel="canonical" href="'+url+'"'));
    assert.equal(body.match(/<h1\b/g).length,1);
    assert.doesNotMatch(body,/\[(Brand|Therapist|Street)|google\.com\/search|undefined|lorem ipsum/i);
    titles.add(body.match(/<title>(.+?)<\/title>/)[1]);
    descriptions.add(body.match(/name="description" content="(.+?)"/)[1]);
    const data=JSON.parse(body.match(/application\/ld\+json">(.+?)<\/script>/)[1]);
    if(path==='/'||path==='/contact/'){
      assert.equal(data['@type'],'HealthAndBeautyBusiness');
      assert.equal(data.address.addressLocality,'Colombo');
      for(const key of ['email','telephone'])if(data[key])assert.ok(body.includes(data[key]));
    }else if(path.startsWith('/treatments/')){
      assert.equal(data['@type'],'Service');
      assert.ok(body.includes('contact/?treatment='));
      assert.equal((body.match(/<li><svg[^>]*width="22"/g)||[]).length,3);
    }
    const ids=[...body.matchAll(/ id="([^"]+)"/g)].map(x=>x[1]);
    assert.equal(ids.length,new Set(ids).size);
    for(const m of body.matchAll(/<img [^>]*>/g)){
      assert.match(m[0],/alt="(?!none")/);assert.match(m[0],/width=/);assert.match(m[0],/height=/);
    }
    for(const m of body.matchAll(/(?:href|src)="([^"]+)"/g)){
      const u=new URL(m[1],url);
      if(u.origin===base){resources.add(u.pathname);if(u.hash)anchors.push(u)}
    }
    for(const m of body.matchAll(/srcset="([^"]+)"/g)){
      for(const item of m[1].split(','))resources.add(new URL(item.trim().split(' ')[0],url).pathname);
    }
    const gallery=body.match(/id="pictures">(.+?)<\/script>/);
    if(gallery)for(const photo of JSON.parse(gallery[1]))resources.add(new URL(photo.url,url).pathname);
  }
  assert.equal(titles.size,8);assert.equal(descriptions.size,8);
  for(const item of resources)assert.equal((await request(item)).status,200,item);
  for(const u of anchors)assert.ok(documents.get(u.pathname)?.includes('id="'+u.hash.slice(1)+'"'),u.href);
  assert.match((await request('/robots.txt')).body,/OAI-SearchBot\nAllow: \//);
  assert.match((await request('/robots.txt')).body,/GPTBot\nDisallow: \//);
  console.log('Checked',resources.size,'distinct destinations and',anchors.length,'fragment links.');
});
test('Unknown routes, private files and server code are never published',async()=>{
  for(const url of ['/not-found/','/private/inbox.key','/src/clinic.json','/local-server.mjs','/assets/../src/content.mjs']){
    const res=await request(url);
    assert.equal(res.status,404);
    assert.ok(res.body.includes('noindex'));
  }
  assert.equal((await request('/contact')).headers.Location,'/contact/');
  assert.equal((await request('/our-story/index.html')).headers.Location,'/our-story/');
});
test('Hours follow Colombo time, duration, date boundaries and future dates',()=>{
  const now=new Date('2026-12-15T12:29:00Z');
  assert.deepEqual(schedule.local(now),{date:'2026-12-15',time:'17:59'});
  assert.deepEqual(schedule.slots('2026-12-15',60,now),['18:00']);
  assert.equal(schedule.slots('2026-12-15',45,now).at(-1),'18:15');
  assert.equal(schedule.slots('2026-12-16',20,now)[0],'09:00');
  assert.equal(schedule.slots('2026-12-16',20,now).at(-1),'18:30');
  assert.deepEqual(schedule.slots('2026-12-14',60,now),[]);
  assert.deepEqual(schedule.slots('2027-02-29',60,now),[]);
  assert.deepEqual(schedule.slots('2026-12-15',60,new Date('2026-12-15T12:30:00Z')),[]);
});
test('Validation covers all services, sources, help, enquiries and health note consent',()=>{
  for(const service of [...treatments.map(t=>t.slug),'help']){
    for(const source of discovery)assert.equal(validate({...fresh(),treatment:service,source}),undefined);
  }
  for(const failure of [{name:' '},{phone:'!!!'},{email:'bad'},{source:'bad'},{notes:'a'.repeat(601)},{time:'18:45'},{date:'2000-01-01'},{consent:false},{mode:'enquiry'},{treatment:'unknown'}])
    assert.ok(validate({...fresh(),...failure}));
  assert.equal(validate({...fresh(),mode:'enquiry',question:'Do you have a morning slot?'}),undefined);
});
test('POST, duplicate handling, encrypted inbox, enquiry privacy, errors',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'ayura-test-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const post=(body,origin)=>request('/api/requests',body,dir,origin);
  const d=fresh();
  assert.equal((await post(d,'https://elsewhere.example')).status,403);
  assert.equal((await post({...d,phone:''})).status,422);
  assert.equal((await post({...d,notes:'x'.repeat(11000)})).status,413);
  const ok=await post(d);
  assert.equal(ok.status,201);assert.match(ok.body,/AY-[A-F0-9]{10}/);
  assert.equal((await post(d)).body,ok.body);
  assert.equal((await post({...d,name:'Changed'})).status,409);
  const files=()=>readdirSync(dir).filter(x=>x.endsWith('.ayr')).map(x=>join(dir,x));
  assert.equal(files().length,1);
  const key=process.env.AYURA_INBOX_KEY?Buffer.from(process.env.AYURA_INBOX_KEY,'hex'):readFileSync(join(dir,'inbox.key'));
  const record=readRequest(files()[0],key);
  assert.equal(record.notes,d.notes);
  assert.equal(record.source,d.source);
  assert.equal(readFileSync(files()[0]).includes(d.email),false);
  const e={...fresh(),mode:'enquiry',question:'What is included?'};
  assert.equal((await post(e)).status,201);
  assert.equal(files().length,2);
  const saved=files().map(f=>readRequest(f,key)).find(x=>x.mode==='enquiry');
  assert.equal(saved.question,e.question);
  assert.ok(!('date' in saved)&&!('notes' in saved));
});

test('Form controller carries the selected therapy, edits, asks for consent and handles both outcomes',async t=>{
  const {runInNewContext}=await import('node:vm');
  const directory=mkdtempSync(join(tmpdir(),'ayura-controller-'));
  t.after(()=>rmSync(directory,{recursive:true,force:true}));
  function element(props={}){
    const listeners={};
    return Object.assign({dataset:{},value:'',options:[],children:[],
      focus(){},scrollIntoView(){},setAttribute(k,v){this[k]=v},
      replaceChildren(...nodes){this.children=nodes;this.options=nodes},
      append(...nodes){this.children.push(...nodes)},add(item){this.options.push(item)},
      addEventListener(event,fn){listeners[event]=fn},dispatch(event){return listeners[event]({preventDefault(){},target:this})},
      setCustomValidity(v){this.error=v}},props);
  }
  const names=['name','phone','email','treatment','date','time','notes','source','question'];
  const fields=Object.fromEntries(names.map(name=>[name,element({name})]));
  fields.namedItem=k=>fields[k];
  fields.treatment.options=treatments.map(x=>({text:x.name,value:x.slug,dataset:{minutes:x.minutes}}));
  Object.defineProperty(fields.treatment,'selectedOptions',{get(){return this.options.filter(o=>o.value===this.value)}});
  const form=element({elements:fields,reset(){},action:'/api/requests',reportValidity:()=>names.every(k=>!fields[k].error)});
  const nodes={'#request':form};
  const query=s=>nodes[s]??=element();
  const modes=['appointment','enquiry'].map(mode=>element({dataset:{mode}}));
  const labels=['date','time','notes','question'].map(k=>element({
    classList:{contains:v=>v==='appt'&&k!=='question'},querySelector:()=>fields[k]}));
  let sends=0;
  const env={
    window:{AyuraSchedule:schedule},location:{search:'?treatment=shirodhara-therapy',protocol:'http:'},
    document:{querySelector:query,querySelectorAll:s=>s==='[data-mode]'?modes:labels,createElement:()=>element()},
    Option:class{constructor(text,value){this.text=text;this.value=value}},
    FormData:class{constructor(){return names.filter(k=>!fields[k].disabled).map(k=>[k,fields[k].value])}},
    crypto:globalThis.crypto,URLSearchParams,AbortSignal,
    fetch:async(url,params)=>{
      sends++;
      const r=await request(url,JSON.parse(params.body),directory);
      return {ok:r.status===201,json:async()=>JSON.parse(r.body)};
    }
  };
  runInNewContext(readFileSync('dist/assets/form.js','utf8'),env);
  assert.equal(fields.treatment.value,'shirodhara-therapy');
  for(const [k,v] of Object.entries(fresh()))if(names.includes(k)&&k!=='treatment')fields[k].value=v;
  form.dispatch('submit');
  assert.equal(query('.review').hidden,false);
  assert.ok(query('.summary').children.some(line=>line.children[1].textContent==='Shirodhara'));
  query('#edit').onclick();assert.equal(form.hidden,false);
  form.dispatch('submit');
  await query('#send').onclick();assert.equal(sends,0);
  query('#agree').checked=true;
  await query('#send').onclick();
  assert.equal(query('.success').hidden,false);
  assert.match(query('#receipt').textContent,/AY-[A-F0-9]{10}/);
  query('#another').onclick();
  modes[1].dispatch('click');
  assert.equal(fields.date.disabled,true);
  assert.equal(fields.question.disabled,false);
  fields.question.value='What oils do you use?';
  form.dispatch('submit');
  query('#agree').checked=true;
  await query('#send').onclick();assert.equal(sends,2);
  assert.equal(query('.success').hidden,false);
  assert.ok(query('#receipt').textContent.includes('respond'));
});
