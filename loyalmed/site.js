(()=>{
'use strict';
// Keep keyboard travel instant, even when a mouse happens to rest over a control.
{
  const root = document.documentElement;
  const usePointer = () => root.removeAttribute('data-keyboard');
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (['Tab','Enter',' ','Escape','ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(event.key)) {
      root.setAttribute('data-keyboard','');
      document.addEventListener('pointermove', usePointer, {once:true});
    }
  },true);
  document.addEventListener('pointerdown', usePointer,true);
}

const select = q => document.querySelector(q);
const pageId = document.body.dataset.page;
const assetRoot = document.body.dataset.root;
const toggle = select('#toggle');
const chooser = select('#chooser');
const narrow = matchMedia('(max-width: 1160px)');

function closeMenu() {
  if (toggle.getAttribute('aria-expanded') === 'true') {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = 'Меню';
    toggle.setAttribute('aria-label', 'Меню');
  }
  chooser.open = false;
}
toggle.onclick = () => {
  if (toggle.getAttribute('aria-expanded') === 'true') closeMenu();
  else {
    toggle.setAttribute('aria-expanded', 'true');
    toggle.textContent = 'Закрыть';
    toggle.setAttribute('aria-label', 'Закрыть меню');
    chooser.open = true;
  }
};
// Chromium may blur a hidden control before firing the media query event.
let lastControl=null;
document.addEventListener('focusin',event=>{lastControl=event.target});
document.addEventListener('pointerdown',event=>{
  if(!event.target.closest('nav,#toggle'))lastControl=null;
});
narrow.addEventListener('change',()=>{
  const focused=document.activeElement===document.body?lastControl:document.activeElement;
  const heading=chooser.querySelector('summary');
  if(narrow.matches&&document.querySelector('#nav').contains(focused)){
    toggle.focus({preventScroll:true});
  }else if(!narrow.matches&&(focused===toggle||chooser.contains(focused))){
    heading.focus({preventScroll:true});
  }
  closeMenu();
});
document.addEventListener('click', event => {
  if (!event.target.closest('nav,#toggle') || event.target.closest('nav a')) closeMenu();
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('nav,#toggle')) closeMenu();
  else if (!narrow.matches && !chooser.contains(event.target)) chooser.open=false;
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (toggle.getAttribute('aria-expanded') === 'true') toggle.focus();
  else if (chooser.open) chooser.querySelector('summary').focus();
  closeMenu();
});

function setupHeaderScroll() {
  const header = select('.mast');
  const root = document.documentElement;
  const hideAfter = 16;
  const revealAfter = 6;
  let pivot = scrollY;

  function showHeader() {
    pivot = scrollY;
    header.classList.remove('is-retracted');
  }

  function onScroll() {
    // Ignore elastic overscroll. Track distance from the last turn, even on a slow touchpad.
    const y = Math.max(0, Math.min(scrollY, root.scrollHeight - root.clientHeight));
    if (header.classList.contains('is-retracted')) {
      pivot = Math.max(pivot, y);
      if (y <= header.offsetHeight || pivot - y >= revealAfter) showHeader();
      return;
    }

    pivot = Math.min(pivot, y);
    if (y <= header.offsetHeight || y - pivot < hideAfter) return;
    pivot = y;
    const usingNav = header.contains(document.activeElement);
    if (usingNav || chooser.open || toggle.getAttribute('aria-expanded') === 'true' || select('dialog[open]')) return;
    header.classList.add('is-retracted');
  }

  header.addEventListener('focusin', showHeader);
  window.addEventListener('wheel', () => root.removeAttribute('data-keyboard'), {passive:true});
  document.addEventListener('click', event => {
    // Repeating the current anchor scrolls again without firing hashchange.
    const link = event.target.closest('a[href^="#"]');
    if (link && link.hash === location.hash) requestAnimationFrame(showHeader);
  });
  window.addEventListener('pageshow', showHeader);
  window.addEventListener('hashchange', showHeader);
  window.addEventListener('scroll', onScroll, {passive:true});
}

setupHeaderScroll();
if (pageId==='story' && new URLSearchParams(location.search).get('from')==='single') {
  const back=select('.story-top a[data-short]');
  if(back)back.href=back.dataset.short;
}

// Animate from the layout already in the document. Cancelling leaves the final page in place.
const pageMotion = (() => {
  const root=document.documentElement;
  const home=document.body.dataset.page==='home';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const keyboard=()=>root.hasAttribute('data-keyboard');
  const css=getComputedStyle(root);
  // WebKit can return empty values during navigation. Mirror controls.css until styles resolve.
  const ease=css.getPropertyValue('--ease-out').trim()||'cubic-bezier(.22,.68,.26,1)';
  const reveal=css.getPropertyValue('--ease-reveal').trim()||'cubic-bezier(.26,.16,.20,1)';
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
    const pace=880;
    const show=(selector,delay,duration,from)=>{
      for(const el of document.querySelectorAll(selector))appear(el,from,duration,delay,'hero-in');
    };
    show('header .bar',0,650,{opacity:.35});
    show('#intro .eyebrow',0,650,{opacity:.12,translate:'0 8px'});
    show('h1',30,pace,{opacity:home?0:.16,translate:'0 '+rise+'px'});
    show('h1 em',110,pace,{opacity:.36,translate:'0 5px'});
    show('#intro .lead',home?180:135,pace,{opacity:home?0:.06,translate:'0 13px'});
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
    // Start the pin sequence on entry, once the section heading is visible.
    if(el.matches('.client-stage') && !el.querySelector('#client-map').hidden)el.classList.add('view-motion');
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
    const small=element.matches('.system-logos li,.people article,.records a,.expand');
    const heading=element.matches('h2,h3,.head,.selector');
    const delay=Math.min(index,3)*92;
    const duration=850+(small?-55:heading?40:0);
    const rise=(innerWidth<=700?12:18)+3;
    const from={opacity:heading ? .32 : small ? .25 : .14,translate:'0 '+rise+'px'};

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
    const show=entries=>{
      const row=new Map();
      const now=document.timeline.currentTime??performance.now();
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        const el=entry.target;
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
           entry.boundingClientRect.top<0 || el.closest(':target:not(body)'))continue;
        const parent=el.parentElement;
        const position=row.get(parent)||0;
        row.set(parent,position+(el.matches('h2,h3,.head,.selector')?0:1));
        if(el.matches('.scheme,#messages li,.video-art,.invitation')) {
          el.style.setProperty('--cue',Math.min(3,position)*90+'ms');
          el.classList.add('in-view');
        }
        if(el.matches('.scheme,.video-art,.invitation'))continue;
        enter(el,position);
      }
    };
    const observer=new IntersectionObserver(show,{rootMargin:'0px 0px 7px',threshold:[0,.35,.6]});
    if(cues){
      for(const el of cues.keys()){
        if(!reduced.matches && !keyboard())el.classList.add('entry-wait');
        observer.observe(el);
      }
      return;
    }
    const targets=[
      '.feature-tabs','.feature-panel','#clients h2','button.expand',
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

const showMotion=matchMedia('(prefers-reduced-motion: reduce)');

// The original open-palm take is available for review via ?guide=orb#demo.
function mountDemoGuide(wrap,art){
  const original=new URLSearchParams(location.search).get('guide')==='orb';
  const id=original?'presenter':'assistant';
  // In one column the phone portrait follows the form in reading order.
  const host=original?wrap.querySelector('.invitation'):wrap;
  wrap.closest('#demo').dataset.portrait=id;
  // Pick once so turning the device doesn't restart the gesture.
  const compact=!original && matchMedia('(max-width: 940px)').matches &&
    (devicePixelRatio<=2 || navigator.connection?.saveData);
  const file=compact?'assistant-mobile':id;
  const side=compact?416:720;
  host.insertAdjacentHTML('beforeend',`
    <div class="guide-art" aria-hidden="true">
      <video poster="${assetRoot}film/${file}.webp" width="${side}" height="${side}" muted playsinline preload="none"></video>
      ${original?'<div class="guide-hand">'+art+'</div>':''}
    </div>`);
  const stage=host.querySelector('.guide-art');
  const film=stage.querySelector('video');
  if(!original){
    followFilm(stage,film,file);
    return;
  }
  // In the new take the palm stays level. Track the small lateral drift
  // (under six pixels in a 720px frame) and let the orb hover above it.
  const hand=stage.querySelector('.guide-hand');
  function pose(seconds){
    const progress=film.duration?(seconds/film.duration)%1:0;
    const angle=progress*2*Math.PI;
    const x=.78*Math.sin(angle);
    const y=.25*(Math.cos(angle)-1)+.4*Math.sin(angle*2);
    hand.style.transform='translate('+x+'%, '+y+'%)';
    hand.style.setProperty('--spin',progress+'turn');
  }
  if(film.requestVideoFrameCallback){
    function update(_,frame){
      if(film.hasAttribute('src'))pose(frame.mediaTime);
      film.requestVideoFrameCallback(update);
    }
    film.requestVideoFrameCallback(update);
  }else{
    let tick;
    function update(){
      if(film.paused)return;
      pose(film.currentTime);
      tick=requestAnimationFrame(update);
    }
    film.addEventListener('playing',update);
    film.addEventListener('pause',()=>cancelAnimationFrame(tick));
  }
  film.addEventListener('emptied',()=>pose(0));
  followFilm(stage,film,id,()=>pose(0));
}

// Silent illustrations. Load the selected example only once it can be seen.
// Keep a meaningful still and the HTML description when motion is disabled.
function followFilm(figure,film,id,onFailure){
  film.playsInline=true;
  film.defaultMuted=film.muted=true;
  film.loop=true;
  film.controls=false;
  film.tabIndex=-1;
  film.disablePictureInPicture=true;
  film.disableRemotePlayback=true;
  film.preload='none';
  const diagram=figure.id==='journey';
  const portrait=figure.classList.contains('guide-art');
  let inView=false,disposed=false,blocked=false,lead,primedAt=0;
  function stop(unload=false){
    clearTimeout(lead);
    film.autoplay=false;
    film.pause();
    if(unload&&film.hasAttribute('src')){
      film.removeAttribute('src');
      film.load();
    }
  }
  function fallback(){
    if(disposed||!film.hasAttribute('src'))return;
    blocked=true;
    stop(true);
    onFailure?.();
  }
  function sync(){
    clearTimeout(lead);
    if(disposed||blocked)return;
    if(showMotion.matches||!inView||document.hidden||figure.hasAttribute('data-in-chat')||document.querySelector('dialog[open]')){
      stop(showMotion.matches);
      return;
    }
    if(!film.paused)return;
    // Decode the opening frame while the headline and figure enter the page.
    const fresh=!film.hasAttribute('src');
    // Let Chrome paint the first tap after the jump from the hero to the form.
    // Only the first load needs a head start. Resume immediately after a pause.
    if(fresh && (diagram||portrait))primedAt=performance.now()+(diagram?820:300);
    const delay=diagram||portrait?primedAt-performance.now():figure.closest('.hero')?pageMotion.demoDelay():0;
    if(fresh){
      film.preload='auto';
      film.src=film.dataset.film||assetRoot+'film/'+id+'.mp4';
      if(delay>0)film.currentTime=.001;
    }
    if(delay>0){
      lead=setTimeout(sync,delay+1);
      return;
    }
    film.autoplay=true;
    film.play().catch(err=>{if(err.name!=='AbortError')fallback()});
  }
  // A native loop can land beyond its first frame on a busy decoder.
  // stop() clears autoplay for every intentional pause, including a hidden tab.
  function repeat(){
    if(film.autoplay&&film.loop&&film.paused)sync();
  }
  film.addEventListener('seeked',repeat);
  film.onerror=fallback;
  const observer='IntersectionObserver' in window?new IntersectionObserver(([entry])=>{
    // Let visitors see the first caption before the 25-second diagram starts.
    // On short landscape screens the whole composition may never fit.
    const whole=entry.boundingClientRect.height<=(entry.rootBounds?.height??innerHeight)*.8;
    const threshold=diagram&&whole&&!film.hasAttribute('src') ? .85 : .38;
    inView=entry.isIntersecting&&entry.intersectionRatio>=threshold;
    sync();
  },{threshold:[0,.38,.85]}):null;
  if(observer)observer.observe(figure.hasAttribute('data-muse')?film:figure);
  else {inView=true;sync()}
  const visibility=new MutationObserver(sync);
  visibility.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  if(diagram)visibility.observe(figure,{attributes:true,attributeFilter:['data-in-chat']});
  showMotion.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  return ()=>{
    disposed=true;
    observer?.disconnect();
    visibility.disconnect();
    showMotion.removeEventListener('change',sync);
    document.removeEventListener('visibilitychange',sync);
    film.removeEventListener('seeked',repeat);
    film.onerror=null;
    stop(true);
  };
}

function mountFilm(figure, resume=0) {
  const film=figure.querySelector('video');
  const id=figure.dataset.shot;
  if(resume>0)film.addEventListener('loadedmetadata',()=>{
    film.currentTime=resume%film.duration;
  },{once:true});
  const base=assetRoot+'film/'+id;
  const still=figure.hasAttribute('data-muse')?film.getAttribute('poster'):base+'.webp';
  const start=film.dataset.start||base+'-start.webp';
  const choosePoster=()=>{film.poster=showMotion.matches?still:start};
  choosePoster();
  showMotion.addEventListener('change',choosePoster);
  const release=followFilm(figure,film,id,()=>{
    showMotion.removeEventListener('change',choosePoster);
    film.poster=still;
  });
  return ()=>{
    showMotion.removeEventListener('change',choosePoster);
    release();
  };
}

function mountJourney(figure){
  const narrow=matchMedia('(max-width:760px)');
  let release,position=0;
  function choose(){
    const previous=figure.querySelector('video');
    if(previous?.readyState)position=previous.currentTime;
    release?.();
    previous?.remove();
    const [id,width,height]=narrow.matches?['journey-mobile',864,1152]:['journey',1920,896];
    const film=document.createElement('video');
    film.width=width;
    film.height=height;
    film.setAttribute('aria-hidden','true');
    figure.dataset.shot=id;
    figure.prepend(film);
    release=mountFilm(figure,position);
  }
  narrow.addEventListener('change',choose);
  choose();
}

function mountFeatures(){
  const tabs=[...document.querySelectorAll('#tasks [role=tab]')];
  const panel=select('#feature-panel');
  const items=tabs.map((tab,i)=>{
    const id=tab.id.slice(4);
    // Keep the text, link and video of each scenario together.
    const source=i?select('template[data-panel="'+id+'"]').content:panel;
    return {id,nodes:[...source.children]};
  });
  let active=-1,release;
  function show(index,animate=false){
    if(index===active)return;
    release?.();
    tabs.forEach((tab,i)=>{
      tab.setAttribute('aria-selected',String(i===index));
      tab.tabIndex=i===index?0:-1;
    });
    panel.setAttribute('aria-labelledby',tabs[index].id);
    panel.replaceChildren(...items[index].nodes);
    release=mountFilm(panel.querySelector('figure'));
    if(active!==-1)pageMotion.feature(panel,{changing:true,instant:!animate});
    active=index;
  }
  function focusTab(tab){
    tab.focus({preventScroll:true});
    const box=tab.getBoundingClientRect(),style=getComputedStyle(tab);
    const ring=parseFloat(style.outlineWidth)+parseFloat(style.outlineOffset);
    const header=select('.mast');
    const edge=header.classList.contains('is-retracted')?Math.max(0,header.getBoundingClientRect().bottom):header.offsetHeight;
    // Scrolling up reveals the whole masthead. Leave room for it and the
    // outline, and never move the page when the focused row is already visible.
    const top=box.top-ring,bottom=box.bottom+ring;
    const delta=top<edge?Math.floor(top-header.offsetHeight):Math.ceil(bottom-innerHeight);
    if(top<edge||delta>0)scrollBy({top:delta,behavior:'instant'});
  }
  tabs.forEach((tab,index)=>{
    tab.onclick=event=>show(index,event.detail>0);
    tab.onkeydown=event=>{
      const next={ArrowLeft:(index-1+tabs.length)%tabs.length,ArrowRight:(index+1)%tabs.length,Home:0,End:tabs.length-1}[event.key];
      if(next===undefined||event.altKey||event.metaKey||event.ctrlKey)return;
      event.preventDefault();
      show(next);
      focusTab(tabs[next]);
    };
  });
  const requested=new URLSearchParams(location.search).get('task');
  show(Math.max(0,items.findIndex(item=>item.id===requested)));
  if(location.hash==='#choices')location.replace('#tasks');
}

function animateVisit(scene,wire) {
  const label=scene.querySelector('#result');
  const press=scene.querySelector('.answer');
  const guide=scene.querySelector('.guide');
  label.dataset.longest=label.textContent.trim();
  let previous=-1,manual=false,finish;
  function show(step){
    if(scene.dataset.step===step)return;
    scene.dataset.step=step;
    label.replaceChildren(scene.querySelector('template[data-status="'+step+'"]').content.cloneNode(true));
  }
  function stop(){
    clearTimeout(finish);
    wire.stop();
    scene.classList.remove('play','confirmed','auto-press');
  }
  function start(){
    stop();
    manual=false;
    // Do not announce every automatic cycle to a screen reader.
    label.setAttribute('aria-live','off');
    show('waiting');
    scene.classList.toggle('intro-scene',previous<0);
    scene.style.setProperty('--lead-in','100ms');
    scene.classList.add('play');
  }
  function complete(animate=false){
    stop();
    if(animate&&!showMotion.matches)scene.classList.add('confirmed');
    show('result');
  }
  function answer(auto=false){
    if(scene.dataset.step==='pending')return;
    stop();
    if(auto)scene.classList.add('auto-press');
    else{
      manual=true;
      scene.classList.remove('film-paused');
      label.setAttribute('aria-live','polite');
    }
    show('pending');
    if(!showMotion.matches)wire.send();
    if(!auto)finish=setTimeout(()=>complete(true),showMotion.matches?450:980);
  }
  function tick(){
    const t=guide.currentTime;
    if(previous<0||t<previous-.12){
      // A late manual answer still gets its full transmission and confirmation.
      if(!manual||scene.dataset.step!=='pending')start();
    }
    previous=t;
    if(!manual){
      if(t>=2.54 && scene.dataset.step!=='result')complete(true);
      else if(t>=1.56 && scene.dataset.step==='waiting')answer(true);
    }
  }
  function staticResult(){
    previous=-1;
    manual=false;
    complete();
  }
  press.onclick=()=>answer(false);
  if(showMotion.matches)staticResult();
  else show('waiting');
  guide.addEventListener('playing',()=>{
    scene.classList.remove('film-paused');
    wire.resume();
    tick();
  });
  guide.addEventListener('pause',()=>{
    if(!manual){scene.classList.add('film-paused');wire.pause()}
  });
  if(guide.requestVideoFrameCallback){
    function frame(){
      if(!guide.paused)tick();
      guide.requestVideoFrameCallback(frame);
    }
    guide.requestVideoFrameCallback(frame);
  }else guide.addEventListener('timeupdate',()=>{if(!guide.paused)tick()});
  showMotion.addEventListener('change',()=>{if(showMotion.matches)staticResult()});
  followFilm(scene.querySelector('.stage'),guide,'presenter',staticResult);
}

// Anchor both ends to the actual cards, including after a font or width change.
function connectCards(scene) {
  const stage = scene.querySelector('.stage');
  const chat = scene.querySelector('.chat');
  const portrait = scene.querySelector('.guide');
  const record = scene.querySelector('.record');
  const path = scene.querySelector('.thread path');
  const bead = scene.querySelector('.thread circle');
  let delivery;
  // Sample the SVG wire only at dispatch or resize. The browser moves the bead
  // with compositor transforms instead of redrawing the dashed path every frame.
  const keyframes = () => {
    const length=path.getTotalLength();
    return Array.from({length:33},(_,i)=>{
      const p=path.getPointAtLength(length*i/32);
      return {opacity:Math.min(i/3,(32-i)/3,1),transform:'translate('+p.x+'px,'+p.y+'px)'};
    });
  };
  const draw = () => {
    // Reserve the palm's height, two 19px gaps and up to 3% inset on each
    // card. Text wrapping changes this minimum independently of the viewport.
    const spacing = 19;
    const minHeight = (chat.offsetHeight + record.offsetHeight + .14 * portrait.offsetWidth + 2 * spacing) / .94;
    stage.style.minHeight = Math.ceil(minHeight) + 'px';
    const chatBottom = chat.offsetTop + chat.offsetHeight;
    // The highest fingertip is 52.7% down the film. Allow space for the
    // notification's 15px entrance even when the reminder wraps.
    const palm = portrait.offsetTop + portrait.offsetWidth * .522;
    portrait.style.translate = '0 ' + Math.max(0, Math.ceil(chatBottom + spacing - palm)) + 'px';
    const start = chatBottom - 4;
    const right = chat.offsetLeft > record.offsetLeft || innerWidth > 940;
    const x = chat.offsetLeft + chat.offsetWidth * (right ? .78 : .12);
    const y = record.offsetTop + 4;
    const t = record.offsetLeft + record.offsetWidth * (right ? .82 : .18);
    const d = `M${x} ${start} C${x+(right?25:-20)} ${start+38} ${t+(right?8:-36)} ${y-32} ${t} ${y}`;
    if(path.getAttribute('d')===d) return;
    path.setAttribute('d',d);
    if(delivery) delivery.effect.setKeyframes(keyframes());
  };
  // Changing the stage height during observer delivery can trigger a resize loop.
  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      draw();
    });
  };
  if (window.ResizeObserver) {
    const watch = new ResizeObserver(schedule);
    for (const el of [stage,chat,record,portrait]) watch.observe(el);
  }
  window.addEventListener('resize',schedule);
  draw();
  return {
    send(){delivery=bead.animate?.(keyframes(),{id:'deliver',duration:940,easing:'linear'})},
    pause(){delivery?.pause()},
    resume(){if(delivery?.playState==='paused')delivery.play()},
    stop(){delivery?.cancel();delivery=null}
  };
}

function mountClientDirectory(host,initial){
  const find=s=>host.querySelector(s);
  const buttons=[...host.querySelectorAll('.client-switch button')];
  const list=find('#client-list'), map=find('#client-map');
  find('#client-list').append(find('#list-actions').content);
  const toggle=find('.client-switch'), stage=find('.client-stage');
  const motion=matchMedia('(prefers-reduced-motion: no-preference)');
  let current, resize;
  motion.addEventListener('change',()=>resize?.cancel());
  function show(view,fromPointer=false){
    const onMap=view!=='list';
    if(current===onMap)return;
    const change=fromPointer&&motion.matches&&typeof stage.animate==='function';
    const from=change?stage.getBoundingClientRect().height:0;
    resize?.cancel();
    for(const button of buttons)button.setAttribute('aria-pressed',String((button.dataset.view==='map')===onMap));
    toggle.classList.toggle('is-list',!onMap);
    stage.classList.toggle('view-motion',change);
    current=onMap;
    list.hidden=onMap;
    map.hidden=!onMap;

    if(change){
      // Start from the current height even if the previous transition is mid-flight.
      const to=stage.getBoundingClientRect().height;
      resize=stage.animate([{height:from+'px',overflow:'clip'},{height:to+'px',overflow:'clip'}],
        {id:'client-resize',duration:410,easing:'cubic-bezier(.22,.68,.26,1)'});
    }
  }

  for(const button of buttons){
    button.onclick=event=>show(button.dataset.view,event.detail>0);
    button.onkeydown=event=>{
      if(event.altKey||event.metaKey||event.ctrlKey)return;
      const next={ArrowLeft:0,ArrowRight:1,Home:0,End:1}[event.key];
      if(next===undefined)return;
      event.preventDefault();
      buttons[next].focus({preventScroll:true});
      show(buttons[next].dataset.view);
    };
  }
  show(initial);
  return show;
}

function mountReviews() {
  const list=document.getElementById('more-voices');
  if (!list) return;
  const button=document.querySelector('#voices .expand');
  const [more,less]=button.children;
  button.addEventListener('click', event => {
    const opening = list.hidden;
    const top = button.getBoundingClientRect().top;
    if(opening)for(const img of list.querySelectorAll('img'))img.loading='eager';
    list.hidden = !opening;
    button.setAttribute('aria-expanded', String(opening));
    more.hidden = opening;
    less.hidden = !opening;

    // Reveal the first new row, even if the control was at the bottom of the screen.
    // When folding, keep the button where the visitor pressed it.
    const target = opening ? list : button;
    const minTop = document.querySelector('header').offsetHeight + 12;
    const maxTop = innerHeight - (opening ? Math.min(list.firstElementChild.offsetHeight, innerHeight / 2) : button.offsetHeight) - 16;
    const position = Math.max(minTop, Math.min(top, maxTop));
    window.scrollBy({top:target.getBoundingClientRect().top - position, behavior:'instant'});
    if (opening && event.detail === 0) {
      const first = list.querySelector('a') || list;
      if (first === list) list.tabIndex = -1;
      first.focus({preventScroll:true});
    }
  });

}

// Examples only. Only the MAX link and the QR code lead out of the page.
function mountPatientChat(section,journey){
  const box=section.querySelector('.conversation');
  const sent=box.querySelector('.sent'),received=box.querySelector('.received');
  const buttons=[...section.querySelectorAll('[data-choice]')];
  const easing=pageMotion.ease;
  function show(key,animate){
    const human=key==='staff';
    for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.choice===key));
    box.classList.toggle('human',human);
    const fragments=section.querySelector('template[data-chat="'+key+'"]').content.cloneNode(true);
    sent.replaceChildren(...fragments.firstElementChild.childNodes);
    received.replaceChildren(...fragments.lastElementChild.childNodes);
    for(const el of [sent,received])el.getAnimations?.().forEach(a=>a.cancel());
    if(!animate||showMotion.matches||!sent.animate)return;
    const enter=(el,transform,delay,duration)=>el.animate([{opacity:0,transform},{}],
      {duration,delay,easing,fill:'backwards'});
    enter(sent,'translate(9px,9px) scale(.97)',0,220);
    enter(received,'translate(-6px,12px) scale(.97)',150,280);
    if(!human)enter(received.querySelector('.motif-icon'),'translateY(6px) scale(.92)',220,250);
  }
  show('visit',false);
  connectChatOrb(journey,section);
  for(const button of buttons)button.addEventListener('click',event=>show(button.dataset.choice,event.detail>0));
}

// The film and the avatar use the same 264-unit artwork. Measure the live slot, not
// a screen breakpoint: the end point follows both the type and the current reply.
function connectChatOrb(figure,section){
  const avatar=section.querySelector('.chat-avatar');
  const orb=avatar.querySelector('.chat-orb');
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  const trail=document.createElement('canvas');
  trail.className='orb-path';
  avatar.prepend(trail);
  // A small rolling strip behind the orb. Draw only the visible 240px; don't
  // re-rasterize a gradient on a page-sized SVG on every scroll event.
  const pen=trail.getContext('2d',{willReadFrequently:true});
  const reply=section.querySelector('.received');
  const actions=section.querySelector('.chat-actions');
  const pending=section.querySelector('.chat-pending');
  const human=avatar.querySelector('.motif-icon');
  const stacked=matchMedia('(max-width:940px)');
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=(x,a,b)=>{
    const t=clamp((x-a)/(b-a));
    return t*t*(3-2*t);
  };
  let rings=[],frame=0,video,track,progress,at=0,dock=Infinity;
  // The path lives in the same local coordinates as the reply, with the
  // centre of its avatar at (0,0). Rebuild only when the layout changes.
  function curve(x,y,w,above){
    if(track&&track.x===x&&track.y===y&&track.w===w&&track.stacked===stacked.matches)return;
    const arc=Math.min(w*.14,above*.42);
    const bend=Math.min(-y*.5,above);
    const d=stacked.matches?
      `M${x},${y} C${x},${y+bend*.54} 0,${y+bend*.38} 0,${y+bend} L0,0`:
      `M${x},${y} C${x},${y+above*.26} ${arc},${y+above*.24} ${arc},${y+above*.5}
       C${arc},${y+above*.76} 0,${y+above*.74} 0,${y+above} L0,0`;
    path.setAttribute('d',d);
    const dpr=Math.min(devicePixelRatio,2);
    const left=Math.floor(Math.min(0,x))-4;
    const span=Math.ceil(Math.max(arc,x)-left)+4;
    const length=path.getTotalLength();
    trail.width=Math.ceil(span*dpr);
    trail.height=Math.ceil(240*dpr);
    trail.style.width=span+'px';
    trail.style.height='240px';
    pen.scale(dpr,dpr);
    track={x,y,w,stacked:stacked.matches,length,ink:new Path2D(d),left,span};
  }
  function drawTrail(y,distance,alpha){
    trail.style.opacity=alpha;
    if(!alpha)return;
    const top=y-240;
    trail.style.transform='translate3d('+track.left+'px,'+top+'px,0)';
    pen.clearRect(0,0,track.span,240);
    pen.save();
    pen.translate(-track.left,-top);
    const fade=pen.createLinearGradient(0,top,0,y);
    fade.addColorStop(0,'#59a6fe00');
    fade.addColorStop(.68,'#50c5fc8c');
    fade.addColorStop(1,'#15d9fa');
    pen.strokeStyle=fade;
    pen.lineWidth=2.5;
    pen.lineCap='round';
    pen.setLineDash([distance,track.length]);
    pen.stroke(track.ink);
    pen.restore();
  }
  function spin(visible,p){
    if(!visible){
      rings.forEach(a=>a.cancel());
      rings=[];
      return;
    }
    if(!rings.length){
      rings=[...orb.children].map((el,i)=>el.animate(
        [{transform:'rotate(0turn)'},{transform:'rotate('+(i?-4:3)+'turn)'}],
        {duration:25000,iterations:Infinity}));
      for(const ring of rings)ring.currentTime=video.currentTime*1000;
      return;
    }
    // Match the exact phase of both satellites at take-off. After the film pauses
    // the avatar keeps turning. Approach the returning frame by the shortest arc.
    const previous=Math.min(progress??p,.6);
    const lock=p<=.14?1:previous>p?(previous-p)/(previous-.14):0;
    if(lock)rings.forEach((a,i)=>{
      const cycle=25000/(i?4:3);
      const delta=video.currentTime*1000-a.currentTime;
      const aligned=a.currentTime+(delta-Math.round(delta/cycle)*cycle)*lock;
      a.currentTime=aligned<0?aligned+cycle:aligned;
    });
  }

  function paint(now){
    frame=0;
    const film=figure.querySelector('video');
    if(!film)return;
    const available=!showMotion.matches&&orb.animate&&film.poster.endsWith('-start.webp');
    const source=figure.getBoundingClientRect();
    const slot=avatar.getBoundingClientRect();
    const top=section.getBoundingClientRect().top;
    const mobile=figure.dataset.shot==='journey-mobile';
    const sx=source.left+source.width/2, sy=source.top+source.height*(mobile?233/480:234/560);
    const tx=slot.left+slot.width/2, ty=slot.top+slot.height/2;
    const size=264*source.width*(mobile ? .347*.9/360 : .74/1200);
    // Let the reader finish watching while the complete diagram is still on screen.
    const start=sy-Math.min(innerHeight*.38,sy-source.top+52);
    const finish=Math.max(start+320,ty-innerHeight*.56);
    const anchor=innerHeight>=480||location.hash==='#try'?top-98:Infinity;
    const until=Math.min(finish,dock-scrollY,anchor);
    const from=Math.min(start,until-200);
    const goal=available?clamp(-from/(until-from)):1;
    if(goal===0)dock=Infinity;

    // Filter wheel notches, without changing the scroll position or delaying
    // anchors, tab navigation, reduced motion or jumps past the whole scene.
    const delta=now-at;
    const smooth=available&&progress!=null&&film===video&&from<90&&until>-120
      &&!document.hidden&&!document.documentElement.hasAttribute('data-keyboard');
    let p=goal;
    if(smooth&&progress!==goal){
      p=goal+(progress-goal)*Math.exp(-Math.min(delta,24)/46);
      if(Math.abs(p-goal)<.001)p=goal;
      else schedule();
    }
    at=now;
    const playing=available&&ty>-slot.width&&p>0&&!document.hidden&&!document.querySelector('dialog[open]');
    if(progress===p&&(p===0||p===1)&&film===video&&!!playing===!!rings.length)return;
    video=film;
    spin(playing,p);
    progress=p;
    const flying=p>0&&p<1;
    section.classList.toggle('flying',flying);
    section.classList.toggle('docked',p===1);
    video.style.opacity=available?1-ease(p,0,.18):'';
    figure.toggleAttribute('data-in-chat',available&&p>=.18);
    if(!flying){
      orb.style.transform=human.style.opacity='';
      trail.style.opacity=pending.style.opacity=0;
      orb.style.opacity=reply.style.opacity=p?'':'0';
      if(!p)human.style.opacity=0;
      return;
    }

    const slide=ease(p,.12,.92);
    const width=size+(slot.width-size)*ease(p,.1,stacked.matches ? .63 : .85);
    curve(sx-tx,sy-ty,source.width,top-sy);
    const distance=track.length*slide;
    const {x,y}=path.getPointAtLength(distance);
    drawTrail(y,distance,ease(p,.15,.34)*(1-ease(p,.74,.94)));
    orb.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+width/slot.width+')';
    const staff=reply.closest('.human')?ease(p,.8,.93):0;
    orb.style.opacity=ease(p,0,.09)*(1-staff);
    human.style.opacity=staff;
    pending.style.opacity=ease(p,.15,.35)*(1-ease(p,.62,.75));
    reply.style.opacity=ease(p,.71,.9);
  }
  function schedule(){
    if(!frame)frame=requestAnimationFrame(paint);
  }
  function reset(){
    progress=null;
    schedule();
  }
  // Focus can reach an action before the user has scrolled the full distance.
  actions.addEventListener('focusin',()=>{dock=scrollY;reset()});
  actions.addEventListener('click',()=>{dock=scrollY;reset()});
  const resize=new ResizeObserver(reset);
  for(const node of [document.body,figure,section,avatar])resize.observe(node);
  const films=new MutationObserver(reset);
  films.observe(figure,{subtree:true,childList:true,attributes:true,attributeFilter:['poster']});
  films.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',()=>{dock=Infinity;reset()});
  addEventListener('pageshow',reset);
  addEventListener('hashchange',reset);
  document.addEventListener('visibilitychange',reset);
  showMotion.addEventListener('change',reset);
  schedule();
}

function mountBlog(posts){
  const filters=posts.closest('.digest').querySelectorAll('[data-filter]');
  const cards=posts.querySelectorAll('[data-post][data-topic]');
  const status=document.getElementById('post-count');
  for(const button of filters)button.addEventListener('click',()=>{
    for(const filter of filters)filter.setAttribute('aria-pressed',String(filter===button));
    const topic=button.dataset.filter;
    let count=0;
    for(const card of cards){
      card.hidden=topic!=='all'&&card.dataset.topic!==topic;
      if(!card.hidden)count++;
    }
    status.textContent=button.textContent+'. Статей в подборке — '+count+'.';
  });
}

const params=new URLSearchParams(location.search);
if(pageId==='home'){
  mountFilm(select('#showcase'));
  mountFeatures();
  mountClientDirectory(select('#clients .wrap'),params.get('clients'));
  mountJourney(select('#journey'));
  mountPatientChat(select('#try'),select('#journey'));
  mountReviews();
} else if(pageId==='reminders'){
  const scene=select('#scene');
  animateVisit(scene,connectCards(scene));
} else if(select('[data-muse]')){
  mountFilm(select('[data-muse]'));
}
if(pageId==='blog')mountBlog(select('#posts'));
if(pageId!=='contacts'&&select('#demo .wrap')){
  mountDemoGuide(select('#demo .wrap'),pageId==='home'
    ? '<span class="guide-orb"></span>'
    : '<img src="'+assetRoot+'art/mark.svg" width="108" height="108" alt="">');
}
pageMotion.observe();

})();
