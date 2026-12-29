import {createServer} from 'node:http';
import {createCipheriv,createDecipheriv,createHash,randomBytes} from 'node:crypto';
import {readFileSync,readdirSync,writeFileSync,mkdirSync,existsSync,linkSync,unlinkSync} from 'node:fs';
import {resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {treatments,discovery} from './src/content.mjs';
import schedule from './dist/assets/schedule.js';

const bilingual=process.argv.includes('--bilingual');
const root=fileURLToPath(new URL(bilingual?'./AYURA/dist/':'./dist/',import.meta.url));
const inbox=resolve(process.env.AYURA_INBOX||fileURLToPath(new URL('./private/',import.meta.url)));
const publiclyServed=new Set(readdirSync(root,{recursive:true,withFileTypes:true})
  .filter(x=>x.isFile()).map(x=>resolve(x.parentPath,x.name).slice(root.length-1).split(sep).join('/')));
const types={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',
  xml:'application/xml; charset=utf-8',txt:'text/plain; charset=utf-8',png:'image/png',jpg:'image/jpeg',
  jpeg:'image/jpeg',ttf:'font/ttf',gif:'image/gif',svg:'image/svg+xml',webp:'image/webp',woff2:'font/woff2'};
const headers={'X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin',
  'X-Frame-Options':'DENY','Permissions-Policy':'camera=(), microphone=(), geolocation=()',
  'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'"};
const field=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.length<=max&&!/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(v);
export function validate(d,now=new Date()){
  if(!d||typeof d!=='object'||!field(d.requestID,32)||!/^[a-f0-9]{32}$/.test(d.requestID)||d.consent!==true)
    return 'Please review your details and consent before sending.';
  if(!field(d.name,100)||!field(d.phone,25)||!schedule.telephone(d.phone)||!field(d.email,150)||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))
    return 'Check your name, phone and email.';
  const service=treatments.find(x=>x.slug===d.treatment);
  if(!service&&d.treatment!=='help')return 'Please choose a treatment or Help me choose.';
  if(!discovery.includes(d.source))return 'Select how you first discovered AYURA.';
  if(d.mode==='appointment'){
    if(!field(d.date,10)||!field(d.time,5)||!schedule.slots(d.date,service?.minutes||60,now).includes(d.time))
      return 'Please choose a future time within opening hours.';
    if(d.notes!==undefined&&d.notes!==''&&!field(d.notes,600))return 'Check the length of your notes.';
  }else if(d.mode!=='enquiry'||!field(d.question,700))return 'Please add your question.';
}
function keyFor(dir){
  if((resolve(dir)+sep).startsWith(root))throw Error('Use an inbox outside dist.');
  const envKey=process.env.AYURA_INBOX_KEY;
  if(envKey){
    if(!/^[0-9a-f]{64}$/i.test(envKey))throw Error('AYURA_INBOX_KEY needs 64 hexadecimal characters.');
    return Buffer.from(envKey,'hex');
  }
  const name=resolve(dir,'inbox.key');
  if(!existsSync(name)){
    if(readdirSync(dir).some(x=>x.endsWith('.ayr')))throw Error('The original inbox key is required.');
    writeFileSync(name,randomBytes(32),{mode:0o600,flag:'wx'});
  }
  return readFileSync(name);
}
export function readRequest(file,key){
  const data=readFileSync(file);
  const decipher=createDecipheriv('aes-256-gcm',key,data.subarray(0,12));
  decipher.setAuthTag(data.subarray(12,28));
  return JSON.parse(Buffer.concat([decipher.update(data.subarray(28)),decipher.final()]).toString('utf8'));
}
export function record(d,dir=inbox){
  if((resolve(dir)+sep).startsWith(root))throw Error('Choose a private inbox outside dist.');
  mkdirSync(dir,{recursive:true,mode:0o700});
  const key=keyFor(dir);
  const id=createHash('sha256').update(d.requestID).digest('hex');
  const file=resolve(dir,id+'.ayr'),ref='AY-'+id.slice(0,10).toUpperCase();
  const entry={reference:ref,received:new Date().toISOString(),consent:true,mode:d.mode,name:d.name,
    email:d.email,phone:d.phone,treatment:d.treatment,source:d.source,
    ...(d.mode==='appointment'?{date:d.date,time:d.time,notes:d.notes||''}:{question:d.question})};
  if(existsSync(file)){
    const prev=readRequest(file,key);
    return JSON.stringify({...prev,received:''})===JSON.stringify({...entry,received:''})?ref:null;
  }
  const nonce=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,nonce);
  const body=Buffer.concat([cipher.update(JSON.stringify(entry),'utf8'),cipher.final()]);
  const temp=file+'.'+randomBytes(8).toString('hex')+'.tmp';
  writeFileSync(temp,Buffer.concat([nonce,cipher.getAuthTag(),body]),{flag:'wx',mode:0o600});
  try{linkSync(temp,file)}finally{unlinkSync(temp)}
  return ref;
}
const attempts=new Map();
function limit(ip){
  const now=Date.now();
  if(attempts.size>2000)for(const [addr,r] of attempts)if(now>=r.until)attempts.delete(addr);
  let r=attempts.get(ip);
  if(!r||now>=r.until){
    r={until:now+60000,n:0};attempts.set(ip,r);
  }
  return ++r.n>12;
}
export async function handle(req,res,dir=inbox){
  const respond=(status,type,content,extra={})=>{
    res.writeHead(status,{...headers,'Content-Type':type,'Cache-Control':'no-store',...extra});
    res.end(req.method==='HEAD'?undefined:content);
  };
  const answer=(status,obj)=>respond(status,'application/json; charset=utf-8',JSON.stringify(obj));
  const error=(status,msg)=>answer(status,{error:msg});
  try{
    const url=new URL(req.url,'http://localhost');
    if(url.pathname==='/api/requests'){
      if(req.method!=='POST')return error(405,'Use the enquiry form.');
      if(req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin')
        return error(403,'Please send this form from the AYURA website.');
      if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)
        return error(403,'Please send this form from the AYURA website.');
      if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return error(415,'JSON required.');
      if(limit(req.socket.remoteAddress))return error(429,'Please wait a minute and try again.');
      let size=0,chunks=[];
      for await(const chunk of req){
        size+=chunk.length;
        if(size>10000)return error(413,'Please shorten the message.');
        chunks.push(chunk);
      }
      let d;
      try{d=JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{return error(400,'Invalid request.')}
      const problem=validate(d);
      if(problem)return error(422,problem);
      const reference=record(d,dir);
      return reference?answer(201,{reference}):error(409,'Review the updated details before trying again.');
    }
    if(!['GET','HEAD'].includes(req.method))return error(405,'Method not allowed.');
    let path=url.pathname;
    if(bilingual && path.startsWith('/treatments/'))return respond(307,types.txt,'',{'Location':'/#treatments'});
    if(path.startsWith('//')&&bilingual)return respond(404,types.txt,'Page not found');
    if(path.startsWith('//'))return respond(404,types.html,readFileSync(root+'404.html'));
    if(path.endsWith('/index.html'))return respond(308,types.txt,'',{'Location':path.slice(0,-10)+url.search});
    if(!path.endsWith('/')&&publiclyServed.has(path+'/index.html'))
      return respond(308,types.txt,'',{'Location':path+'/'+url.search});
    if(path.endsWith('/'))path+='index.html';
    const missing=!publiclyServed.has(path)||path==='/404.html';
    if(missing&&bilingual)return respond(404,types.txt,'Page not found');
    if(missing)path='/404.html';
    const type=types[path.split('.').at(-1)];
    if(path==='/assets/styles.css' && publiclyServed.has('/assets/roots-motion.webp')){
      const motion='.roots-play{display:grid}.roots-art{--roots-motion:url("roots-motion.webp")}@media(max-width:760px){.roots-art{--roots-motion:url("roots-motion-960.webp")}}'
        +(publiclyServed.has('/assets/services-bg.gif')?'@media(prefers-reduced-motion:no-preference){.treatment-section{background:linear-gradient(#f1e3c8d9,#f1e3c8d9),url("services-bg.gif") center/cover}}':'');
      return respond(200,type,readFileSync(root+'assets/styles.css','utf8')+'\n'+motion,{'Cache-Control':'no-cache'});
    }
    const cache=path.startsWith('/assets/')&&!/\.(js|css)$/.test(path)?'public, max-age=86400':'no-cache';
    return respond(missing?404:200,type||'application/octet-stream',readFileSync(root+path.slice(1)),{'Cache-Control':cache});
  }catch{
    return error(500,'We couldn’t save the request. Please try again later.');
  }
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  if(['inbox','stats'].includes(process.argv[2])){
    if(!existsSync(inbox)){console.log('No requests yet.')}
    else{
      const all=readdirSync(inbox).filter(x=>x.endsWith('.ayr')).map(x=>readRequest(resolve(inbox,x),keyFor(inbox)));
      if(process.argv[2]==='stats'){
        const byMonth={};
        for(const row of all){
          const month=schedule.local(new Date(row.received)).date.slice(0,7);
          const bucket=byMonth[month]??={appointments:0,enquiries:0,discovery:{}};
          bucket[row.mode==='appointment'?'appointments':'enquiries']++;
          bucket.discovery[row.source]=(bucket.discovery[row.source]||0)+1;
        }
        console.log(JSON.stringify(byMonth,null,2));
      }else console.log(JSON.stringify(all.sort((a,b)=>b.received.localeCompare(a.received)),null,2));
    }
  }else{
    const port=Number(process.env.PORT||4173);
    const server=createServer((req,res)=>handle(req,res));
    server.requestTimeout=15000;
    server.listen(port,'127.0.0.1',()=>console.log('AYURA is ready at http://127.0.0.1:'+port+'/'));
  }
}
