'use strict';

function animateVisit(scene,wire) {
  const icons={waiting:'clock-3',pending:'ellipsis',result:'circle-check'};
  const label=scene.querySelector('#result');
  const press=scene.querySelector('.answer');
  const guide=scene.querySelector('.guide');
  label.dataset.longest=type(visit.result);
  let previous=-1,manual=false,finish;
  function show(step){
    if(scene.dataset.step===step)return;
    scene.dataset.step=step;
    label.innerHTML=icon(icons[step])+'<span>'+type(visit[step])+'</span>';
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
  if (window.ResizeObserver) {
    const watch = new ResizeObserver(draw);
    for (const el of [stage,chat,record,portrait]) watch.observe(el);
  }
  window.addEventListener('resize',draw);
  draw();
  return {
    send(){delivery=bead.animate?.(keyframes(),{id:'deliver',duration:940,easing:'linear'})},
    pause(){delivery?.pause()},
    resume(){if(delivery?.playState==='paused')delivery.play()},
    stop(){delivery?.cancel();delivery=null}
  };
}

function example(scene) {
  scene.innerHTML = `<div class="stage">
    <video class="guide" poster="film/presenter.webp" width="720" height="720" muted playsinline preload="none" aria-hidden="true"></video>
    <svg class="thread" aria-hidden="true"><path/><circle r="5.5"/></svg>
    <div class="chat">
      <div class="caption"><i>${illustrate('bot')}</i>${type(visit.bot)}</div>
      <p>${type(visit.message).replace(visit.time,'<strong>'+visit.time+'</strong>')}</p>
      <button type="button" class="answer" aria-label="Пациент нажимает «Подтвердить». Показать ответ">
        ${visit.action}<i class="tap" aria-hidden="true"></i>
      </button>
    </div>
    <div class="record">
      <div class="caption">${illustrate('calendar-check')}${visit.schedule}</div>
      <div class="slot"><div class="time">Завтра<span>${visit.time}</span></div>
      <strong id="result" role="status" aria-atomic="true"></strong></div>
    </div>
    </div>
    <figcaption>${type(visit.caption)}</figcaption>`;
  animateVisit(scene,connectCards(scene));
}
