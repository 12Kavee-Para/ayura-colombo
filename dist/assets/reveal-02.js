/* Text Reveal 02 */
(()=>{
  if(!window.gsap||!window.SplitText||!window.ScrollTrigger){
    document.querySelectorAll('[data-reveal-02]').forEach(el=>el.style.visibility='visible');return;
  }
  gsap.registerPlugin(SplitText,ScrollTrigger);
  window.textReveal02=function(scope=document,delay=0,{ignoreManual=false}={}){
    const base={duration:0.04,stagger:0.03,ease:'power1.out'};
    const CONFIG={lines:base,words:base,chars:base,scrollStart:'top 85%',scrubStart:'top 80%',scrubEnd:'top 20%',once:true,markers:false};
    const TYPES={lines:{type:'lines',linesClass:'line'},words:{type:'words, lines',wordsClass:'word',linesClass:'line'},
      chars:{type:'chars, words, lines',charsClass:'char',wordsClass:'word',linesClass:'line'}};
    const all=[...scope.querySelectorAll('[data-reveal-02]')];
    gsap.set(ignoreManual?all:all.filter(el=>!el.hasAttribute('data-manual')),{visibility:'visible'});
    all.forEach(el=>{
      const splitType=el.getAttribute('data-reveal-02'),c=CONFIG[splitType];
      if(!c)return;
      const options={...TYPES[splitType],autoSplit:true};
      if(!ignoreManual&&el.hasAttribute('data-manual')){SplitText.create(el,options);return}
      const scrollMode=el.getAttribute('data-scroll'),useScroll=el.hasAttribute('data-scroll'),useScrub=scrollMode==='scrub';
      SplitText.create(el,{...options,onSplit(instance){
        const number=(v,d)=>Number.isNaN(parseFloat(v))?d:parseFloat(v);
        const elDelay=number(el.dataset.delay,0);
        const once=el.hasAttribute('data-once')?el.getAttribute('data-once')!=='false':CONFIG.once;
        const tween={opacity:0.1,duration:number(el.dataset.duration,c.duration),stagger:number(el.dataset.stagger,c.stagger),
          delay:useScroll?elDelay:elDelay+delay,immediateRender:true,ease:el.dataset.ease||c.ease};
        if(useScrub){
          tween.scrollTrigger={trigger:el,start:CONFIG.scrubStart,end:CONFIG.scrubEnd,scrub:true,markers:CONFIG.markers,
            ...(once&&{onLeave:self=>self.kill(false)})};
        }else if(useScroll){
          tween.scrollTrigger={trigger:el,start:`clamp(${scrollMode||CONFIG.scrollStart})`,markers:CONFIG.markers,
            ...(once?{once:true}:{toggleActions:'play none none reverse'})};
        }
        return gsap.from(instance[splitType],tween);
      }});
    });
  };
})();
