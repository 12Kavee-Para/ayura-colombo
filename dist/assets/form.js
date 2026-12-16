(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const form=$('#request'),fields=form.elements,schedule=window.AyuraSchedule;
  const modes=[...document.querySelectorAll('[data-mode]')],switcher=$('.modes');
  const review=$('.review'),success=$('.success'),send=$('#send'),edit=$('#edit'),agree=$('#agree');
  const params=new URLSearchParams(window.AYURA_OFFLINE?.search??location.search);
  const offline=location.protocol==='file:'||Boolean(window.AYURA_OFFLINE);
  let mode='appointment',draft,summary,requestID;
  const newID=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
  const minutes=()=>Number(fields.treatment.selectedOptions[0]?.dataset.minutes||60);
  const formatTime=v=>{
    const [h,m]=v.split(':');
    return (+h%12||12)+':'+m+(+h<12?' am':' pm');
  };
  function refresh(){
    const prev=fields.time.value;
    const today=schedule.local().date;
    fields.date.min=today;
    const times=schedule.slots(fields.date.value||'2099-12-31',minutes());
    fields.time.replaceChildren(new Option(times.length?'Select a time':'Choose a later date',''));
    for(const v of times)fields.time.add(new Option(formatTime(v),v));
    fields.time.value=times.includes(prev)?prev:'';
    fields.date.setCustomValidity(!times.length?'Please choose a future date with room for the full session.':'');
  }
  function selectMode(next){
    mode=next;
    const booking=mode==='appointment';
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    document.querySelectorAll('.appt,.ask').forEach(label=>{
      const hidden=label.classList.contains('appt')!==booking;
      const input=label.querySelector('input,select,textarea');
      input.disabled=hidden;
      input.required=!hidden&&input.name!=='notes';
      label.hidden=hidden;
    });
    $('#form-heading').textContent=booking?'Request an appointment':'Send an enquiry';
    $('#form-note').textContent=booking?'Choose a preferred date and time in Sri Lanka. Appointments are subject to confirmation.':'Tell us what you’d like to know. You can also ask for help choosing a treatment.';
    refresh();
  }
  function init(){
    if([...fields.treatment.options].some(x=>x.value===params.get('treatment')))fields.treatment.value=params.get('treatment');
    const training=params.get('question')==='training';
    if(training)fields.question.value='Could you share the qualifications and training of the therapist who would provide my treatment?';
    selectMode(training||params.has('enquiry')?'enquiry':'appointment');
    if(offline)$('#privacy').textContent='You’re viewing the offline site. You can review and save a request on this device. No information will be sent.';
  }
  modes.forEach(b=>b.addEventListener('click',()=>selectMode(b.dataset.mode)));
  fields.date.addEventListener('input',refresh);
  fields.treatment.addEventListener('change',refresh);
  form.addEventListener('input',e=>{e.target.setCustomValidity('');if(e.target===fields.date)refresh()});
  function show(el){
    form.hidden=el!==form;
    switcher.hidden=el!==form;
    review.hidden=el!==review;
    success.hidden=el!==success;
    const focus=el===form?fields.namedItem('name'):el;
    focus.focus({preventScroll:true});
    $('#appointment').scrollIntoView({block:'start'});
  }
  form.addEventListener('submit',event=>{
    event.preventDefault();
    refresh();
    const data=Object.fromEntries(new FormData(form));
    for(const k of Object.keys(data))data[k]=data[k].trim();
    if(!data.name)fields.namedItem('name').setCustomValidity('Enter your name.');
    if(mode==='enquiry'&&!data.question)fields.question.setCustomValidity('Enter your question.');
    if(!schedule.telephone(data.phone))fields.phone.setCustomValidity('Enter a phone number with 7 to 15 digits.');
    if(!form.reportValidity())return;
    draft={...data,mode};
    requestID=newID();
    const rows=[['Name',data.name],['Phone',data.phone],['Email',data.email],['Treatment',fields.treatment.selectedOptions[0].text]];
    if(mode==='appointment'){
      rows.push(['Preferred visit',data.date+' · '+formatTime(data.time)+' (Colombo)']);
      if(data.notes)rows.push(['Health notes',data.notes]);
    }else rows.push(['Question',data.question]);
    rows.push(['Discovery',data.source]);
    summary='AYURA — '+(mode==='enquiry'?'Enquiry':'Appointment request')+'\n'+rows.map(([k,v])=>k+' — '+v).join('\n');
    const dom=$('.summary');
    dom.replaceChildren();
    rows.forEach(([name,v])=>{
      const line=document.createElement('div'),label=document.createElement('strong'),value=document.createElement('span');
      label.textContent=name;value.textContent=v;line.append(label,value);dom.append(line);
    });
    $('.status').textContent='';
    agree.checked=false;
    $('.consent').hidden=offline;
    $('#delivery').textContent=offline?'Save a copy for yourself. This file may contain private information. Saving it does not send an enquiry or book a session.':'Your request goes to the AYURA team. A preferred time is confirmed only after we contact you.';
    send.textContent=offline?'Save request':'Send request';
    show(review);
  });
  edit.onclick=()=>show(form);
  send.onclick=async()=>{
    const message=$('.status');
    if(offline){
      const url=URL.createObjectURL(new Blob([summary],{type:'text/plain;charset=utf-8'}));
      const a=document.createElement('a');a.href=url;a.download='AYURA-request.txt';a.click();
      setTimeout(()=>URL.revokeObjectURL(url),5000);
      message.textContent='Download requested. No details were sent.';return;
    }
    if(!agree.checked){message.textContent='Please confirm you agree to share these details.';agree.focus();return}
    send.disabled=true;edit.disabled=true;send.textContent='Sending…';message.textContent='';
    try{
      const response=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...draft,requestID,consent:true}),signal:AbortSignal.timeout(12000)});
      const result=await response.json();
      if(!response.ok||!result.reference){
        message.textContent=result.error||'Could not verify receipt. Please try again.';return;
      }
      $('#receipt').textContent='Thank you. Your reference is '+result.reference+'. '+(mode==='enquiry'?'Our team will respond using your contact details.':'We’ll contact you to agree on a time. Your appointment is not yet confirmed.');
      form.reset();draft=null;summary='';$('.summary').replaceChildren();agree.checked=false;
      show(success);
    }catch{
      message.textContent='We couldn’t verify receipt. Check your connection and try again with the same details.';
    }finally{send.disabled=false;edit.disabled=false;send.textContent='Send request'}
  };
  $('#another').onclick=()=>{selectMode('appointment');show(form)};
  init();
})();
