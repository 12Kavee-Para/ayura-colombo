// The browser and server use the same Colombo schedule. All times are local to the clinic.
(function(){
  'use strict';
  const clock = new Intl.DateTimeFormat('en-GB',{
    timeZone:'Asia/Colombo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'
  });
  const pad = n => String(n).padStart(2,'0');
  function local(now=new Date()){
    const p=Object.fromEntries(clock.formatToParts(now).map(x=>[x.type,x.value]));
    return {date: p.year+'-'+p.month+'-'+p.day, time:p.hour+':'+p.minute};
  }
  function slots(date,minutes=60,now=new Date()){
    const today=local(now);
    const day=date||today.date;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||isNaN(Date.parse(day))||
        new Date(day).toISOString().slice(0,10)!==day||day<today.date)return [];
    const options=[];
    for(let t=540;t+minutes<=1140;t+=15){
      const time=pad(Math.floor(t/60))+':'+pad(t%60);
      if(day!==today.date||time>today.time)options.push(time);
    }
    return options;
  }
  function telephone(value){
    const s=String(value).trim();
    return /^\+?[\d ()-]+$/.test(s)&&/^\d{7,15}$/.test(s.replace(/\D/g,''));
  }
  const rules={local,slots,telephone};
  if(typeof module==='object'&&module.exports)module.exports=rules;
  else window.AyuraSchedule=rules;
})();
