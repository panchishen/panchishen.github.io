'use strict';

// Animate from the layout already in the document. Cancelling leaves the final page in place.
const pageMotion = (() => {
  const root=document.documentElement;
  const home=document.body.dataset.page==='home';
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
    // The observer computes the whole group's delays on the document clock.
    // A busy compositor can otherwise postpone just the title to a later frame.
    if(home && id==='section-in' && document.timeline.currentTime!==null)
      animation.startTime=document.timeline.currentTime;
    active.set(el,animation);
    animation.onfinish=animation.oncancel=()=>{
      if(active.get(el)===animation)active.delete(el);
    };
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
    show('h1',30,pace,{opacity:home?0:.16,translate:'0 '+rise+'px'});
    show('h1 em',110,pace,{opacity:.36,translate:'0 5px'});
    show(gate?'.hero p':'#intro .lead',home?180:135,pace,{opacity:home?0:.06,translate:'0 13px'});
    if(gate){
      show('.hero .wave',170,1060,{opacity:0,translate:'2% 12px',rotate:'2deg'});
      return;
    }
    show('#intro .actions',home?270:210,700,{opacity:home?0:.14});
    show('#showcase,#scene .stage',home?340:240,pace+120,{opacity:home?0:.1,translate:'0 '+rise+'px'});
    show('#scene figcaption',430,620,{opacity:.05});
    // Delay only the initial automatic demonstration. A press on either control takes priority.
    ready=performance.now()+820;
  }

  // The text wrapper is display:contents on phones. Animate its actual children
  // and leave both the link and the movie at their final hit coordinates.
  function feature(panel,{delay=0,changing=false,instant=false}={}) {
    panel.classList.remove('entry-wait');
    for(const [selector,offset] of [['h3',0],['p',80],['.movie',120],['.detail-link',160]]){
      const el=panel.querySelector(selector);
      settle(el);
      if(instant || reduced.matches || keyboard() || !el.animate)continue;
      const from={opacity:0};
      if(selector==='h3')from.translate=changing?'0 6px':'0 12px';
      appear(el,from,changing?420:770,delay+(changing?offset/2:offset),changing?'change-film':'section-in');
    }
  }

  // A group has one clock, started by its title. Late rows only pay the
  // remaining delay, even when scrolling brings in just one row at a time.
  function homeEntries(){
    const cues=new Map();
    function group(title,...steps){
      const heading=document.querySelector(title);
      if(!heading)return;
      if(!cues.has(heading))cues.set(heading,{});
      steps.forEach((selector,i)=>{
        for(const el of document.querySelectorAll(selector))cues.set(el,{heading,wait:160+i*100});
      });
    }
    group('#feature-heading','.feature-tabs','.feature-panel');
    group('#client-title','.client-switch','.client-stage');
    group('#process','#journey');
    group('#chat-heading','.sent','.received','.chat-choices');
    group('#chat-heading','.chat-info','.handoff');
    group('#launch-title','.launch-steps li');
    group('#launch-title','#requirements .conditions a','#systems-title');
    group('#systems-title','.system-logos li','.system-choice');
    group('#pricing h2','.quote','.consult');
    group('#voices h2','.clips .clip','#voices .expand');
    group('#company h2','.company-links,.people article','.doc-label h3');
    group('.doc-label h3','.technical','.records a');
    group('#plans h2','#plans p');
    group('#formTitle','#demo .lead','#demo .after-request,#demo .sheet','#demo .guide-art','#end .columns,#end .legal');

    // At narrow widths some columns stack in a different order. Check the
    // breakpoint at reveal time, so that rotating the phone works mid-page.
    function stack(maxWidth,...selectors){
      for(let i=1;i<selectors.length;i++){
        const heading=document.querySelector(selectors[i-1]);
        const cue=cues.get(document.querySelector(selectors[i]));
        if(cue && cues.has(heading))cue.stacked={maxWidth,heading,wait:100};
      }
    }
    stack(940,'.chat-choices','.chat-info','.handoff');
    stack(700,'.launch-steps li:last-child','#requirements .conditions a','#systems-title');
    return cues;
  }

  function enterHome(cues,el,now,top,index=0){
    const cue=cues.get(el);
    if(cue.at!==undefined)return cue.at;
    const pending=el.classList.contains('entry-wait');
    el.classList.remove('entry-wait');
    if(!pending || document.hidden || reduced.matches || keyboard() || top<0 ||
      el.matches(':focus-within') || el.closest(':target:not(body)'))return cue.at=-Infinity;
    // In a split layout the illustration can reach the viewport first.
    const {heading,wait}=innerWidth<=cue.stacked?.maxWidth?cue.stacked:cue;
    const start=heading
      ? (cues.get(heading).at ?? enterHome(cues,heading,now,heading.getBoundingClientRect().top)) + wait
      : (el.id==='feature-heading' && scrollY<8 ? ready-330 : 0);
    const stagger=el.matches('.system-logos li')?30:45;
    const delay=Math.max(0,start-now)+Math.min(index,3)*stagger;
    if(el.matches('.feature-panel'))feature(el,{delay});
    else {
      const title=el.matches('h2,h3');
      const from={opacity:0};
      if(title || el.matches('.chat-info,.launch-steps li,.people article,#plans p,#demo p'))
        from.translate=innerWidth<=700?'0 12px':'0 18px';
      appear(el,from,title?860:780,delay);
      // On a jump straight to the chat there is no flight to carry the orb.
      // During a normal scroll its visibility belongs to the transfer instead.
      if(delay>150 && el.matches('#try.docked .received'))appear(el.previousElementSibling,{opacity:0},780,delay);
    }
    return cue.at=now+delay;
  }

  function enter(element,index) {
    const card=element.matches('.cards a,.clip,#messages li,.directions>*');
    const small=element.matches('.system-logos li,.people article,.records a,.expand');
    const heading=element.matches('h2,h3,.head,.selector');
    const delay=Math.min(index,3)*(blue?66:warm?92:80);
    const duration=(blue?680:warm?850:770)+(small?-55:heading?40:0);
    const rise=(innerWidth<=700?12:18)+(warm?3:0);
    const from={opacity:heading ? .32 : small ? .25 : .14,translate:'0 '+rise+'px'};
    if(card && blue)from.translate='-11px 6px';

    if(card && neon)from.scale='.984';
    if(small)from.translate='0 10px';
    if(element.matches('.cards a,.clip,.records a')){
      from.transform='translate('+from.translate.split(' ').join(',')+')';
      delete from.translate;
    }
    // A control may already be under the pointer when the page arrives.
    // Fade toolbars, forms and their hit areas in place. Never shift a sticky heading.
    if(element.matches('button,.gallery,.selector,.views,.head,.sheet,.quote,.conditions a,.company-links,#systems .system-logos li,.system-choice,.chat-choices,.handoff,#journey,#faq details,#variants article,#messages h2'))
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
        if(home){settle(el);continue}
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
      if(reduced.matches)document.querySelectorAll('.in-view,.entry-wait')
        .forEach(el=>el.classList.remove('in-view','entry-wait'));
    });
    intro();
    if(!('IntersectionObserver' in window))return;
    const cues=home?homeEntries():null;
    const brands=document.querySelector('.brands');
    const stage=document.querySelector('.client-stage');
    let nextLogo=0;
    if(brands){
      // Scrolling underneath a stationary pointer must not leave a coloured mark.
      brands.addEventListener('pointermove',ev=>{
        if(ev.pointerType==='mouse')brands.classList.add('can-hover');
      });
      brands.addEventListener('pointerleave',()=>brands.classList.remove('can-hover'));
      let restore;
      brands.addEventListener('pointerup',ev=>{
        const item=ev.target.closest('li');
        if(!item || ev.pointerType==='mouse')return;
        clearTimeout(restore);
        brands.querySelector('.touched')?.classList.remove('touched');
        item.classList.add('touched');
        restore=setTimeout(()=>item.classList.remove('touched'),1000);
      });
    }
    if(brands && !reduced.matches && !keyboard()){
      brands.classList.add('color-wave');
      reduced.addEventListener('change',()=>brands.classList.remove('color-wave'),{once:true});
    }
    const show=entries=>{
      const row=new Map();
      const now=document.timeline.currentTime??performance.now();
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        const el=entry.target;
        if(el.matches('.brands li')){
          // Queue in reading order. A row below the fold keeps its colour until visible.
          if(entry.intersectionRatio<.6)continue;
          observer.unobserve(el);
          if(!brands.classList.contains('color-wave'))continue;
          if(keyboard() || document.hidden){
            brands.classList.remove('color-wave');
            continue;
          }
          const start=Math.max(Math.max(now,cues?.get(stage)?.at||0)+320,nextLogo);
          nextLogo=start+70;
          el.style.setProperty('--cue',Math.round(start-now)+'ms');
          el.classList.add('in-view');
          continue;
        }
        if(cues){
          const parent=el.parentElement;
          const index=row.get(parent)||0;
          enterHome(cues,el,now,entry.boundingClientRect.top,index);
          if(el.matches('li,.clip,.people article,.records a'))row.set(parent,index+1);
          observer.unobserve(el);
          continue;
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
        if(el.matches('.scheme,#messages li,.video-art,.invitation')) {
          el.style.setProperty('--cue',Math.min(3,position)*90+'ms');
          el.classList.add('in-view');
        }
        if(el.matches('.scheme,.video-art,.invitation'))continue;
        enter(neon && el.matches('#messages li') ? el.querySelector('.copy') : el,position);
      }
    };
    const observer=new IntersectionObserver(show,{rootMargin:'0px 0px 7px',threshold:[0,.35,.6]});
    if(cues){
      for(const el of cues.keys()){
        if(!reduced.matches && !keyboard())el.classList.add('entry-wait');
        observer.observe(el);
      }
      for(const logo of brands.children)observer.observe(logo);
      return;
    }
    const targets=gate?[
      'main>.intro','.case>.meta','.case>.head','.pair>.gallery','.pair>.copy','.notes>*',
      '.style h2','.directions>*','.fonts h2','.fontrow','.results h2','.results>ol',
      '.compare .selector','.compare .views','#variants article'
    ]:[
      '.feature-tabs','.feature-panel','#clients h2','.brands li','button.expand',
      '#process','#journey','#tasks h2','.cards a','#try h2','.chat-info','.sent','.chat-choices','.handoff',
      '#messages h2','#messages li','.need h2','.need p','.scheme','.conditions li','.conditions a',
      '#launch-title','.launch-steps li','#systems h3','.system-logos li','.system-choice','#pricing h2','.consult','.quote',
      '#voices h2','.clips .clip','#company h2','.people article','.doc-label h3','.records a','.company-links','.technical',
      '#plans h2','#plans p','#faq h2','#faq details','#demo .invitation','#demo .invitation h2',
      '#demo .invitation p','#demo .sheet','#demo .guide-art','#demo .video-art','#related h2'
    ];
    for(const el of document.querySelectorAll(targets.join(',')))observer.observe(el);
  }
  return {observe,ease,demoDelay,feature};
})();
