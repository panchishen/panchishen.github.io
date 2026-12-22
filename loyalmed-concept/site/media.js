'use strict';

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
      <video poster="film/${file}.webp" width="${side}" height="${side}" muted playsinline preload="none"></video>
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
      film.src='film/'+id+'.mp4';
      if(delay>0)film.currentTime=.001;
    }
    if(delay>0){
      lead=setTimeout(sync,delay+1);
      return;
    }
    film.autoplay=true;
    film.play().catch(err=>{if(err.name!=='AbortError')fallback()});
  }
  film.onerror=fallback;
  const observer='IntersectionObserver' in window?new IntersectionObserver(([entry])=>{
    // Let visitors see the first caption before the 25-second diagram starts.
    // On short landscape screens the whole composition may never fit.
    const whole=entry.boundingClientRect.height<=(entry.rootBounds?.height??innerHeight)*.8;
    const threshold=diagram&&whole&&!film.hasAttribute('src') ? .85 : .38;
    inView=entry.isIntersecting&&entry.intersectionRatio>=threshold;
    sync();
  },{threshold:[0,.38,.85]}):null;
  if(observer)observer.observe(figure);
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
    film.onerror=null;
    stop(true);
  };
}
