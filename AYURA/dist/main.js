import {journey,pageMotion} from './motion.js'
import {integrations} from './integrations.js'

const $=(selector,root=document)=>root.querySelector(selector)
const all=(selector,root=document)=>[...root.querySelectorAll(selector)]
const context={language:document.documentElement.lang,treatment:document.body.dataset.page}
const si=context.language.startsWith('si')
const menu=$('.menu'),drawer=$('#drawer'),chat=$('#chat')

// Link to the corresponding static page even when storage or JS is unavailable.
// In the pinned home sequence the visible scene can differ from the URL hash.
function languageFragment(){
  if (context.treatment!=='home')return location.hash
  const middle=innerHeight/2
  const sections=all('.scene:not([inert]),.focus:not([inert]),main>.block')
  const active=sections.reverse().find(section=>{
    const box=section.getBoundingClientRect()
    return box.top<=middle && box.bottom>middle
  })
  return active?.id?'#'+active.id:''
}
for(const link of all('.languages a')){
  link.addEventListener('click',event=>{
    if(event.defaultPrevented||event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
    try{localStorage.setItem('ayura-language',link.hreflang)}catch{}
    if(link.hasAttribute('aria-current'))return event.preventDefault()
    link.search=location.search
    link.hash=languageFragment()
  })
}

let lastTrigger=null
function openDialog(dialog,trigger){
  lastTrigger=trigger
  document.documentElement.classList.add('locked')
  if(dialog===drawer)menu.setAttribute('aria-expanded','true')
  dialog.showModal()
}
function closeDialog(dialog,immediate=false){
  if(!dialog.open)return
  const finish=()=>{
    dialog.close()
    dialog.classList.remove('closing')
    menu.setAttribute('aria-expanded','false')
    document.documentElement.classList.remove('locked')
    if(lastTrigger)lastTrigger.focus({preventScroll:true})
  }
  if(immediate||matchMedia('(prefers-reduced-motion: reduce)').matches)return finish()
  if(dialog.classList.contains('closing'))return
  dialog.classList.add('closing')
  setTimeout(finish,dialog===drawer?280:185)
}
menu.addEventListener('click',()=>openDialog(drawer,menu))
for(const d of [drawer,chat]){
  d.addEventListener('cancel',e=>{e.preventDefault();closeDialog(d)})
  d.addEventListener('click',e=>{
    if(e.target.closest('a'))return closeDialog(d,true)
    if(e.target.closest('.close'))return closeDialog(d)
    if(e.target!==d)return
    const box=d.getBoundingClientRect()
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)closeDialog(d)
  })
}
function chatScreen(step){
  all('[data-chat]').forEach(el=>el.hidden=el.dataset.chat!==step)
}
for(const trigger of all('[data-open]')){
  trigger.addEventListener('click',()=>{
    const k=trigger.dataset.open
    closeDialog(drawer,true)
    chat.dataset.mode=k
    chatScreen(k)
    const badge=$('.support .badge.'+k).cloneNode(true)
    $('#chat-name').replaceChildren(badge,k==='wa'?'WhatsApp':si?'AYURA · AI සහායක':'AYURA · AI assistant')
    openDialog(chat,trigger.closest('#drawer')?menu:trigger)
  })
}
for(const choice of all('[data-group]')){
  choice.onclick=()=>{
    const group=integrations.assistant({...context,group:choice.dataset.group})
    all('[data-options]').forEach(el=>el.hidden=el.dataset.options!==String(group))
    chatScreen('options')
    $('[data-options]:not([hidden]) a').focus()
  }
}
$('[data-restart]').onclick=()=>{chatScreen('ai');$('.choice').focus()}
$('[data-whatsapp]').onclick=async()=>{
  const message=$('.message')
  let result
  try{result=await integrations.whatsapp({...context,message:message.textContent})}catch{result='select'}
  if(result==='select'){
    const selection=getSelection(),range=document.createRange()
    range.selectNodeContents(message)
    selection.removeAllRanges()
    selection.addRange(range)
  }
  $('#chat [role=status]').textContent=result==='copied'?(si?'පණිවිඩය පිටපත් කළා. යවා නැත.':'Draft copied. WhatsApp is not connected. Nothing was sent.'):(si?'පණිවිඩය පිටපත් කරගන්න. යවා නැත.':'Copy the selected message. Nothing was sent.')
}

for(const group of all('details[name]')){
  group.addEventListener('toggle',()=>{
    if(group.open){
      for(const other of all('details[name="'+group.getAttribute('name')+'"]'))if(other!==group)other.open=false
      if(drawer.contains(group)){
        const nav=$('.drawer-links')
        requestAnimationFrame(()=>{
          const offset=group.getBoundingClientRect().top-nav.getBoundingClientRect().top
          if(offset>nav.clientHeight*.45)nav.scrollBy({top:offset-12,behavior:'smooth'})
        })
      }
    }
  })
}
for(const btn of all('[data-filter]')){
  btn.addEventListener('click',()=>{
    const root=btn.closest('.focus-body')
    for(const item of all('[data-filter]',root))item.setAttribute('aria-pressed',String(item===btn))
    for(const value of all('[data-times]',root)){
      value.textContent=value.dataset.times.split('|')[btn.dataset.filter]
    }
  })
}
if('IntersectionObserver' in window){
  const floating=$('.support')
  // The icons belong to page content and leave the screen at the signature.
  new IntersectionObserver(([entry])=>floating.classList.toggle('away',entry.isIntersecting),{rootMargin:'0px 0px -56px'}).observe($('footer'))
}
if($('.journey'))journey($('.journey'))
pageMotion()
if($('.contact'))setupContact()

function setupContact(){
  const appointment=$('#appointment')
  const contact=$('.contact')
  const massage=appointment.elements.massage
  const category=appointment.elements.family
  function syncCategory(){
    const names=massage.selectedOptions[0]?.dataset.families?.split('|')||[]
    category.replaceChildren(...names.map(s=>new Option(s,s)))
    category.disabled=names.length===0
  }
  massage.addEventListener('change',syncCategory)
  syncCategory()
  const date=appointment.elements.date
  const localNow=()=>new Date(Date.now()+19800000).toISOString()
  date.min=localNow().slice(0,10)
  const updateSlots=()=>{
    const now=localNow()
    const hour=+now.slice(11,13)
    const slots=all('input[name=time]')
    slots.forEach((slot,i)=>{
      slot.disabled=date.value===now.slice(0,10)&&[9,11,14][i]<=hour
      if(slot.disabled)slot.checked=false
    })
    date.setCustomValidity(slots.every(s=>s.disabled)?(si?'වෙනත් දිනයක් තෝරන්න.':'Please choose a later date.'):'')
  }
  date.onchange=updateSlots
  function showPanel(){
    const hash=location.hash.slice(1)
    const panel=['appointment','enquiry'].includes(hash)?hash:'plan'
    $('.switch').hidden=panel==='appointment'
    contact.classList.toggle('booking',panel==='appointment')
    for(const btn of all('[data-tab]'))btn.setAttribute('aria-pressed',String(btn.dataset.tab===panel))
    for(const el of all('[data-panel]'))el.hidden=el.dataset.panel!==panel
    scrollTo({top:0,behavior:'instant'})
  }
  for(const btn of all('[data-tab]'))btn.onclick=()=>{location.hash=btn.dataset.tab}
  addEventListener('hashchange',showPanel)
  showPanel()

  for(const form of all('form[data-panel]')){
    const fields=all('fieldset',form)
    const review=fields.length-2
    const progress=$('.progress',form)
    let index=0
    const go=i=>{
      index=i
      fields.forEach((el,j)=>{el.hidden=el.disabled=i!==j})
      if(progress){
        progress.style.setProperty('--progress',Math.min(3,i+1)*100/3+'%')
        $('b',progress).textContent=Math.min(3,i+1)
        progress.hidden=i>review
      }
      const heading=$('h2',fields[i])
      heading.tabIndex=-1
      heading.focus({preventScroll:true})
      scrollTo({top:0,behavior:'instant'})
    }
    const getFields=()=>Object.fromEntries(all('input,select,textarea',form).filter(el=>el.name&&(!['checkbox','radio'].includes(el.type)||el.checked)).map(el=>[el.name,el.value.trim()]))
    if(progress)$('[data-prev]',form).onclick=()=>{if(index>0)go(index-1);else location.hash='plan'}
    for(const btn of all('[data-edit]',form))btn.onclick=()=>{
      form.elements.consent.checked=false
      go(index===review?review-1:0)
    }
    form.addEventListener('submit',async e=>{
      e.preventDefault()
      const data=getFields()
      if(index>=review+1)return
      if(index===review){
        const submit=$('button.pill',fields[index])
        submit.disabled=true
        try{
          const response=await integrations.submit({kind:form.id,fields:data,language:context.language})
          if(response?.reference){
            const result=fields[review+1]
            $('h2',result).textContent=si?'ඉල්ලීම ලැබුණා':'Request received'
            $('strong',result).textContent=response.reference
            $('p',result).textContent=si?'තහවුරු කිරීම ලැබෙන තෙක් රැඳී සිටින්න.':'Please wait for confirmation.'
          }
        }catch{
          $('.note',form).textContent=si?'නැවත උත්සාහ කරන්න.':'Unable to send. Please try again.'
          return
        }finally{submit.disabled=false}
      }
      if(index===review-1){
        const info=form===appointment?[massage.selectedOptions[0].text+'   /   '+data.family,data.date+'  ·  '+data.time+'   ·   Colombo']:[data.question]
        $('.review',form).textContent=[...info,data.fullname,data.phone,data.email].filter(Boolean).join('\n')
      }
      go(index+1)
    })
  }
}
