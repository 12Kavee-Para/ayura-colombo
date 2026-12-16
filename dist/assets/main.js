(() => {
  'use strict';
  function wireDrawer(openButton,dialog,reduced,events){
    const closeButton=dialog.querySelector('.drawer-close');
    const sheet=dialog.querySelector('.drawer-sheet');
    let timer=0,closing=false;
    function show(){
      if(dialog.open)return;
      dialog.showModal();
      sheet.scrollTop=0;
      openButton.setAttribute('aria-expanded','true');
      // Resolve the starting transform before applying the open state.
      sheet.getBoundingClientRect();
      dialog.classList.add('visible');
      closeButton.focus({preventScroll:true});
    }
    function finish(){
      clearTimeout(timer);
      closing=false;
      dialog.classList.remove('visible');
      openButton.setAttribute('aria-expanded','false');
      if(dialog.open){
        dialog.close();
        openButton.focus({preventScroll:true});
      }
    }
    function hide(){
      if(closing||!dialog.open)return;
      if(reduced.matches){finish();return}
      closing=true;
      dialog.classList.remove('visible');
      timer=setTimeout(finish,400);
    }
    openButton.addEventListener('click',show,events);
    closeButton.addEventListener('click',hide,events);
    dialog.addEventListener('cancel',event=>{
      event.preventDefault();
      hide();
    },events);
    dialog.addEventListener('click',event=>{
      if(event.target===dialog)hide();
      // Release scroll lock before following a link to this page.
      else if(event.target.closest('a'))finish();
    },events);
    sheet.addEventListener('transitionend',event=>{
      if(closing&&event.target===sheet&&event.propertyName==='transform')finish();
    },events);
    // Native modal focus containment plus explicit wrapping at either edge.
    dialog.addEventListener('keydown',event=>{
      if(event.key!=='Tab')return;
      const links=dialog.querySelectorAll('a[href],button:not(:disabled)');
      const first=links[0],last=links[links.length-1];
      if(event.shiftKey?event.target===first:event.target===last){
        event.preventDefault();
        (event.shiftKey?last:first).focus();
      }
    },events);
    events.signal?.addEventListener('abort',finish,{once:true});
  }
  const clamp01=n=>Math.max(0,Math.min(1,n));
  // Scroll remains native. Only the explicit Roots jump needs a short dissolve.
  function rootsTransition(page,reduced,events){
    const jump=page.querySelector('[data-roots-link]'),roots=page.querySelector('#roots');
    const play=roots?.querySelector('.roots-play');
    if(play){
      play.hidden=false;
      const still=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(!still&&typeof matchMedia==='function')play.setAttribute('aria-pressed','true');
      if(typeof IntersectionObserver==='function'){
        const html=document.documentElement;
        const seen=new IntersectionObserver(([e])=>html.classList.toggle('roots-full',e.isIntersecting),{rootMargin:'0px 0px -92% 0px'});
        seen.observe(roots);
        events.signal?.addEventListener('abort',()=>{seen.disconnect();html.classList.remove('roots-full')},{once:true});
      }
      play.addEventListener('click',()=>{
        const playing=play.getAttribute('aria-pressed')==='true';
        play.setAttribute('aria-pressed',String(!playing));
      },events);
    }
    if(!jump||!roots||window.AYURA_OFFLINE||!document.startViewTransition)return;
    jump.addEventListener('click',e=>{
      if(e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||reduced.matches)return;
      e.preventDefault();
      const html=document.documentElement;
      html.classList.add('to-roots');
      const transition=document.startViewTransition(()=>{
        if(events.signal.aborted)return;
        if(location.hash!=='#roots')history.pushState(null,'','#roots');
        roots.focus({preventScroll:true});
        roots.scrollIntoView({behavior:'instant',block:'start'});
      });
      transition.ready.catch(()=>{});
      transition.finished.finally(()=>html.classList.remove('to-roots'));
    },events);
  }

  // Start at the overview. Crossing each interval selects exactly one treatment.
  function treatmentAt(distance,travel,count){
    if(distance<=0||travel<=0)return -1;
    return Math.min(count-1,Math.floor(distance*count/travel));
  }
  function treatmentCards(page,reduced,events){
    const track=page.querySelector('.therapy-track');
    if(!track)return;
    const list=track.querySelector('#treatment-list');
    const stage=track.querySelector('.therapy-stage');
    const deck=track.querySelector('.therapy-deck');
    const rows=[...list.children],buttons=rows.map(row=>row.querySelector('button'));
    const panels=[...deck.querySelectorAll('.row-panel')];
    const header=document.getElementById('header');
    const preview=deck.querySelector('.overview');
    let active=null,frame=0,tilt=0,manual=null,geometry,observer;
    const clear=()=>{
      cancelAnimationFrame(tilt);
      for(const k of ['--tx','--ty','--dy'])deck.style.removeProperty(k);
    };
    function select(i){
      if(i===active)return;
      active=i;
      clear();
      preview.setAttribute('aria-hidden',String(i>=0));
      track.classList.toggle('has-selection',i>=0);
      rows.forEach((row,n)=>{
        row.classList.toggle('chosen',n===i);
        buttons[n].setAttribute('aria-expanded',String(n===i));
        panels[n].classList.toggle('current',n===i);
        panels[n].inert=n!==i;
        panels[n].setAttribute('aria-hidden',String(n!==i));
      });
    }
    function measure(){
      const viewport=innerHeight,nav=header.offsetHeight;
      const travel=track.offsetHeight-stage.offsetHeight;
      // Short screens may scroll part of the list past the header to fit the photo.
      const top=nav+10;
      stage.style.top=top+'px';
      const start=Math.min(viewport-list.offsetHeight-34,nav+25);
      geometry={start,travel:travel+Math.max(0,start-top),viewport};
    }
    function paint(){
      frame=0;
      if(!geometry)measure();
      const {start,travel,viewport}=geometry;
      const box=track.getBoundingClientRect();
      if(box.top>viewport&&track.style.getPropertyValue('--travel')){
        track.style.removeProperty('--travel');geometry=null;
      }
      if(box.bottom<0||box.top>viewport){
        manual=null;
        select(box.top>viewport||reduced.matches?-1:rows.length-1);
        return;
      }
      if(manual?.lock||deck.contains(document.activeElement))return;
      if(manual&&Math.abs(scrollY-manual.y)<48)return;
      manual=null;
      if(reduced.matches)return;
      const d=start-box.top;
      select(treatmentAt(d,travel,rows.length));
      if(active>=0){
        const p=clamp01(d*rows.length/travel-active);
        deck.style.setProperty('--dy',((p-.5)*4)+'%');
      }
    }
    function queue(){if(!frame)frame=requestAnimationFrame(paint)}
    function resize(){geometry=null;queue()}
    function enter(){
      observer?.disconnect();
      rows.forEach((row,i)=>{
        row.style.setProperty('--order',i);
        row.classList.remove('row-enter');
      });
      if(!reduced.matches&&window.IntersectionObserver){
        observer=new IntersectionObserver(entries=>{
          for(const {target,isIntersecting} of entries)if(isIntersecting){
            target.classList.add('row-enter');observer.unobserve(target);
          }
        },{threshold:.1});
        rows.forEach(row=>observer.observe(row));
      }
    }
    function choose(i,lock){
      manual={lock,y:scrollY};
      select(i);
    }
    buttons.forEach((button,i)=>{
      button.addEventListener('pointermove',e=>{
        if(e.pointerType==='mouse'&&(e.movementX||e.movementY))choose(i,false);
      },events);
      button.addEventListener('click',()=>{
        choose(i,true);
        // A tap is a direct selection. Allow the reader to reach the actions immediately.
        if(!reduced.matches){
          const used=Math.max(0,stage.getBoundingClientRect().top-track.getBoundingClientRect().top);
          track.style.setProperty('--travel',used+'px');
          geometry=null;
        }
      },events);
      button.addEventListener('focus',()=>{if(button.matches(':focus-visible'))choose(i,true)},events);
      button.addEventListener('keydown',e=>{
        const last=rows.length-1;
        const target=({ArrowDown:(i+1)%rows.length,ArrowUp:(i+last)%rows.length,Home:0,End:last})[e.key];
        if(target!==undefined){
          e.preventDefault();buttons[target].focus();choose(target,true);
        }else if(e.key==='Escape')choose(-1,true);
        else if(e.key==='Tab'&&!e.shiftKey&&active===i){
          e.preventDefault();panels[i].querySelector('a').focus();
        }
      },events);
    });
    deck.addEventListener('keydown',e=>{
      if(active<0)return;
      if(e.key==='Escape'||(e.key==='Tab'&&e.shiftKey&&e.target.matches('.row-link'))){
        e.preventDefault();buttons[active].focus();
      }
    },events);
    deck.addEventListener('pointermove',e=>{
      if(reduced.matches||e.pointerType!=='mouse'||active<0)return;
      cancelAnimationFrame(tilt);
      tilt=requestAnimationFrame(()=>{
        const b=deck.getBoundingClientRect();
        deck.style.setProperty('--tx',((e.clientX-b.left)/b.width-.5)*6+'px');
        deck.style.setProperty('--ty',((e.clientY-b.top)/b.height-.5)*5+'px');
      });
    },events);
    deck.addEventListener('pointerleave',clear,events);
    track.classList.add('enhanced');
    select(-1);enter();paint();
    const sizeObserver=window.ResizeObserver&&new ResizeObserver(resize);
    if(sizeObserver)for(const el of [stage,list,header])sizeObserver.observe(el);
    window.addEventListener('scroll',queue,{...events,passive:true});
    window.addEventListener('resize',resize,events);
    reduced.addEventListener('change',()=>{clear();enter();resize()},events);
    events.signal.addEventListener('abort',()=>{
      observer?.disconnect();sizeObserver?.disconnect();
      clear();cancelAnimationFrame(frame);
    },{once:true});
  }

  function footerTurn(reduced,events,offline){
    const img=document.querySelector('[data-turn]');
    if(!img)return;
    const still=img.getAttribute('src');
    const turn=offline?.images.turn||img.dataset.turn;
    let observer,played=false;
    function start(){
      if(played||reduced.matches)return;
      played=true;
      observer?.disconnect();
      img.addEventListener('error',()=>{img.src=still},{...events,once:true});
      img.src=turn;
    }
    function observe(){
      observer?.disconnect();
      if(reduced.matches){img.src=still;return}
      if(!('IntersectionObserver' in window)){start();return}
      observer=new IntersectionObserver(entries=>{
        if(entries.some(item=>item.isIntersecting&&item.intersectionRatio>=.4))start();
      },{threshold:.4});
      observer.observe(img);
    }
    observe();reduced.addEventListener('change',observe,events);
    events.signal?.addEventListener('abort',()=>observer?.disconnect(),{once:true});
  }

  if(typeof document==='undefined'){
    if(typeof module!=='undefined')module.exports={wireDrawer,treatmentAt,treatmentCards,footerTurn,rootsTransition};
    return;
  }
  function mount(){
    const offline=window.AYURA_OFFLINE;
    const events=offline?.events||{};
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const header=document.getElementById('header');
    if(!offline&&location.protocol==='file:'){
      // Root-relative site files also work when reviewing the unpacked folder.
      const root=document.documentElement.dataset.diskRoot;
      document.querySelectorAll('a[href^="/"]').forEach(a=>{
        const url=new URL(a.getAttribute('href').slice(1),new URL(root,location.href));
        if(url.pathname.endsWith('/'))url.pathname+='index.html';
        a.href=url.href;
      });
      for(const attr of ['src','data-src','data-turn','srcset','data-srcset']){
        for(const node of document.querySelectorAll('['+attr+'^="/assets/"]')){
          node.setAttribute(attr,node.getAttribute(attr).replaceAll('/assets/',root+'assets/'));
        }
      }
      const gallery=document.getElementById('pictures');
      if(gallery)gallery.textContent=gallery.textContent.replaceAll('/assets/',root+'assets/');
    }else if(!offline){
      // Preserve the initial shell's fonts, scripts and styles across history changes.
      document.querySelectorAll('head link[href],head script[src]').forEach(el=>{
        const k=el.hasAttribute('href')?'href':'src';
        if(el.getAttribute(k).startsWith('.'))el.setAttribute(k,new URL(el.getAttribute(k),location.href).pathname);
      });
    }
    wireDrawer(document.querySelector('.hamburger'),document.getElementById('site-menu'),reduced,events);
    const onScroll=()=>header.classList.toggle('scrolled',scrollY>24);
    addEventListener('scroll',onScroll,{...events,passive:true});
    footerTurn(reduced,events,offline);
    function initPage(page,initial){
      const owner=new AbortController();
      const unmount=window.AyuraTransitions?.mountSections(page);
      setupPage(page,reduced,offline,{signal:owner.signal});
      onScroll();
      // Text Reveal 02 runs after fonts load, and again after a page swap.
      if(window.textReveal02){
        if(reduced?.matches??reduced)page.querySelectorAll('[data-reveal-02]').forEach(el=>el.style.visibility='visible');
        else document.fonts.ready.then(()=>window.textReveal02(page));
      }
      return ()=>{owner.abort();unmount?.()};
    }
    if(!offline&&window.AyuraTransitions&&document.documentElement.hasAttribute('data-fade-transition')){
      window.AyuraTransitions.pageTransition01(document,initPage);
    }else{
      const dispose=initPage(document.getElementById('main'),true);
      events.signal?.addEventListener('abort',dispose,{once:true});
    }
  }
  function setupPage(page,reduced,offline,events){
    const $=selector=>page.querySelector(selector);
    const all=selector=>[...page.querySelectorAll(selector)];
    rootsTransition(page,reduced,events);
    treatmentCards(page,reduced,events);
    function update(id,n){
      const el=$('#'+id+'-num');
      el.textContent=String(n+1).padStart(2,'0');
      el.nextElementSibling.firstElementChild.style.transform='translateX('+(n*100)+'%)';
    }
    const wrap=(n,length)=>(n+length)%length;
    function swipe(region,change){
      let start;
      region.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{...events,passive:true});
      region.addEventListener('touchend',e=>{
        if(!start||e.touches.length)return;
        const end=e.changedTouches[0],x=end.clientX-start.clientX,y=end.clientY-start.clientY;
        if(Math.abs(x)>55&&Math.abs(x)>1.6*Math.abs(y))change(x<0?1:-1);
        start=null;
      },{...events,passive:true});
    }
    const slides=all('.slide');
    let current=0;
    if(slides.length){
      const titles=['Herbal oil preparation','Pinda Sweda massage','Shirodhara oil therapy','The garden pavilion'];
      const change=delta=>{
        current=wrap(current+delta,slides.length);
        const target=slides[current];
        if(target.dataset.src&&!target.getAttribute('src')){
          target.loading='eager';
          if(target.dataset.srcset)target.srcset=target.dataset.srcset;
          target.src=target.dataset.src;
        }
        slides.forEach(s=>s.setAttribute('aria-hidden',String(s!==target)));
        const display=()=>{
          if(slides[current]!==target)return;
          slides.forEach(s=>s.classList.toggle('active',s===target));
        };
        if(target.complete)display();else target.addEventListener('load',display,{...events,once:true});
        update('slide',current);$('.hero-title').textContent=titles[current];
      };
      change(0); all('[data-slide]').forEach(b=>b.onclick=()=>change(Number(b.dataset.slide)));
      swipe($('.hero'),change);
    }
    const gallery=$('#gallery');
    if(gallery){
      const photos=JSON.parse($('#pictures').textContent);
      let index=0,opener;
      const go=delta=>{
        index=wrap(index+delta,photos.length);
        const p=photos[index],img=$('#current-photo');
        img.parentElement.className=p.pair?"pair "+p.pair:"";
        img.src=offline?.images[p.url]||p.url;img.alt=p.alt;$('#current-caption').textContent=p.alt;
        update('photo',index);
      };
      all('[data-gallery]').forEach(b=>b.onclick=()=>{opener=b;index=current;go(0);gallery.showModal()});
      all('[data-photo]').forEach(b=>b.onclick=()=>go(Number(b.dataset.photo)));
      $('[data-close]').onclick=()=>gallery.close();
      gallery.onclose=()=>opener?.focus({preventScroll:true});
      gallery.onkeydown=e=>{
        if(['ArrowRight','ArrowLeft'].includes(e.key)){
          e.preventDefault();go(e.key==='ArrowRight'?1:-1);
        }
      };
      swipe(gallery,go);
    }
  }
  if(document.readyState==='loading'&&!window.AYURA_OFFLINE){
    document.addEventListener('DOMContentLoaded',mount,{once:true});
  }else mount();
})();
