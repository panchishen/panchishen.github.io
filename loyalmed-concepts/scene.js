'use strict';

// Paths converge at the mark. The pulse follows a separate unbroken path.
function lightField() {
  let seed = 164;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const traces = Array.from({length: 88}, (_, i) => {
    const t = (i - 44) / 44;
    const d = 'M-20 ' + (235 + t*260) + ' C300 ' + (500 - 80*t) +
      ' 466 ' + (-50 - t*100) + ' 800 240 S1290 ' + (452 + t*116) + ' 1620 ' + (118 + t*320);
    return '<path d="' + d + '" opacity="' + (.12 + random()*.42) +
      '" stroke="' + (i % 9 === 0 ? '#6fe9ff' : 'url(#rays)') + '" stroke-width="' + (.4+random()) + '"/>';
  });
  const dust = Array.from({length:320}, () => '<circle cx="' + random()*1600 + '" cy="' +
    random()*480 + '" r="' + (.2+random()*1.7) + '" opacity="' + random()*.83 + '"/>');
  // A sparse second layer lights up only while a response is in transit.
  const highlights = traces.filter((_,i)=>i%8===4).join('');
  return `<svg aria-hidden="true" class="field" viewBox="0 0 1600 480" preserveAspectRatio="none">
    <defs><linearGradient id="rays"><stop stop-color="#245aff"/><stop offset=".35" stop-color="#006bff"/><stop offset=".51" stop-color="#7ffbff"/><stop offset=".62" stop-color="#247bff"/><stop offset="1" stop-color="#4f53ff"/></linearGradient></defs>
    <g fill="#86cdff">${dust.join('')}</g><g fill="none">${traces.join('')}</g>
    <g class="ribbon" fill="none" opacity="0">${highlights}</g></svg>`;
}

function artwork() {
  if (theme === 'blue') return `<div class="blueprint" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    ${sceneVectors.calendar}<i class="marble" aria-hidden="true"></i>`;
  if (theme === 'warm') return sceneVectors.patient;
  return lightField() + '<div class="core"><img src="art/symbol.svg" alt=""></div>';
}

function animateVisit(scene,wire) {
  const icons = {waiting:'clock-3', pending:'ellipsis', result:'circle-check'};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const replay = scene.querySelector('#replay');
  const label = scene.querySelector('#result');
  const press = scene.querySelector('.answer');
  label.dataset.longest=type(visit.result);
  let observer, pending, finish;
  function show(step) {
    scene.dataset.step = step;
    label.innerHTML = icon(icons[step]) + '<span>' + type(visit[step]) + '</span>';
  }
  function stop() {
    observer?.disconnect();
    clearTimeout(pending);
    clearTimeout(finish);
    wire?.stop();
    scene.classList.remove('play','confirmed','auto-press');
  }
  function complete(animate=false) {
    stop();
    if(animate && !reduced.matches) scene.classList.add('confirmed');
    show('result');
  }
  function answer(auto=false) {
    // Repeated clicks while the reply is travelling must not postpone the update.
    if(scene.dataset.step==='pending') return;
    stop();
    if(auto) scene.classList.add('auto-press');
    show('pending');
    if(!reduced.matches) wire?.send();
    finish = setTimeout(()=>complete(true),reduced.matches ? 600 : 980);
  }
  function start(lead=0) {
    stop();
    show('waiting');
    // Restart a manual replay even if it is pressed twice in the waiting state.
    scene.getAnimations?.({subtree:true}).forEach(a=>{if(a instanceof CSSAnimation)a.cancel()});
    scene.classList.toggle('intro-scene',lead>0);
    scene.style.setProperty('--lead-in',lead+'ms');
    scene.classList.add('play');
    pending = setTimeout(()=>answer(true),1450+lead);
  }
  press.onclick = ()=>answer();
  replay.onclick = ()=>start();
  if (reduced.matches || !window.IntersectionObserver) complete();
  else {
    show('waiting');
    observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && entry.intersectionRect.height >= Math.min(innerHeight * .42, entry.boundingClientRect.height*.65)) start(pageMotion.demoDelay());
    }, {threshold:Array.from({length:21},(_,i) => i/20)});
    observer.observe(scene.querySelector('.stage'));
  }
  reduced.addEventListener('change',()=>complete());
  document.querySelector('header .primary').addEventListener('click',()=>complete());
  document.addEventListener('visibilitychange', () => { if (document.hidden) complete(); });
}

// Anchor both ends to the actual cards, including after a font or width change.
function connectCards(scene) {
  const stage = scene.querySelector('.stage');
  const chat = scene.querySelector('.chat');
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
    const start = chat.offsetTop + chat.offsetHeight - 4;
    const end = record.offsetTop + record.offsetHeight * .4;
    const right = chat.offsetLeft > record.offsetLeft || (theme === 'warm' && innerWidth > 940);
    const x = chat.offsetLeft + chat.offsetWidth * (right ? .78 : .12);
    const y = record.offsetTop + 4;
    const t = record.offsetLeft + (theme==='blue' ? 4 : record.offsetWidth * (right ? .82 : .18));
    const r = Math.max(0,Math.min(20, (end-start)/2, t-x));
    const d = theme === 'warm'
      ? `M${x} ${start} C${x+(right?25:-20)} ${start+38} ${t+(right?8:-36)} ${y-32} ${t} ${y}`
      : `M${x} ${start} V${end-r} Q${x} ${end} ${x+r} ${end} H${t}`;
    if(path.getAttribute('d')===d) return;
    path.setAttribute('d',d);
    if(delivery) delivery.effect.setKeyframes(keyframes());
  };
  if (window.ResizeObserver) {
    const watch = new ResizeObserver(draw);
    for (const el of [stage,chat,record]) watch.observe(el);
  }
  window.addEventListener('resize',draw);
  draw();
  return {
    send(){delivery=bead.animate?.(keyframes(),{id:'deliver',duration:940,easing:'linear'})},
    stop(){delivery?.cancel();delivery=null}
  };
}

function example(scene) {
  scene.innerHTML = `<div class="stage">
    ${artwork()}
    ${theme === 'neon' ? '<div class="trace" aria-hidden="true"><i></i></div>' :
      '<svg class="thread" aria-hidden="true"><path/><circle r="5.5"/></svg>'}
    <div class="chat">
      <div class="caption"><i>${illustrate('bot')}</i>${type(visit.bot)}</div>
      <p>${type(visit.message).replace(visit.time,'<strong>'+visit.time+'</strong>')}</p>
      <button type="button" class="answer" aria-label="Пациент нажимает «Подтвердить». Показать ответ">
        ${icon('check')}${visit.action}<i class="tap" aria-hidden="true"></i>
      </button>
    </div>
    <div class="record">
      <div class="caption">${theme === 'neon' ? illustrate('hourglass') : ''}${illustrate('calendar-check')}${visit.schedule}</div>
      <div class="slot"><div class="time">Завтра<span>${visit.time}</span></div>
      <strong id="result" role="status" aria-atomic="true"></strong></div>
    </div>
    </div>
    <figcaption><span>${type(visit.caption)}</span><button type="button" id="replay" aria-label="Повторить пример">${icon('rotate-ccw')}${visit.replay}</button></figcaption>`;
  animateVisit(scene,theme==='neon' ? null : connectCards(scene));
}
