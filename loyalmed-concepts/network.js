'use strict';

// Each row pairs an event in the clinic with a patient-facing outcome.
function renderNetwork() {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const figure = select('#network');
  const badge = ([file, label]) => `<span class="orbit-slot">
    <span class="mark"><img width="32" height="32" src="structure/media/${file}" alt="${label}"></span>
  </span>`;
  const flow = ([event, outcome, from, to]) => `
    <div class="flow">
      <div class="event"><i class="cue" aria-hidden="true"></i>${illustrate(from)}<span>${type(event)}</span></div>
      <div class="track" aria-hidden="true"><span class="signal"></span>${icon('arrow-right')}</div>
      <div class="outcome"><i class="cue" aria-hidden="true"></i>${illustrate(to)}<span>${type(outcome)}</span></div>
    </div>`;
  figure.setAttribute('aria-label', type(network.title));
  figure.innerHTML = `
    ${theme==='neon' ? lightField() : `<div class="vignette" aria-hidden="true">
      ${theme==='blue' ? sceneVectors.rating + sceneVectors.points : sceneVectors.clinic + sceneVectors.patient}
    </div>`}
    <div class="connections">
      <div class="hub">
        <div class="orbit">${network.marks.map(badge).join('')}</div>
        <div class="hub-center"><i class="ping" aria-hidden="true"></i><img src="${mark}" width="88" height="88" alt="LoyalMed"></div>
      </div>
      <div class="flow-head">
        <span>${type(network.clinic)}</span>
        <span>${type(network.patient)}</span>
      </div>
      ${network.flows.map(flow).join('')}
    </div>
    <figcaption>
      <button id="replay" type="button" aria-label="Повторить анимацию">
        ${icon('rotate-ccw')}${type(network.replay)}
      </button>
    </figcaption>`;

  const replay = figure.querySelector('#replay');
  if (!figure.animate) {
    replay.hidden = true;
    return;
  }
  const compact = matchMedia('(max-width: 820px)');
  const rows = figure.querySelectorAll('.flow');
  const center = figure.querySelector('.hub-center');
  const enter = pageMotion.ease;
  let watcher;
  let animations = [];
  function stop() {
    watcher?.disconnect();
    delete figure.dataset.pending;
    animations.forEach(animation => animation.cancel());
    animations = [];
  }
  function show(lead=0) {
    stop();
    // The underlying HTML is the complete, static diagram. Finishing or
    // cancelling an animation always returns to it, without a layout shift.
    const animate = (target, frames, delay, duration, easing = enter, hold = false) => {
      animations.push(target.animate(frames, { id:'network-'+theme, delay:delay+lead, duration, easing, fill: hold ? 'backwards' : 'none' }));
    };
    if (motion.matches) {
      rows.forEach((row,i)=>animate(row,[{opacity:.64},{opacity:1}],i*240,200));
      return;
    }
    const find = selector => figure.querySelector(selector);
    const pulse = (node,delay,size=1.09) => animate(node,[
      {transform:'scale(1)'},{transform:'scale('+size+')',offset:.38},{transform:'scale(1)'}
    ], delay, 420, 'ease-out');

    // Keep service marks upright. Only the warm illustration rocks as a unit.
    if (theme==='warm') {
      const turn = angle => [{transform:'rotate('+angle+'deg)'},{transform:'rotate(0)'}];
      animate(find('.orbit'),turn(-13),0,1450,enter);
      figure.querySelectorAll('.mark').forEach(mark=>animate(mark,turn(13),0,1450,enter));
      animate(find('.clouds'),[{transform:'translateX(-22px)'},{transform:'translateX(0)'}],0,2250);
    }
    const transmit = (start, transit) => {
      const middle = start + transit/2;
      pulse(center,middle-140,theme==='blue'?1.055:1.12);
      animate(find('.ping'),[
        {opacity:0,transform:'scale(.96)'},{opacity:.95,offset:.21},
        {opacity:0,transform:'scale(1.65)'}
      ],middle-85,560,'ease-out');
      if (theme==='neon') {
        animate(find('.ribbon'),[
          {opacity:0,transform:'translateY(7px)'},
          {opacity:.85,transform:'translateY(0)',offset:.45},
          {opacity:0,transform:'translateY(-8px)'}
        ],start-120,transit+460,'ease-out');
      }
    };
    rows.forEach((row,i)=>{
      const start = 140 + i * 1470;
      const depart = start + 210;
      const transit = compact.matches ? 520 : 880;
      const arrive = depart + transit - 55;
      const from = row.querySelector('.event');
      const to = row.querySelector('.outcome');
      const glyph = to.querySelector('svg');
      // Highlight one pair at a time. The text remains legible throughout.
      animate(from.querySelector('.cue'),[
        {opacity:0,transform:'translateX(-55%)'},{opacity:1,offset:.38},
        {opacity:0,transform:'translateX(55%)'}
      ],start,550,'linear');
      pulse(from.querySelector('svg'),start,1.15);
      animate(row.querySelector('.signal'),[
        {transform:'translateX(-100%)',opacity:0},
        {offset:.08,opacity:1},{offset:.9,opacity:1},
        {transform:'translateX(0)',opacity:0}
      ],depart,transit,'linear');
      transmit(depart,transit);
      animate(to.querySelector('.cue'),[
        {opacity:0,transform:'translateX(-55%)'},{opacity:1,offset:.46},
        {opacity:0,transform:'translateX(55%)'}
      ],arrive,550,'linear');

      if(theme==='blue'){
        animate(to,[{opacity:.84,transform:'translateX(-7px)'},{opacity:1,transform:'none'}],arrive,320,enter,true);
        animate(glyph,[
          {opacity:.22,transform:'translateY(5px) scale(.93)'},
          {opacity:1,transform:'translateY(-1px) scale(1.12)',offset:.5},
          {opacity:1,transform:'none'}
        ],arrive,350,'ease-out',true);
        const parts=figure.querySelectorAll(i?'.coin':'.rating-star');
        parts.forEach((part,j)=>animate(part,[
          {opacity:i ? .4 : .18,transform:i?'translateY(-34px) rotate(9deg)':'translateY(10px) scale(.92)'},
          {opacity:1,transform:i?'translateY(2px)':'translateY(-2px) scale(1.16)',offset:.65},
          {opacity:1,transform:'none'}
        ],arrive+j*75,400,'ease-out',true));
        pulse(find(i?'.points .glints':'.rating .glints'),arrive+130,1.35);
      }else if(theme==='warm'){
        pulse(find('.clinic-sign'),start,1.13);
        animate(to,[
          {opacity:.8,transform:'translateY(9px) scale(.945)'},
          {opacity:1,transform:'translateY(-2px) scale(1.015)',offset:.7},
          {opacity:1,transform:'none'}
        ],arrive,445,'ease-out',true);
        animate(glyph,[
          {opacity:.2,transform:'rotate(-19deg) scale(.94)'},
          {opacity:1,transform:'rotate(8deg) scale(1.13)',offset:.55},
          {opacity:1,transform:'none'}
        ],arrive+60,430,'ease-out',true);
        animate(find('.handset'),[
          {transform:'rotate(0)'},{transform:'rotate(-3deg)'},
          {transform:'rotate(1deg)'},{transform:'rotate(0)'}
        ],arrive,390,'ease-out');
        pulse(find('.sound'),arrive-50,1.35);
      }else{
        animate(to,[{opacity:.82},{opacity:1}],arrive,370,enter,true);
        animate(glyph,[
          {opacity:.3,transform:'perspective(300px) rotateY(-34deg) scale(.93)'},
          {opacity:1,transform:'perspective(300px) rotateY(5deg) scale(1.13)',offset:.56},
          {opacity:1,transform:'none'}
        ],arrive,520,'ease-out',true);
      }
    });
  }
  replay.onclick = ()=>show();
  // Leave the completed diagram still behind the demo dialog.
  select('header .primary').addEventListener('click', stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  motion.addEventListener('change', stop);
  compact.addEventListener('change', stop);
  if (!motion.matches && 'IntersectionObserver' in window) {
    figure.dataset.pending = '';
    watcher = new IntersectionObserver(([entry]) => {
      if (figure.hasAttribute('data-pending') && entry.intersectionRatio >= .55) show(pageMotion.demoDelay());
    }, { threshold: .55 });
    watcher.observe(rows[0]);
  }
}
