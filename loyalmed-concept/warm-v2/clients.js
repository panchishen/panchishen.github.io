'use strict';

// The homepage and the working sketch share the same two views.
function mountClientDirectory(host, {base='', reviews='#voices', initial='list'}={}) {
  // Projected on the same 1200 × 653 canvas as the address marks in art/geography.svg.
  const cities=[
    ['petersburg','Санкт-Петербург',199.1,184.8],
    ['moscow','Москва',178.3,273.7],
    ['ekaterinburg','Екатеринбург',337,400.3],
    ['krasnoyarsk','Красноярск',598.8,506.3],
    ['vladivostok','Владивосток',1029.2,627.4]
  ];
  const logo=([file,name,width,strength,x=0,y=0])=>{
    const item=document.createElement('li');
    const mark=document.createElement('span');
    const image=new Image();
    image.alt=type(name);
    image.src=base+'../structure/media/clients/client-'+file;
    mark.style.width=width+'%';
    if(x||y)mark.style.translate=x+'% '+y+'%';
    // Fade the monochrome layer to reveal the colour original.
    mark.style.backgroundImage='url("'+image.src+'")';
    image.style.setProperty('--ink-strength',strength);
    mark.append(image);
    item.append(mark);
    return item;
  };

  host.innerHTML=`
    <div class="client-heading">
      <h2 id="client-title">${type(homepage.clients)}</h2>
      <div class="client-switch" role="group" aria-label="Как показать клиентов">
        <button type="button" data-view="list" aria-controls="client-list" aria-pressed="true">Логотипы</button>
        <button type="button" data-view="map" aria-controls="client-map" aria-pressed="false">На карте</button>
      </div>
    </div>
    <div class="client-stage">
      <div id="client-list">
        <ul class="brands"></ul>
        <div class="client-actions"></div>
      </div>
      <div class="geography" id="client-map" hidden>
        <div class="geo-copy"><h3>От Санкт-Петербурга до Владивостока</h3></div>
        <a class="map" href="${links.map}" target="_blank" rel="noopener noreferrer">
          <span class="client-atlas">
            <img src="${base}art/geography.svg" width="1200" height="653" alt="Клиники в Санкт-Петербурге, Москве, Екатеринбурге, Красноярске и Владивостоке. Открыть все адреса в Яндекс Картах">
            <span class="pin-layer" aria-hidden="true">
              ${cities.map(([id,name])=>`<span class="city-pin pin-${id}"><i></i><b></b><span>${name}</span></span>`).join('')}
            </span>
          </span>
        </a>
      </div>
    </div>`;

  const find=s=>host.querySelector(s);
  const logos=find('.brands');
  logos.append(...clients.map(logo));
  for(const [id,,x,y] of cities){
    const pin=find('.pin-'+id);
    pin.style.setProperty('--left',100*x/1200+'%');
    pin.style.setProperty('--top',100*y/653+'%');
  }

  const buttons=[...host.querySelectorAll('.client-switch button')];
  const list=find('#client-list'), map=find('#client-map'), caption=find('.geo-copy');
  const linksRow=find('.client-actions'), toggle=find('.client-switch'), stage=find('.client-stage');
  const motion=matchMedia('(prefers-reduced-motion: no-preference)');
  let current, resize;
  motion.addEventListener('change',()=>resize?.cancel());
  function show(view,fromPointer=false){
    const onMap=view==='map';
    if(current===onMap)return;
    const change=fromPointer&&motion.matches&&typeof stage.animate==='function';
    const from=change?stage.getBoundingClientRect().height:0;
    resize?.cancel();
    for(const button of buttons)button.setAttribute('aria-pressed',String((button.dataset.view==='map')===onMap));
    toggle.classList.toggle('is-map',onMap);
    // Do not restart the one-time colour wave when the list is restored.
    if(current!==undefined&&onMap)logos.classList.remove('color-wave','can-hover');
    stage.classList.toggle('view-motion',change||(current===undefined&&onMap));
    current=onMap;
    list.hidden=onMap;
    map.hidden=!onMap;
    linksRow.innerHTML=`
      <div class="map-link">${external('map',onMap?'Адреса в Яндекс Картах':'Адреса на карте')}</div>
      <a class="voices-link" href="${reviews}">${onMap?'Посмотреть видеоотзывы':'Видеоотзывы клиник'}</a>`;
    (onMap?caption:list).append(linksRow);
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
