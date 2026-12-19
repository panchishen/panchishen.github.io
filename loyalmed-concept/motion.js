'use strict';

// Animate from the layout already in the document. Cancelling leaves the final page in place.
const pageMotion = (() => {
  const root=document.documentElement;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const keyboard=()=>root.hasAttribute('data-keyboard');
  const css=getComputedStyle(root);
  const ease=css.getPropertyValue('--ease-out').trim();
  const reveal=css.getPropertyValue('--ease-reveal').trim();
  const variant=['blue','warm','neon'].find(name=>root.classList.contains(name))||'gate';
  const blue=variant==='blue',warm=variant==='warm',neon=variant==='neon',gate=variant==='gate';
  const active=new Map();
  let ready=0;
  const demoDelay=()=>Math.max(0,ready-performance.now());
  function settle(el) {
    active.get(el)?.cancel();
    active.delete(el);
  }
  function stop(){
    ready=0;
    for(const target of active.keys())settle(target);
  }

  // Individual transform properties preserve the original rotation of a card or illustration.
  function appear(el,from,duration,delay=0,id='section-in') {
    const animation=el.animate([from,{}],{id,duration,delay,easing:reveal,fill:'backwards'});
    active.set(el,animation);
    animation.onfinish=()=>active.delete(el);
  }

  function intro(){
    if(reduced.matches || document.hidden || scrollY>8 || keyboard() ||
       (location.hash && location.hash!=='#top') || document.querySelector('dialog[open]') ||
       performance.getEntriesByType('navigation')[0]?.type==='back_forward') return;
    const rise=innerWidth<700?14:20;
    const pace=blue?770:warm?880:830;
    const show=(selector,delay,duration,from)=>{
      for(const el of document.querySelectorAll(selector))appear(el,from,duration,delay,'hero-in');
    };
    show('header .bar',0,650,{opacity:.35});
    show(gate?'.hero .meta':'#intro .eyebrow',0,650,{opacity:.12,translate:'0 8px'});
    show('h1',30,pace,{opacity:.16,translate:'0 '+rise+'px'});
    show('h1 em',110,pace,{opacity:.36,translate:'0 5px'});
    show(gate?'.hero p':'#intro .lead',135,pace,{opacity:.06,translate:'0 13px'});
    if(gate){
      show('.hero .wave',170,1060,{opacity:0,translate:'2% 12px',rotate:'2deg'});
      return;
    }
    show('#intro .actions',210,700,{opacity:.14});
    // Never transform #network itself: the outer drawings use the wider hero as their containing block.
    show('#network .connections,#scene .stage',240,pace+120,{opacity:.06,translate:'0 '+rise+'px'});
    show('#network .vignette .drawing:first-child',260,pace+180,
      {opacity:0,translate:'-13px 10px',rotate:warm?'-1.5deg':'0deg'});
    show('#network .vignette .drawing:last-child',340,pace+180,
      {opacity:0,translate:'13px 10px',rotate:warm?'1.5deg':'0deg'});
    show('#network .field',160,1150,{opacity:0,translate:'0 12px'});
    show('#scene figcaption,#network figcaption',430,620,{opacity:.05});
    // Delay only the initial automatic demonstration. A press on either control takes priority.
    ready=performance.now()+820;
  }

  function enter(element,index) {
    const card=element.matches('.task-links a,.cards a,.clip,.timeline>div,#messages li,.directions>*');
    const small=element.matches('.brands img,.system-logos li,.people article,.records a,.geography button,.expand');
    const heading=element.matches('h2,h3,.head,.selector');
    const delay=Math.min(index,3)*(blue?66:warm?92:80);
    const duration=(blue?680:warm?850:770)+(small?-55:heading?40:0);
    const rise=(innerWidth<=700?12:18)+(warm?3:0);
    const from={opacity:heading ? .32 : small ? .25 : .14,translate:'0 '+rise+'px'};
    if(card && blue)from.translate='-11px 6px';
    if(card && warm)from.rotate=element.matches(':nth-child(even)')?'.95deg':'-.95deg';
    if(card && neon)from.scale='.984';
    if(small)from.translate='0 10px';
    if(element.matches('.task-links a,.cards a,.clip,.records a')){
      from.transform='translate('+from.translate.split(' ').join(',')+')';
      delete from.translate;
    }
    // A control may already be under the pointer when the page arrives.
    // Fade toolbars, forms and their hit areas in place. Never shift a sticky heading.
    if(element.matches('button,.gallery,.selector,.views,.head,.sheet,.quote,.conditions a,.company-links,.bot-link,#faq details,#variants article,#messages h2'))
      delete from.translate;
    appear(element,from,duration,delay);
  }

  function observe() {
    if(!Element.prototype.animate)return;
    // Settle keyboard focus instantly. For a pointer, preserve the current frame
    // through release, even if a link or card is entering under the cursor.
    const held=new Set();
    function release(){
      for(const animation of held)if(animation.playState==='paused')animation.play();
      held.clear();
    }
    document.addEventListener('pointerdown',event=>{
      for(const [el,animation] of active)if(el.contains(event.target)){
        animation.pause();
        held.add(animation);
      }
    },true);
    for(const event of ['pointerup','pointercancel','blur'])window.addEventListener(event,release,true);
    document.addEventListener('focusin',event=>{
      if(keyboard())for(const el of active.keys())if(el.contains(event.target))settle(el);
    });
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
    document.addEventListener('keydown',()=>{if(keyboard())stop()});
    addEventListener('hashchange',stop);
    reduced.addEventListener('change',()=>{
      stop();
      if(reduced.matches)document.querySelectorAll('.in-view,.map-wait').forEach(el=>el.classList.remove('in-view','map-wait'));
    });
    intro();
    if(!('IntersectionObserver' in window))return;
    const show=entries=>{
      const row=new Map();
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        const el=entry.target;
        if(el.matches('.map')){
          const wait=entry.intersectionRatio<.35 && !reduced.matches && !keyboard() && !el.matches(':focus-within');
          el.classList.toggle('map-wait',wait);
          if(wait)continue;
        }
        if(el.matches('.scheme,.video-art') && entry.intersectionRatio<.35)continue;
        observer.unobserve(el);
        // Keep anchor targets and the keyboard path stable, including direct links into the comparison.
        if(document.hidden || reduced.matches || keyboard() || el.matches(':focus-within') ||
           entry.boundingClientRect.top<0 || el.closest(':target:not(body)') ||
           (gate && ['#compare','#homes'].includes(location.hash) && el.closest('.compare')))continue;
        const parent=el.parentElement;
        const position=row.get(parent)||0;
        row.set(parent,position+(el.matches('h2,h3,.head,.selector')?0:1));
        if(el.matches('.scheme,.map,.timeline>div,#messages li,.video-art,.devices,.task-links a,.invitation')) {
          el.style.setProperty('--cue',Math.min(3,position)*90+'ms');
          el.classList.add('in-view');
        }
        if(el.matches('.scheme,.map,.video-art,.invitation'))continue;
        enter(neon && el.matches('#messages li') ? el.querySelector('.copy') : el,position);
      }
    };
    const observer=new IntersectionObserver(show,{rootMargin:'0px 0px 7px',threshold:[0,.35]});
    const targets=gate?[
      'main>.intro','.case>.meta','.case>.head','.pair>.gallery','.pair>.copy','.notes>*',
      '.style h2','.directions>*','.fonts h2','.fontrow','.results h2','.results>ol',
      '.compare .selector','.compare .views','#variants article'
    ]:[
      '#choices h2','.task-links a','#clients h2','.brands:first-of-type img','button.expand','.geography>div','.map',
      '#process h2','.timeline>div','.presentation','#tasks h2','.cards a','#try h2','#try p','#try .bot-link','.devices',
      '#messages h2','#messages li','.need h2','.need p','.scheme','.conditions li','.conditions a',
      '#systems h3','.system-logos li','#systems .split>div','#pricing h2','#pricing .lead','.quote',
      '#voices h2','.clips:not([id]) .clip','#company h2','.people article','.doc-label','.records a','.company-links',
      '#plans h2','#plans p','#faq h2','#faq details','#demo .invitation','#demo .invitation h2',
      '#demo .invitation p','#demo .sheet','#demo .video-art','#related h2'
    ];
    for(const el of document.querySelectorAll(targets.join(',')))observer.observe(el);
  }
  return {observe,ease,demoDelay};
})();
