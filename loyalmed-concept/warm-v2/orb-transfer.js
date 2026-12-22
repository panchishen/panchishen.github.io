'use strict';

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
