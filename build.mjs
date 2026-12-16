import {footerMarkup,treatmentIndex} from './src/sections.mjs';
import {copyFileSync,existsSync} from 'node:fs';
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {ico,ornament} from './src/icons.mjs';
import {treatments as list,timeOf,photos,gallery,discovery} from './src/content.mjs';

process.chdir(fileURLToPath(new URL('.',import.meta.url)));
// Ship local browser builds. The prebuilt assets also support a no-install update.
for(const file of ['gsap.min.js','ScrollTrigger.min.js']){
  const from='node_modules/gsap/dist/'+file, to='dist/assets/'+file;
  if(existsSync(from))copyFileSync(from,to);
  if(!existsSync(to))throw Error('Run npm ci --offline to install GSAP.');
}
copyFileSync('src/SplitText.min.js','dist/assets/SplitText.min.js');
// Home page text reveal (Text Reveal 02). Collapsed treatment details are left alone.
const reveal=body=>body.replace(/<section[\s\S]*?<\/section>/g,s=>s.replace(/<(h[1-3]|p)(?=[\s>])/g,(m,t,i)=>
  t==='p'&&s.slice(0,i).includes('class="treatment-row')?m
  :`${m} data-reveal-02="${t==='p'?'words':'chars'}"${s.startsWith('<section class="hero"')?'':' data-scroll'}`));
const c=JSON.parse(readFileSync('src/clinic.json','utf8'));
const base='https://'+c.domain;
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const json=x=>JSON.stringify(x).replaceAll('<','\\u003c');
const digits=s=>s.replace(/\D/g,'');
const urls=Object.entries(c.social).filter(([,url])=>url.startsWith('https://'));
const path=t=>`/treatments/${t.slug}/`;
const pages=['/',...list.map(path),'/our-story/','/contact/'];
const clinic={
  '@context':'https://schema.org','@type':'HealthAndBeautyBusiness','@id':base+'/#clinic',
  name:c.brand+' Ayurvedic Wellness', url:base+'/',logo:base+'/assets/ayura.jpg',image:base+'/assets/ayura-colombo.jpg',
  description:'Sri Lankan Ayurvedic massage and herbal therapies in Colombo, including Abhyanga, Shirodhara, Pinda Sweda, Swedana and Mukha Lepa.',
  address:{'@type':'PostalAddress',addressLocality:c.city,addressCountry:'LK',
    ...(c.street&&{streetAddress:c.street}),...(c.postcode&&{postalCode:c.postcode})},
  openingHours:'Mo-Su 09:00-19:00',
  ...(c.phone&&{telephone:c.phone}),...(c.email&&{email:c.email}),...(urls.length&&{sameAs:urls.map(([,url])=>url)})
};
for(const page of [...pages,'/404.html']){
const t=list.find(x=>path(x)===page), home=page==='/',story=page==='/our-story/',contact=page==='/contact/',missing=page==='/404.html';
const diskRoot=missing?'/':'../'.repeat(page.split('/').filter(Boolean).length)||'./';
// URLs of retained elements and imported pages must not depend on the current route.
const root='/';
const participates=!contact&&!missing;
const link=p=>p.startsWith('#')?p:root+p.slice(1);
const a=(href,label,klass='',props='')=>`<a href="${esc(link(href))}" class="${klass}" ${props}${!href.startsWith('#')&&!href.startsWith('/contact/')?' data-fade-link':''}>${label}</a>`;
const book=(name='Book Appointment',x=null,style='green')=>a('/contact/'+(x?'?treatment='+x.slug:''),ico('calendar',19)+name,'button '+style);
// Both crops are windows onto the supplied artwork. The bilingual lines
// stay inside the original image, independent of the visitor's fonts.
const logo=(klass,label='')=>`<span class="${klass}"><img src="${root}assets/ayura.jpg" width="1024" height="1024" alt="${label}"></span>`;
const brand=a('/',logo('logo-flower')+logo('logo-type','AYURA · Live Long Without Pain · English and Sinhala lettering'),'brand','aria-label="AYURA home"');
const info=`<li>${ico('pin')}<span>${[c.street,c.city,c.postcode,'Sri Lanka'].filter(Boolean).map(esc).join(', ')}</span></li>
<li>${ico('clock')}<span>${esc(c.hours)}</span></li>
${c.phone?`<li>${ico('phone')}<a href="tel:+${digits(c.phone)}">${esc(c.phone)}</a></li>`:''}
${c.whatsapp?`<li>${ico('chat')}<a href="https://wa.me/${digits(c.whatsapp)}">WhatsApp · ${esc(c.whatsapp)}</a></li>`:''}
${c.email?`<li>${ico('mail')}<a href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>`:''}`;
const socials=urls.length?`<div class="networks"><h3>Follow AYURA</h3>${urls.map(([name,url])=>`<a href="${esc(url)}" rel="noopener noreferrer" target="_blank">${esc(name)}</a>`).join('')}</div>`:'';
const nativePhotos=['abhyanga','shirodhara','pinda-sweda','scalp-massage','steamed-poultices'];
const paired=k=>['swedana','mukha-lepa'].includes(k);
function picture(key,sizes='(max-width: 760px) 100vw, 46vw',eager=false,klass='',defer=false,decor=false){
 const small=paired(key);
 const full=klass==='service-photo'||(eager&&t&&t.photo===key);
 if(small&&full){
   return `<span class="pair ${key}"><img class="${klass}" src="/assets/steam-and-facial.png" alt="${esc(photos[key])}" width="1774" height="887" loading="${eager?'eager':'lazy'}"></span>`;
 }
 const widths=small?[640,880]:nativePhotos.includes(key)?(full?[2048]:[640,1200,2048]):gallery.slice(0,4).includes(key)?[640,1200,1920]:[640,1200];
 const get=w=>root+'assets/'+key+'-'+w+'.webp';
 if(widths.length===1)return `<img class="${klass}" src="${get(2048)}" width="2048" height="1536" alt="${esc(photos[key])}" loading="${eager?'eager':'lazy'}" decoding="async">`;
 const src=widths.map(w=>get(w)+' '+w+'w').join(', ');
 return `<img class="${klass}" ${defer?'data-':''}src="${get(widths[1])}" ${defer?'data-':''}srcset="${src}" sizes="${sizes}" width="${widths[1]}" height="${small?887:key==='pavilion'?675:900}" alt="${decor?'':esc(photos[key])}" ${eager?'loading="eager" fetchpriority="high"':'loading="lazy" decoding="async"'}>`;
}
const nav=`<header class="header${home?' overlay':''}" id="header" data-persistent-header>
<div class="wrap bar">${brand}
<div class="nav-actions">
${a('/contact/#appointment',ico('calendar',18)+'<span>Book<span class="wide"> Appointment</span></span>','button nav-book','aria-label="Book Appointment"')}
<button type="button" class="hamburger" aria-haspopup="dialog" aria-controls="site-menu" aria-expanded="false" aria-label="Open menu"><span>Menu</span>${ico('menu',26)}</button>
</div></div></header>
<dialog class="drawer" id="site-menu" aria-label="Site menu">
<div class="drawer-sheet">
<div class="drawer-top">${brand}<button type="button" class="round drawer-close" aria-label="Close menu" autofocus>${ico('close',23)}</button></div>
<nav aria-label="Main" id="nav">
${a('/','Home','drawer-link',home?'aria-current="page"':'')}
${a('/#treatments','Treatments'+ico('arrow',19),'drawer-link')}
<ul class="drawer-list">
${list.map((x,i)=>`<li>${a(path(x),`<span class="drawer-number" aria-hidden="true">0${i+1}</span><span>${x.name}</span><small>${timeOf(x)} min</small>`,'drawer-treatment',t===x?'aria-current="page"':'')}</li>`).join('')}
</ul>
${a('/our-story/','Our Story','drawer-link',story?'aria-current="page"':'')}
${a('/contact/','Contact Us','drawer-link',contact?'aria-current="page"':'')}
</nav>
<div class="drawer-bottom">
${a('/contact/#appointment',ico('calendar',19)+'Book Appointment','button green')}
${c.whatsapp&&digits(c.whatsapp)?`<a class="whatsapp" href="https://wa.me/${digits(c.whatsapp)}" target="_blank" rel="noopener noreferrer">${ico('chat',19)}WhatsApp</a>`:''}
<p>${esc(c.city)}, Sri Lanka &nbsp; · &nbsp; ${esc(c.hours)}</p>
</div></div></dialog>`;

const footer=footerMarkup({a,path,info,socials,domain:esc(c.domain)});

const tag=str=>`<span class="tag">${str}</span>`;
const galleryButton=(text='View Gallery')=>`<button type="button" class="view-gallery" data-gallery>${ico('gallery',20)}${text}</button>`;
const controls=(id,length)=>`<div class="controls">
<button type="button" class="round" data-${id}="-1" aria-label="Previous ${id}">${ico('prev',19)}</button>
<button type="button" class="round" data-${id}="1" aria-label="Next ${id}">${ico('next',19)}</button>
<span class="number" aria-live="polite"><b id="${id}-num">01</b><span class="meter" style="--length:${length}"><i></i></span>${String(length).padStart(2,'0')}</span></div>`;
const lightbox=`<dialog id="gallery" aria-label="AYURA treatment gallery">
<div class="viewer"><div class="view-top"><span>AYURA &nbsp; / &nbsp; Gallery</span><button class="round" type="button" aria-label="Close gallery" data-close>${ico('close')}</button></div>
<figure><div class="gallery-media"><span><img alt="" width="1200" height="900" id="current-photo"></span></div><figcaption id="current-caption" aria-live="polite"></figcaption></figure>
${controls('photo',gallery.length)}
</div></dialog>
<script type="application/json" id="pictures">${json(gallery.map(k=>({pair:paired(k)?k:'',url:root+'assets/'+(paired(k)?'steam-and-facial.png':k+'-'+(nativePhotos.includes(k)?2048:gallery.slice(0,4).includes(k)?1920:1200)+'.webp'),alt:photos[k]})))}</script>`;

const steps=`<section class="steps section"><div class="wrap"><div class="center">${ornament}<h2>What to expect <em>on your visit</em></h2></div>
<ol>${[
['chat','A conversation','Tell us where you feel tension, how you’ve been sleeping and what you’d like from your session. We’ll also ask about allergies and skin sensitivities.'],
['drop','Your oils and herbs','We explain the ingredients and choose a blend with you, taking your preferences and body type, or dosha, into account. You decide how much pressure feels right.'],
['sun','Time to rest','After your treatment, take a moment before heading back out. We’ll suggest simple ways to rest, stay hydrated and care for your skin at home.']
].map(([icon,title,body])=>`<li>${ico(icon,33)}<h3>${title}</h3><p>${body}</p></li>`).join('')}</ol>
<div class="center">${book('Request an Appointment')}</div></div></section>`;
const values=`<div class="values"><div><h3>Our vision</h3><p>To make traditional Sri Lankan massage a trusted part of everyday life in Colombo.</p></div><div><h3>Our mission</h3><p>To give each guest unhurried care, with local herbs, carefully chosen oils and a say in every step.</p></div></div>`;

function homepage(){

return `<div class="arrival">
<section class="hero" aria-label="AYURA in Colombo" aria-roledescription="carousel">
<div class="slides">${gallery.slice(0,4).map((key,i)=>picture(key,'100vw',!i,'slide s'+i+(i===0?' active':''),i!==0)).join('')}</div>
<div class="wrap hero-inner">
<div class="hero-text">
<div class="location">${ico('pin',18)}Colombo, Sri Lanka</div>
<h1>Authentic Sri Lankan <br>Ayurvedic <em>Treatments</em></h1>
<p>Traditional Ayurvedic massage and herbal therapies at AYURA, with warm Sri Lankan oils chosen just for you.</p>
<div class="actions">${a('#treatments','Explore Treatments'+ico('down',18),'button gold')}${galleryButton()}</div>
</div>
<div class="hero-end">
<a class="roots-jump" href="#roots" data-roots-link>${ico('down',18)}Our roots</a>
<span class="hero-title" aria-live="polite">Herbal oil preparation</span>${controls('slide',4)}</div>
</div></section>
<section class="heritage roots" id="roots" tabindex="-1" aria-labelledby="roots-title">
  <button type="button" hidden class="roots-play" aria-label="Animate illustration" aria-pressed="false">
    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path class="play" d="M6 3.5 17 10 6 16.5Z"/>
      <path class="stop" d="M4 4h12v12H4Z"/>
    </svg>
  </button>
  <div class="roots-art" aria-hidden="true"></div>
  <div class="roots-panel">
    <div class="roots-copy">
      ${tag('Our roots')}
      <h2 id="roots-title">How Ayurveda took root in <em>Sri Lanka</em></h2>
      <p>In Sri Lanka, Ayurveda grew alongside the island’s own healing tradition, <i>Hela Wedakama</i>. Practitioners passed down recipes for herbal oils by word of mouth and on <i>ola</i> palm leaves.</p>
      ${a('/our-story/','Read our story','button green')}
    </div>
  </div>
</section>
</div>
<section class="mission scene" id="mission" aria-labelledby="mission-title">
  ${picture('scalp-massage','100vw')}
  <div class="wrap"><div class="scene-copy">
    <h2 class="tag" id="mission-title">Our mission</h2>
    <p class="statement">Before we warm the oil, <em>we listen.</em></p>
    <p>Our mission is to give every guest unhurried, personal care. Tell us where you feel tension and what feels comfortable. Together, we’ll choose the Sri Lankan herbs, massage oils and pressure for your session.</p>
  </div></div>
</section>
<section class="vision scene" id="vision" aria-labelledby="vision-title">
  ${picture('pavilion','100vw')}
  <div class="wrap"><div class="scene-copy">
    <h2 class="tag" id="vision-title">Our vision</h2>
    <p class="statement">To make traditional Sri Lankan massage a trusted part of <em>everyday life</em> in Colombo.</p>
  </div></div>
</section>
${treatmentIndex({a,path,picture,esc})}
${steps}${lightbox}`;
}
function treatment(x){
 const related=list[x.pair];
 return `<div class="wrap"><nav class="crumb" aria-label="Breadcrumb">${a('/','Home')}${ico('next',14)}${a('/#treatments','Treatments')}${ico('next',14)}<span aria-current="page">${x.name}</span></nav>
<section class="detail split"><div class="frame ${x.photo}">${picture(x.photo,undefined,true)}</div>
<div>${tag('Ayurvedic treatments · Colombo')}<h1>${x.name}</h1>
<div class="service">${x.kind}</div><span class="duration">${ico('clock',18)}${timeOf(x)} minutes</span>
<h2>${x.question}</h2><p>${x.method}</p><p>${x.result}</p>
<p><strong>Best suited for</strong> · ${x.fit}</p>
${book('Book '+x.name,x)}</div></section></div>
<section class="products section"><div class="wrap product-grid"><div>${tag('Ingredients')}<h2>What we use <em>in ${x.name}</em></h2>
<p>We select from these ingredients with you before your appointment.</p>
<ul>${x.products.map(([name,desc])=>`<li>${ico('leaf',22)}<div><h3>${name}</h3><p>${desc}</p></div></li>`).join('')}</ul></div>
<div class="note">${ico('lotus',40)}<h3>Before your visit</h3><p>${x.note}</p><p>AYURA offers wellness treatments. Results vary. Please speak with a qualified healthcare professional about medical concerns.</p>
${a('/contact/','Ask a question','underline')}</div></div></section>
<div class="wrap next-treatment"><div>${tag(x.name==='Abhyanga'?'Often paired with':'Explore another treatment')}${a(path(related),related.name+' · '+related.kind)}</div>${a('/#treatments','All treatments','underline')}</div>`;
}
function about(){
 const person=c.therapist;
 return `<section class="wrap split story-intro section"><div>${tag('Our story')}<h1>Rooted in <em>Sri Lanka</em></h1>
<p>Before the first massage stroke, there’s a question. Where would you like us to spend a little more time today?</p>
<p>We started AYURA in Colombo${person.founded?' in '+esc(person.founded):''} to make room for that conversation. Some guests arrive after hours on a plane. Others have been sitting at a desk all week. The pressure, pace and oils we choose start with what you tell us.</p>
${values}</div><div class="frame">${picture('pavilion',undefined,true)}</div></section>
<section class="heritage section"><div class="wrap split"><div class="frame">${picture('hand-massage')}</div><div>
${tag('Your therapist')}<h2>${esc(person.name)||'The hands behind <em>your massage</em>'}</h2>
<p>At AYURA, your massage therapist works with warm oils, flowing Abhyanga strokes, Shirodhara forehead oil therapy and hand-tied Pinda Sweda poultices. They’ll explain each technique and check in with you as they work.</p>
<h3>Training and qualifications</h3>
${person.qualification?`<p>${esc([person.qualification,person.institute,person.experience].filter(Boolean).join(' · '))}</p>${person.registration?`<p>Registration — ${esc(person.registration)}</p>`:''}`:`<p>You’re welcome to ask about your therapist’s training, qualifications and experience with a particular treatment before you book.</p>`}
${a('/contact/?question=training','Ask about therapist qualifications','underline')}</div></div></section>
<section class="wrap story-end center section">${ornament}<h2>A little time <em>of your own</em></h2>
<p>From the first warm drop of oil to the moment you sit up, the pace is yours. We look forward to welcoming you to AYURA.</p>
<div class="actions">${book()}${galleryButton()}</div></section>${lightbox}`;
}
function appointment(){
 return `<div class="wrap contact-layout section">
<aside><div class="contact-intro">${tag('Contact us')}<h1>Plan <em>your visit</em></h1><p>Ask a question or request an appointment at AYURA Ayurvedic Wellness in Colombo. We’ll agree on a time with you before your visit.</p>
<ul class="info">${info}</ul>${socials}</div>
<div class="frame">${picture('preparing-oil','(max-width: 800px) 100vw, 34vw',true)}</div></aside>
<section id="appointment">
<div class="modes" role="group" aria-label="Request type"><button type="button" data-mode="appointment" aria-pressed="true">Appointment</button><button type="button" data-mode="enquiry" aria-pressed="false">General enquiry</button></div>
<form id="request" method="post" action="${root}api/requests">
<h2 id="form-heading">Request an appointment</h2>
<p class="hint" id="form-note">Choose a preferred date and time in Sri Lanka. Appointments are subject to confirmation.</p>
<div class="fields">
<label class="span">Full name<input name="name" autocomplete="name" maxlength="100" required placeholder="Your full name"></label>
<label>Phone / WhatsApp<input name="phone" type="tel" autocomplete="tel" maxlength="25" required placeholder="+94"></label>
<label>Email address<input name="email" type="email" pattern=".+@.+[.].+" title="Enter a complete email address" autocomplete="email" maxlength="150" required placeholder="you@example.com"></label>
<label class="span">Preferred treatment<select name="treatment" required><option value="help">Help me choose</option>${list.map(x=>`<option value="${x.slug}" data-minutes="${x.minutes}">${x.name} · ${timeOf(x)} min</option>`).join('')}</select></label>
<label class="appt">Preferred date<input name="date" type="date" required></label>
<label class="appt">Preferred time<select name="time" required><option value="">Select a time</option></select></label>
<label class="span appt"><span>Health notes <small>(optional)</small></span><textarea rows="3" maxlength="600" name="notes" placeholder="Allergies, injuries or sensitivities you’d like us to know about"></textarea><small>You can discuss these privately at your visit instead.</small></label>
<label class="span ask" hidden>Your question<textarea name="question" maxlength="700" rows="4" disabled></textarea></label>
</div>
<fieldset><legend>How did you first discover AYURA?</legend>
<div class="radios">${discovery.map((v,i)=>`<label><input type="radio" name="source" value="${esc(v)}" required>${esc(v)}</label>`).join('')}</div></fieldset>
<p class="hint" id="privacy">Review your details before sharing them. AYURA will use them to respond to your request.</p>
<p role="alert" class="error" hidden></p>
<button type="submit" class="button green">Review request</button>
</form>
<section class="review" hidden aria-live="polite" tabindex="-1"><h2>Review your request</h2><div class="summary"></div><p class="hint" id="delivery"></p>
<label class="consent"><input type="checkbox" id="agree"><span>I agree to share these details, including any health notes, with AYURA for this request.</span></label>
<div class="actions"><button type="button" class="button green" id="send">Send request</button><button class="underline" id="edit">Edit details</button></div>
<p class="status" role="status"></p></section>
<section class="success" hidden tabindex="-1">${ico('check',37)}<h2>Request received</h2><p id="receipt"></p><button type="button" class="underline" id="another">Start a new request</button></section>
<noscript>Please enable JavaScript to review your request and choose an available time.</noscript>
</section></div>`
}
const title=home?'AYURA – Sri Lankan Ayurveda for Natural Longevity | Colombo':t?t.title:story?'Our Story & Ayurvedic Massage Therapist in Colombo':contact?'Contact & Book Ayurvedic Treatments in Colombo':'Page not found';
const meta=home?'Pure Sri Lankan oils, certified Ayurvedic care, and a life free from pain. Book AYURA Colombo’s five signature treatments: Abhyanga, Shirodhara, Pinda Sweda, Swedana, and Mukha Lepa.':t?t.meta:story?'Learn about AYURA in Colombo, our approach to Sri Lankan Ayurvedic massage, local herbal oils and how your therapist personalises your visit.':contact?'Contact AYURA in Colombo, Sri Lanka. Request an Ayurvedic massage or ask about our five treatments. Open daily from 9:00 am to 7:00 pm.':'Find AYURA treatments in Colombo.';
const data=t?{'@context':'https://schema.org','@type':'Service',name:t.name+' · '+t.kind,url:base+page,serviceType:t.kind,description:t.method,areaServed:'Colombo, Sri Lanka',provider:{'@id':clinic['@id'],name:clinic.name,'@type':'HealthAndBeautyBusiness'}}:story?{'@context':'https://schema.org','@type':'AboutPage',name:title,url:base+page,about:{'@id':clinic['@id']}}:clinic;
const body=home?homepage():t?treatment(t):story?about():contact?appointment():`<div class="section wrap center"><h1>Page not found</h1><p>This address doesn’t lead to an AYURA page.</p>${a('/','Return home','button green')}</div>`;
const html=`<!doctype html>
<html lang="en-LK"${participates?' data-fade-transition':''} data-disk-root="${diskRoot}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(home?title:title+' | AYURA')}</title>
<meta name="description" content="${esc(meta)}">
<meta name="theme-color" content="#0B3B3C">
${missing?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${base+page}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(home?title:title+' | AYURA')}">
<meta property="og:description" content="${esc(meta)}">
<meta property="og:url" content="${base+page}">
<meta property="og:site_name" content="AYURA">
<meta property="og:image" content="${base}/assets/ayura-colombo.jpg">
<meta property="og:image:alt" content="${esc(photos['island-oils'])}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${json(data)}</script>`}
<link rel="icon" href="${diskRoot}assets/favicon.png">
<link rel="preload" href="${diskRoot}assets/cormorant-garamond.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${diskRoot}assets/styles.css">
${participates?`<script defer src="${diskRoot}assets/gsap.min.js"></script>
<script defer src="${diskRoot}assets/ScrollTrigger.min.js"></script>
<script defer src="${diskRoot}assets/transitions.js"></script>
<script defer src="${diskRoot}assets/SplitText.min.js"></script>
<script defer src="${diskRoot}assets/reveal-02.js"></script>`:''}
<script defer src="${diskRoot}assets/main.js"></script>
${contact?`<script defer src="${diskRoot}assets/schedule.js"></script><script defer src="${diskRoot}assets/form.js"></script>`:''}
</head>
<body class="${home?'home':'inside'}">
<svg class="filter" width="0" height="0" aria-hidden="true" focusable="false"><defs>
<filter id="brand-ink" color-interpolation-filters="sRGB">
<feColorMatrix type="matrix" values="1.09 0.08 0 0 0   0 1.14 0.1 0 0   0 0.08 1.17 0 0   0 5.9 0 0 -0.12"/>
</filter>
<filter id="brand-light" color-interpolation-filters="sRGB">
<feColorMatrix type="matrix" values="0 0 0 0 1   0 1 0 0 0   0 1 0 0 0   0 6.9 0 0 -.15"/>
<feComponentTransfer>
<feFuncG type="table" tableValues=".98 .97 .95 .88 .82 .78 .78 .78 .78"/>
<feFuncB type="table" tableValues=".91 .87 .84 .66 .51 .45 .45 .45 .45"/>
</feComponentTransfer>
</filter>
<filter id="brand-paper" color-interpolation-filters="sRGB">
<feColorMatrix type="matrix" values="1 0 0 0 0   0 1 0 0 0   0 0 1 0 0   0 6.2 0 0 -.13"/>
</filter>

<filter id="sunlit-leaves" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">
<!-- Only the high blue values in the lettering select the gold tint.
     The canopy retains its green tonal range. -->
<feColorMatrix in="SourceGraphic" y="35%" height="50%" result="letters" type="matrix" values="0 0 0 0 1   0 0 0 0 1   0 0 0 0 1   0 0 2.45 0 -1.19"/>
<feColorMatrix in="SourceGraphic" result="gold" type="matrix" values=".97 0 0 0 0   0 .79 0 0 0   0 0 .325 0 0   0 0 0 1 0"/>
<feComposite in="gold" in2="letters" operator="in" result="tint"/>
<feComposite in="tint" in2="SourceGraphic" operator="over"/>
</filter>
</defs></svg>
<a class="skip" href="#main">Skip to content</a>
${nav}<main id="main" data-fade-page tabindex="-1" data-screen="${home?'home':'inside'}">${home?reveal(body):body}</main><noscript><style>[data-reveal-02]{visibility:visible}</style></noscript>${footer}
</body></html>`;
const out='dist'+page;
if(!missing)mkdirSync(out,{recursive:true});
writeFileSync(out+(missing?'':'index.html'),html);
}
writeFileSync('dist/robots.txt',`User-agent: OAI-SearchBot
Allow: /
Disallow: /api/

User-agent: GPTBot
Disallow: /

User-agent: *
Allow: /
Disallow: /api/

Sitemap: ${base}/sitemap.xml
`);
writeFileSync('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p=>`  <url><loc>${base+p}</loc></url>`).join('\n')}
</urlset>\n`);
console.log('Built '+pages.length+' AYURA pages and the 404, sitemap and crawler rules.');
