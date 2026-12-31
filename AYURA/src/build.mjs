import {readFileSync, mkdirSync, writeFileSync} from 'node:fs'
import {families, treatments} from './catalog.mjs'

const {text:copy,pages:meta}=JSON.parse(readFileSync('src/sinhala.json','utf8'))
const filters=readFileSync('src/filters.svg','utf8')
const paths={
  arrow:'M4 12h16m-7-7 7 7-7 7', up:'M5 19 19 5M6 5h13v13',down:'M6 9l6 6 6-6',
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  chat:'M21 11.5a9 9 0 0 1-9 9 12 12 0 0 1-4-.8L2.8 21 4 16a9 9 0 1 1 17-4.5ZM8 10h9m-9 4h5',
  drop:'M12 2C9 7 5 11.2 5 15a7 7 0 0 0 14 0c0-3.8-4-8-7-13Zm-4 13a4 4 0 0 0 4 4',
  sunset:'M2 18h20M6 21h12M6 15a6 6 0 0 1 12 0M12 2v3M3 6l2 2m14 0 2-2M1 13h2m18 0h2',
  lotus:'M12 2Q5 11 12 21Q19 11 12 2ZM9 9 4 6Q3 18 12 21Q21 18 20 6L15 9M5 15 1 14Q3 22 12 21Q21 22 23 14L19 15',
  close:'M5 5 19 19M5 19 19 5', menu:'M1 5h22M1 12h22M1 19h22', check:'M4 12.5 9.5 18 20 7'
}
function icon(i){
  return `<svg aria-hidden="true" class="icon i-${i}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.35"><path d="${paths[i]}"/></svg>`
}
const wa=`<svg viewBox="0 0 32 32" aria-hidden="true" fill="currentColor"><path fill-rule="evenodd" d="M3 29.5l1.9-6.9a13.2 13.2 0 1 1 4.9 4.8Zm7.2-4.6a11 11 0 1 0-3-2.8L6.1 26.3Z"/><path d="M11.4 9.5q-1.8 0-2.2 3c-.3 3.5 5.4 10.1 10.4 10.1 2 0 3.4-2 3.2-3.3-.2-.5-3.4-1.9-3.8-1.8-.5.1-1.4 1.8-1.8 1.8-1.3-.1-4.7-3.1-4.8-4.4.2-.5 1.5-1.6 1.3-2.1l-1.3-3.1Z"/></svg>`
const badge=k=>`<span aria-hidden="true" class="badge ${k}">${k==='ai'?'<img src="/assets/still.svg" alt="">':wa}</span>`
const photo=(file,alt='',extra='')=>`<img src="/assets/${file}.webp" alt="${alt}" ${extra}>`
const label=s=>`<div class="kicker">${s}</div>`
const link=(url,text)=>`<a class="line" href="${url}">${text} ${icon('up')}</a>`
const num=i=>String(i+1).padStart(2,'0')
const cat=f=>'categories/'+f.id
const languages=['en','si']
const routes=[]
for(const lang of languages){
  const si=lang==='si', t=(a,b)=>si?b:a
  const url=(id='home',language=lang)=>(language==='si'?'/si/':'/')+(id==='home'?'':id+'/')
  const title=id=>t(treatments[id]?.name,meta[id][0])
  const famTitle=f=>t(f.title,meta[cat(f)][0])
  const groupLabel=f=>t(f.short+(f.id==='relaxation'?' massage':' · '+f.subtitle),famTitle(f))
  const minutes=(id,i=0)=>{
    const val=treatments[id].times[i]
    return val?t(val+' min','වි. '+val):t(id==='head'?'Ask for time':'Ask AYURA','විමසන්න')
  }
  const homeText=t('Home','මුල් පිටුව'),storyText=t('Our Story','අපේ කතාව'),contactText=t('Contact Us','අප අමතන්න'),treatText=t('Treatments','සත්කාර')
  const aiText=t('Help me to choose','තෝරාගන්න උදව් කරන්න'),waText=t('Request an appointment','වේලාවක් ඉල්ලන්න')
  const city=t('Colombo, Sri Lanka','කොළඹ, ශ්‍රී ලංකාව'),hours=t('Daily, 9:00 am – 7:00 pm','දිනපතා උදේ 9 සිට සවස 7 දක්වා')
  const styleLabels=[t('All','සියල්ල'),t('Women','කාන්තාවන්'),t('Men','පිරිමින්')]
  const action=k=>`<button class="pill with-badge ${k==='ai'?'peach':''}" data-open="${k}">${badge(k)}${k==='ai'?aiText:waText}</button>`
  const actions=`<div class="actions">${action('ai')}${action('wa')}</div>`
  const crumb=name=>`<nav class="crumb"><a href="${url()}">${homeText}</a> / <span>${name}</span></nav>`
  const logo=`<a class="brand" href="${url()}" aria-label="AYURA · Live long without pain · ${homeText}"><span class="logo-flower"><img src="/assets/ayura.jpeg" alt=""></span><span class="logo-type"><img src="/assets/ayura.jpeg" alt="AYURA • Live long without pain • අභ්‍යංග, ස්වේද කර්ම සහ තුන් දොස් භංගය"></span></a>`
  function chrome(id){
    const languageButtons=languages.map(code=>{
      const active=code===lang
      return `<a lang="${code}" hreflang="${code}" href="${url(id,code)}"${active?' aria-current="page"':''}>${active?icon('check'):''}${code==='en'?'English':'සිංහල'}</a>`
    }).join('')
    return `${filters}
    <a class="skip" href="#main">${t('Skip to content','අන්තර්ගතයට යන්න')}</a>
    <header class="glass" data-persistent-header>
      ${logo}
      <div class="languages" role="group" aria-label="${t('Language','භාෂාව')}">${languageButtons}</div>
      <button class="menu" aria-label="${t('Menu','මෙනුව')}" aria-haspopup="dialog" aria-controls="drawer" aria-expanded="false"><span>${t('Menu','මෙනුව')}</span>${icon('menu')}</button>
    </header>
    <dialog id="drawer" aria-label="${t('Menu','මෙනුව')}">
      <div class="drawer-top">${logo}<button class="close" aria-label="${t('Close menu','මෙනුව වසන්න')}" autofocus>${icon('close')}</button></div>
      <nav class="drawer-links">
        <a href="${url()}">${homeText}</a><a href="${url()}#treatments">${treatText} ${icon('up')}</a>
        <div class="categories">${families.map((f,i)=>`<details name="categories" data-id="${f.id}">
          <summary><small>${num(i)}</small><span>${groupLabel(f)}</span>${icon('down')}</summary>
          <div class="fold"><div>${f.items.map(key=>`<a href="${url(key)}"><span>${title(key)}</span><small>${minutes(key)}</small>${icon('up')}</a>`).join('')}
          <a class="all-link" href="${url(cat(f))}">${t('View category','සියල්ල බලන්න')} ${icon('arrow')}</a></div></div>
        </details>`).join('')}</div>
        <a href="${url('our-story')}">${storyText}</a><a href="${url('contact')}">${contactText}</a>
      </nav>${actions}
    </dialog>
    <aside class="support" aria-label="${t('Get in touch','අප අමතන්න')}">
      ${['ai','wa'].map(k=>`<button data-open="${k}" aria-label="${k==='ai'?'AI · '+aiText:'WhatsApp · '+waText}" title="${k==='ai'?aiText:waText}">${badge(k)}</button>`).join('')}
    </aside>
    <dialog id="chat" aria-labelledby="chat-name">
      <div class="chat-head"><strong id="chat-name"></strong><button class="close" aria-label="${t('Close','වසන්න')}" autofocus>${icon('close')}</button></div>
      <div class="chat-body">
        <section data-chat="ai">
          <strong>${t('Where would you like us to focus?','වැඩි අවධානයක් ඕනෑ කොතැනටද?')}</strong>
          ${[t('Back or shoulders','පිට හෝ උරහිස්'),t('Hands, knees or feet','අත්, දණහිස් හෝ පාද'),t('Head, face or body','හිස, මුහුණ හෝ සිරුර')].map((s,i)=>`<button class="choice" data-group="${i}">${s}${icon('arrow')}</button>`).join('')}
          <small>${t('Preview · Browse options from the treatment list.','පෙරදසුන · සත්කාර ලැයිස්තුවෙන් තෝරන්න.')}</small>
        </section>
        <section data-chat="options" hidden><strong>${t('Explore these massages','මෙම සම්බාහන බලන්න')}</strong>
          ${[['back','shoulder'],['palm','knee','foot'],['head','short-face','beauty-face','abdomen','full-body']].map((list,i)=>`<div data-options="${i}">${list.map(k=>`<a class="choice" href="${url(k)}">${title(k)}${icon('up')}</a>`).join('')}</div>`).join('')}
          <button class="line" data-restart>${t('Choose another area','වෙනත් ප්‍රදේශයක් තෝරන්න')}</button>
        </section>
        <section data-chat="wa" hidden>${label(t('Appointment request','වේලාවක් ඉල්ලන්න'))}
          <p class="message">${t('Hello AYURA, I’d like to request an appointment','ආයුබෝවන් AYURA, මට වේලාවක් වෙන් කරගන්න අවශ්‍යයි')}${treatments[id]?' · '+title(id):''}. ${t('Which times are available?','ලබාගත හැකි වේලාවන් මොනවාද?')}</p>
          <button data-whatsapp class="line">${t('Continue in WhatsApp','WhatsApp වෙත යන්න')} ${icon('up')}</button>
          <small role="status">${t('Preview · WhatsApp is not connected yet.','පෙරදසුන · WhatsApp තවම සම්බන්ධ කර නැත.')}</small>
          <a class="choice" href="${url('contact')}#appointment">${t('Use the appointment form','ඉල්ලුම් පත්‍රය බලන්න')}${icon('arrow')}</a>
        </section>
      </div>
    </dialog>`
  }
  const footer=`<footer>
    <div class="signature"><img class="turn" loading="lazy" width="560" height="460" src="/assets/turn.svg" alt="AYURA">
    <div class="canopy">${photo('ayura-forest','AYURA','loading="lazy" width="2171" height="724"')}</div></div>
    <div class="foot-inner">
      <nav class="foot-links" aria-label="${treatText}">${families.map(f=>`<div>
        <a class="foot-title" href="${url(cat(f))}">${t(f.short,f.si)} ${icon('up')}</a><small>${t(f.subtitle,f.short)}</small>
        ${f.items.map(id=>`<a href="${url(id)}">${title(id)}</a>`).join('')}</div>`).join('')}</nav>
      <div class="foot-contact"><div><nav><a href="${url()}">${homeText}</a><a href="${url('our-story')}">${storyText}</a><a href="${url('contact')}">${contactText}</a></nav>
      <p>${city} &nbsp; · &nbsp; ${hours}</p></div><button data-open="wa" class="line">${waText} ${icon('up')}</button></div>
      <div class="legal"><span>© 2026 AYURA</span><span>${t('Images illustrate the treatments. Individual experiences vary.','ඡායාරූප නිදර්ශන සඳහා පමණි. අත්දැකීම් පුද්ගලයා අනුව වෙනස් විය හැක.')}</span></div>
    </div></footer>`
  const base=process.env.SITE_URL?.replace(/\/$/,'')||''
  function page(id,name,description,markup,hero,qa=[]){
    const path=url(id),dir='dist'+path
    mkdirSync(dir,{recursive:true})
    routes.push(path)
    const heading=t(name,meta[id][1]),desc=t(description,meta[id][2])
    const schema=[{'@context':'https://schema.org','@type':'HealthAndBeautyBusiness',name:'AYURA',address:{'@type':'PostalAddress',addressLocality:'Colombo',addressCountry:'LK'},openingHours:'Mo-Su 09:00-19:00'}]
    if(treatments[id])schema.push({'@context':'https://schema.org','@type':'Service',name:title(id),description:desc,provider:{'@type':'Organization',name:'AYURA'}})
    if(qa.length)schema.push({'@context':'https://schema.org','@type':'FAQPage',mainEntity:qa.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))})
    writeFileSync(dir+'index.html',`<!doctype html>
<html lang="${lang}-LK" data-fade-transition>
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<style>@view-transition{navigation:auto}</style>
${path==='/'?`<script src="/language.js"></script>`:''}
<title>${heading}</title><meta name="description" content="${desc}"><meta name="theme-color" content="#0b3b3c">
<meta property="og:title" content="${heading}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${base}/assets/${hero}.webp">
<link rel="canonical" href="${base+path}">${languages.map(l=>`<link rel="alternate" hreflang="${l}-LK" href="${base+url(id,l)}">`).join('')}
<link rel="icon" href="/assets/still.svg"><link rel="preload" href="/assets/font.woff2" as="font" crossorigin><link rel="preload" href="/assets/dm.woff2" as="font" crossorigin>
<link rel="stylesheet" href="/site.css"><script type="application/ld+json">${JSON.stringify(schema)}</script>
<script type="module" src="/main.js"></script></head>
<body data-page="${id}">${chrome(id)}<main id="main" tabindex="-1" data-fade-page>${markup}</main>${footer}</body></html>`)
  }
  function arch(f,i) {
    return `<a class="arch a${i}" href="${url(cat(f))}" aria-label="${groupLabel(f)}">${photo(f.image)}
      <div><b lang="si">${f.si}</b><h3>${f.short}</h3><span>${f.subtitle}</span><i>${icon('up')}</i></div></a>`
  }
  function focus(f,i,single=false) {
    const tag=single?'h1':'h2'
    return `<section class="focus${single?' single garden':''}"${single?'':` id="${f.id}"`}>${arch(f,i)}
    <div class="focus-head"><div class="meter">${label(treatText)}<span>${num(i)} <i style="--progress:${25*(i+1)}%"></i> 04</span></div>
      <${tag}>${famTitle(f)}</${tag}><p>${t(f.intro,['වැඩි අවධානයක් ඕනෑ කොතැනටද?','ඔබට සුවපහසු උණුසුම ගැන කතා කරමු.','පාද හෝ දණහිස් සම්බාහනයක් තෝරන්න.','කෙටි විවේකයකට හෝ දිගු සත්කාරයකට.'][i])}</p>
    </div>
    <div class="focus-body"><div class="tabs" role="group" aria-label="${t('Compare durations','කාලය සසඳන්න')}">${styleLabels.map((text,j)=>`<button data-filter="${j}" aria-pressed="${j===0}">${text}</button>`).join('')}</div>
      <div class="treatment-list" aria-live="polite">${f.items.map((id,k)=>`<a href="${url(id)}" style="--n:${k}">${photo(treatments[id].image)}<strong>${title(id)}</strong><small data-times="${[0,1,2].map(idx=>minutes(id,idx)).join('|')}">${minutes(id)}</small>${icon('up')}</a>`).join('')}</div>
      ${i===1?`<p>${t('Talk to the practitioner about the area you’d like to focus on and the warmth you find comfortable.',copy[27])}</p>${link(url('contact')+'#enquiry',t('Ask the practitioner','අපෙන් විමසන්න'))}`:''}
    </div></section>`
  }
  const steps=[
    ['chat',t('A conversation','මුලින්ම ටිකක් කතා කරමු'),t('Tell us where you’d like us to focus and which areas you’d prefer us to avoid.',copy[41])],
    ['drop',t('Your massage','ඔබේ සම්බාහනය'),t('Your therapist explains each step. You can change the pace or pressure at any time.',copy[43])],
    ['sunset',t('Time to rest','ටිකක් විවේක ගන්න'),t('Take a moment to rest before you leave. Ask your therapist any questions about your visit.',copy[45])]
  ]
  const faq=[
    [t('Unsure where to start?',copy[49]),t('Choose the area you want us to focus on, or use “Help me to choose” to compare massages.',copy[50])],
    [t('Is heat or steam included?',copy[51]),t('Heat and steam are separate options. Ask about the warming step, the time it takes and whether it suits your visit.',copy[52])],
    [t('Can I change my request?',copy[53]),t('Yes. Contact AYURA with your preferred day and time so the team can check availability.',copy[54])],
    [t('When is my visit confirmed?',copy[55]),t('Your visit is confirmed when AYURA replies with your appointment date and time. Please wait for that confirmation before travelling.',copy[56])]
  ]
  const petals=`<svg viewBox="0 0 100 100" class="bloom" aria-hidden="true" overflow="visible">
    <g fill="#0b3938" stroke="#e7b46d" stroke-width=".19">
      <path d="M50 96Q8 94 11 48Q54 43 50 96Z"/><path d="M50 96Q92 94 89 48Q46 43 50 96Z"/>
      <path fill="#10453e" d="M50 96Q14 62 50 32Q86 62 50 96Z"/>
    </g></svg>`
  page('home','AYURA – Sri Lankan Ayurveda for Natural Longevity | Colombo','Explore Ayurvedic massage in Colombo. Compare Nadi, Thawili, Washpa and relaxing body massages, see session lengths and plan your visit to AYURA.',`
    <div class="journey"><div class="stage">
      <section class="scene hero">
        <picture><source media="(max-width:700px)" srcset="/assets/oils-mobile.webp">${photo('island-oils','', 'fetchpriority="high"')}</picture>
        <div class="hero-copy"><div class="location">${icon('pin')}${city}</div>
        <h1>${t('Authentic Sri Lankan<br>Ayurvedic <em>Treatments</em>','කොළඹ කලබලය මැද<br><em>ඔබටම වෙන් වූ මොහොතක්</em>')}</h1>
        <p>${t('Traditional Ayurvedic massage and herbal therapies at AYURA, with warm Sri Lankan oils chosen just for you.',copy[4])}</p>
        <a class="pill peach" href="#treatments">${t('Explore Treatments','සත්කාර බලන්න')}${icon('down')}</a></div>
      </section>
      <section class="scene roots" id="roots">
        <picture><source media="(prefers-reduced-motion:reduce)" srcset="/assets/paper.png">${photo('roots','')}</picture>
        <div class="paper"><div>${label(t('Our roots','අපේ උරුමය'))}
        <h2>${t('How Ayurveda<br>took root in<br><em>Sri Lanka</em>','පුස්කොළ පොතකින් <em>අද දවසට</em>')}</h2>
        <p>${t('Ayurveda grew alongside the island’s own healing traditions. At AYURA, we carry that connection into every visit by taking time to listen.',copy[8])}</p>
        <a class="pill" href="${url('our-story')}">${t('Read our story','අපේ කතාව කියවන්න')}${icon('arrow')}</a></div></div>
      </section>
      <section class="scene principle mission" id="mission">
        ${photo('scalp-massage')}<div>${label(t('Our mission','අපේ මෙහෙවර'))}
        <h2>${t('Before we<br class="wide"> warm the oil,<br class="wide"> <em>we listen.</em>','පළමු ස්පර්ශයට පෙර <em>අපි ඔබට සවන් දෙනවා</em>')}</h2>
        <p>${t('Our mission is to give every guest unhurried, personal care. Tell us where you feel tension and what feels comfortable. Together, we’ll choose the Sri Lankan herbs, massage oils and pressure for your session.',copy[13])}</p></div>
      </section>
      <section class="scene principle vision" id="vision">
        ${photo('pavilion')}<div>${label(t('Our vision','අපේ දැක්ම'))}
        <h2>${t('To make traditional Sri Lankan massage a trusted part of <em>everyday life</em> in Colombo.',copy[16])}</h2></div>
      </section>
      <section class="scene garden" id="treatments" tabindex="-1">
        <div class="overview">${label(treatText)}<h2>${t('Explore our <em>massages</em>','ඔබට ගැළපෙන සුව මාවත තෝරන්න')}</h2>
        <div class="arches">${families.map(arch).join('')}</div>
        <button class="explore-next">${t('Scroll to explore','පහළට යන්න')}${icon('arrow')}</button></div>
        ${families.map((f,i)=>focus(f,i)).join('')}
        <div class="group-nav" role="group" aria-label="${t('Browse massage groups','සත්කාර කාණ්ඩ බලන්න')}" hidden>
          <button data-step="-1" aria-label="${t('Previous section','පෙර කොටස')}">${icon('down')}</button>
          <span aria-live="polite"></span>
          <button data-step="1" aria-label="${t('Next section','ඊළඟ කොටස')}">${icon('down')}</button>
        </div>
      </section>${petals}
    </div></div>
    <section class="expect block" id="expect"><div class="ornament">${icon('lotus')}</div>
      <h2>${t('What to expect <em>on your visit</em>','ඔබ පැමිණි විට')}</h2>
      <div class="steps">${steps.map(([ic,h,p])=>`<article>${icon(ic)}<h3>${h}</h3><p>${p}</p></article>`).join('')}</div>
      ${actions}
    </section>
    <section class="faq block" id="faq"><div>${label(t('FAQ','ප්‍රශ්න සහ පිළිතුරු'))}<h2>${t('Before you<br class="wide"> <em>arrive</em>','එන්න කලින් දැනගන්න')}</h2></div>
      <div class="questions">${faq.map(([q,a])=>`<details name="faq"><summary>${q}</summary><div class="fold"><div><p>${a}</p></div></div></details>`).join('')}</div>
      ${link(url('contact')+'#enquiry',t('Ask AYURA','අපෙන් අහන්න'))}
    </section>`,'island-oils',faq)
  families.forEach((f,i)=>page(cat(f),f.short+' · '+f.title+' in Colombo | AYURA',f.intro+' '+f.items.map(id=>title(id)).join(', ')+'.',focus(f,i,true),f.image))

  for(const [id,x] of Object.entries(treatments)){
    const fam=families.find(f=>f.items.includes(id))
    const next=fam.items.length>1?fam.items[(fam.items.indexOf(id)+1)%fam.items.length]:'back'
    const question=t(x.question,meta[id][3]),answer=t(x.answer,meta[id][4])
    page(id,x.name+' in Colombo | AYURA',x.intro,`
      ${id==='sciatica'?`<section class="detail split warm">
        <figure>${photo(x.image,title(id))}</figure>
        <div><a href="${url(cat(fam))}">${label(groupLabel(fam))}</a>
          <h1>${title(id)}</h1>
          <strong>${styleLabels[1]} &nbsp; ${minutes(id,1)} &nbsp;&nbsp; · &nbsp;&nbsp; ${styleLabels[2]} &nbsp; ${minutes(id,2)}</strong>
          <p>${t(x.intro,copy[x.copy])}</p>
          <h2>${question}</h2><p>${answer}</p>${action('wa')}
        </div>
      </section>`:`
      <section class="detail split">
        <figure>${photo(x.image,title(id))}<figcaption lang="si">${x.si}</figcaption></figure>
        <div><a href="${url(cat(fam))}">${label(groupLabel(fam))}</a>
          <h1>${title(id)}</h1><p>${t(x.intro,copy[x.copy])}</p>
          <dl>${[1,2].map(i=>`<div><dt>${styleLabels[i]}</dt><dd>${minutes(id,i)}</dd></div>`).join('')}</dl>
          <small>${t('AYURA will confirm your visit length.','සත්කාර කාලය AYURA වෙතින් තහවුරු කරගන්න.')}</small>
          <a class="jump" href="#visit">${t('What to expect','ඔබ පැමිණි විට')}${icon('arrow')}</a>
        </div>
      </section>
      <section class="visit block" id="visit"><div>
        ${label(t('Your visit','ඔබේ සත්කාරය')+' &nbsp; / &nbsp; '+title(id))}
        <h2>${question}</h2><p>${answer}</p>${actions}</div>
        <a href="${url(next)}" class="related">${photo(treatments[next].image)}<div>${label(t('Also explore','තවත් සත්කාර'))}<h3>${title(next)}${icon('up')}</h3></div></a>
        <a class="back" href="${url(cat(fam))}">${icon('arrow')} ${t('All '+fam.short+' massages',famTitle(fam))}</a>
      </section>`}`,x.image,[[question,answer]])
  }
  page('our-story','Our Story | AYURA Colombo','Meet the people and the approach behind AYURA’s Sri Lankan massage practice in Colombo.',`
    <section class="story block">
      ${crumb(storyText)}<h1>${storyText}</h1>
      <div>${photo('pavilion',t('Preparing the massage table in the garden pavilion','සම්බාහන ස්ථානය සූදානම් කරමින්'))}
        <article>${label(city)}<h2><em>${t('Rooted in Sri Lanka','දෑතේ අත්ගුණය, හිතේ ළෙන්ගතුකම')}</em></h2>
        <p>${t('Where would you like us to spend a little more time today? We started AYURA in Colombo to make room for that conversation.',copy[62])}</p>
        ${link('#therapist',t('Meet your therapist','අපේ ශිල්පියා හඳුනාගන්න'))}</article></div>
    </section>
    <section class="therapist split" id="therapist">${photo('hand-massage')}
      <div>${label(t('Your therapist','ඔබේ සම්බාහන ශිල්පියා'))}
      <h2>${t('The hands behind<br> <em>your massage</em>','ඔබට සත්කාර කරන දෑත්')}</h2>
      <p>${t('Before we begin, we explain each step and check that you’re comfortable. Ask about your therapist’s training, qualifications and experience with the massage you have in mind.',copy[66])}</p>
      ${link(url('contact')+'#enquiry',t('Ask about qualifications','සුදුසුකම් ගැන අහන්න'))}</div>
    </section>
    <section class="guides block">${label(t('Our approach','අපේ පිළිවෙත'))}
      <h2>${t('What guides us','අපට මඟ පෙන්වන දේ')}</h2>
      <div class="pair"><article><h3><small>01</small><em>${t('Our vision','අපේ දැක්ම')}</em></h3><p>${t('We want Sri Lankan massage to be a familiar part of everyday life in Colombo.',copy[72])}</p></article>
      <article><h3><small>02</small><em>${t('Our mission','අපේ මෙහෙවර')}</em></h3><p>${t('We take time to listen. You choose where we focus, how much pressure feels right and when to pause.',copy[74])}</p></article></div>
    </section>
    <section class="end-story split">${photo('scalp-massage')}<div>${label(t('Visit AYURA','AYURA වෙත එන්න'))}
      <h2>${t('A little time<br><em>of your own</em>','ඔබටම වෙන් වූ කාලයක්')}</h2>
      <p>${t('From the first conversation to the moment you sit up, the pace is yours. We look forward to welcoming you to AYURA in Colombo.',copy[76])}</p>
      ${link(url('contact'),contactText)}</div>
    </section>`,'pavilion')
  const plan=t('Plan your visit','ඔබේ පැමිණීම සැලසුම් කරන්න')
  const person=`<label>${t('Full name','සම්පූර්ණ නම')}<input name="fullname" required autocomplete="name" maxlength="90" placeholder="${t('Your name','ඔබේ නම')}" pattern=".*\\S.*"></label>`
  const phone=`<label>${t('Phone or WhatsApp','දුරකථන හෝ WhatsApp අංකය')}<input type="tel" name="phone" autocomplete="tel" required maxlength="24" pattern="[+]?(?:[ ]*[0-9]){7,15}[ ]*" placeholder="+94 7X XXX XXXX"></label>`
  const submit=(text,attr='')=>`<button class="pill" ${attr}>${text}${icon('arrow')}</button>`
  const edit=`<button class="line" type="button" data-edit>${t('Edit details','සංස්කරණය කරන්න')} ${icon('up')}</button>`
  const preview=t('Preview only. No information will be sent.','පෙරදසුනක් පමණි. තොරතුරු යැවෙන්නේ නැත.')
  const receipt=t('Nothing was sent or booked. This is a sample receipt.','මෙය ආදර්ශයක් පමණි. ඉල්ලීම යවා හෝ වේලාවක් වෙන් කර නැත.')
  const review=`<h2>${t('Review your request','තොරතුරු හරිදැයි බලන්න')}</h2><div class="review"></div>${edit}
    <p class="note">${preview}</p><label class="consent"><input type="checkbox" name="consent" required>${t('I agree to share my contact details with AYURA for this request.','මෙම ඉල්ලීම සඳහා මගේ තොරතුරු භාවිතයට මම එකඟ වෙමි.')}</label>
    ${submit(t('Preview receipt','ලදුපත බලන්න'))}`
  const receiptPage=`<h2>${t('Sample receipt','ආදර්ශ ලදුපත')}</h2><strong>${t('Reference','යොමු අංකය')} &nbsp; AY–SAMPLE</strong><p role="status">${receipt}</p>${edit}
    <a class="pill" href="${url()}">${t('Back to home','මුල් පිටුවට')}${icon('arrow')}</a>`
  page('contact','Contact Us & Plan Your Visit | AYURA Colombo','Plan a massage in Colombo. Compare appointment times, ask AYURA a question and find our daily opening hours.',`
    <section class="contact">
      <div class="contact-image">${crumb(contactText)}<h1>${contactText}</h1>${label(city)} <p>${hours}</p></div>
      <div class="desk">
        <div class="switch"><button data-tab="plan" aria-pressed="true">${t('Appointment','වේලාවක්')}</button><button data-tab="enquiry" aria-pressed="false">${t('General enquiry','විමසීම්')}</button></div>
        <section data-panel="plan"><h2>${plan}</h2>
          <p>${t('Choose a preferred date and time. Our team will confirm your appointment before you visit.','ඔබට පහසු දිනය සහ වේලාව තෝරන්න. පැමිණීමට පෙර අපගේ තහවුරු කිරීම ලැබෙන තෙක් රැඳී සිටින්න.')}</p>
          ${actions}<a class="line" href="#appointment">${t('Use the appointment form','ඉල්ලුම් පත්‍රය බලන්න')} ${icon('up')}</a>
        </section>
        <form data-panel="enquiry" id="enquiry" method="post" hidden>
          <fieldset><h2>${t('Ask a question','අපෙන් අහන්න')}</h2>${person}${phone}
            <label>${t('Your question','ඔබේ ප්‍රශ්නය')}<textarea required rows="2" maxlength="500" name="question" placeholder="${t('Can I speak with my therapist first?','ශිල්පියාට කතා කළ හැකිද?')}"></textarea></label>
            <small>${preview}</small>${submit(t('Review question','ප්‍රශ්නය බලන්න'))}</fieldset>
          <fieldset disabled hidden>${review}</fieldset><fieldset disabled hidden>${receiptPage}</fieldset>
        </form>
        <form data-panel="appointment" id="appointment" method="post" hidden>
          <div class="progress"><span>${t('Step','පියවර')} <b>1</b> / 3 &nbsp; · &nbsp; ${t('Colombo time','කොළඹ වේලාව')}</span>
            <button type="button" data-prev>${t('Back','ආපසු')}</button></div>
          <fieldset><h2>${t('Your choice','ඔබේ තේරීම')}</h2>
            <label>${t('Massage','සම්බාහනය')}<select name="massage" required><option value="">${t('Choose a massage','සම්බාහනයක් තෝරන්න')}</option>
            ${Object.keys(treatments).map(id=>`<option value="${id}" data-families="${families.filter(f=>f.items.includes(id)).map(famTitle).join('|')}">${title(id)}</option>`).join('')}</select></label>
            <label>${t('Category','වර්ගය')}<select name="family" required></select></label>
            <div class="inline"><button type="button" data-open="ai" class="line">${aiText} ${icon('up')}</button>${link('#enquiry',t('Ask a question','අපෙන් අහන්න'))}</div>
            ${submit(t('Choose a time','වේලාවක් තෝරන්න'))}
          </fieldset>
          <fieldset hidden disabled><h2>${t('When suits you?','ඔබට පහසු කවදාද?')}</h2>
            <label>${t('Preferred date','දිනය')}<input type="date" name="date" required></label>
            <strong>${t('Preferred time','වේලාව')}</strong><div class="slots">
            ${['9:00 am','11:00 am','2:00 pm'].map(slot=>`<label><input type="radio" name="time" required value="${slot}"><span>${slot}</span></label>`).join('')}</div>
            <small>${t('Times are illustrative. AYURA will confirm your visit after reviewing the request.','වේලාවන් උදාහරණ සඳහා පමණි. පැමිණීමට පෙර වේලාව තහවුරු කරගන්න.')}</small>
            ${submit(t('Continue','ඉදිරියට'))}
          </fieldset>
          <fieldset hidden disabled><h2>${t('Your details','ඔබේ තොරතුරු')}</h2>${person}
            <div class="inline">${phone}<label>${t('Email','ඊමේල්')}<input name="email" autocomplete="email" type="email" placeholder="alex@example.com"></label></div>
            <label>${t('How did you discover AYURA?','AYURA ගැන දැනගත්තේ කොහොමද?')}<input name="source" maxlength="100" placeholder="${t('Search','සෙවුමකින්')}"></label>
            <small>${t('Keep personal health details off this form.','පෞද්ගලික සෞඛ්‍ය තොරතුරු මෙහි ඇතුළත් නොකරන්න.')} ${preview}</small>
            ${submit(t('Review request','ඉල්ලීම බලන්න'))}
          </fieldset>
          <fieldset hidden disabled>${review}</fieldset><fieldset hidden disabled>${receiptPage}</fieldset>
        </form>
        <small class="mobile-when">${hours} &nbsp; · &nbsp; ${city}</small>
      </div>
    </section>`,'preparing-oil')
}
console.log('Built '+routes.length+' localized routes.')
if(process.env.SITE_URL){
  const origin=new URL(process.env.SITE_URL).origin
  writeFileSync('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map(path=>'<url><loc>'+origin+path+'</loc></url>').join('')}</urlset>`)
}
