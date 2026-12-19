'use strict';

// Original two-layer SVGs. A clipped, blurred copy of the back piece shows through the frosted face.
const glassIcon=(()=>{
  let count=0;
  const hues={
    blue:['#63a8f9','#2b72e1','#164cbb','#c1dcfd','#68a7f5'],
    aqua:['#4dc5d4','#0797b2','#006792','#b5edf0','#5fc7d6'],
    violet:['#999bff','#6366cf','#363694','#d2d3ff','#989af3'],
    coral:['#ffa58a','#ee725d','#c4483a','#ffe0d3','#ff9b83']
  };
  const rect=(x,y,w,h,r,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
  const dot=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const shape=(d,fill)=>`<path d="${d}" fill="${fill}"/>`;
  const stroke=(d,width,colour)=>`<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const solid=(d,width,colour)=>`<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="butt" stroke-linejoin="miter"/>`;
  const star='M48 9 59 34 86 37 66 56 71 83 48 70 24 83 29 56 9 37 37 34Z';
  const map={
    'calendar-check': 'reminders',star:'reviews',gift:'bonuses','users-round':'referrals',
    'circle-user-round':'account','user-round-check':'staff',megaphone:'campaigns',
    'file-check-2':'documents',hospital:'clinic',bot:'chat','message-square-text':'reply','clock-3':'clock'
  };
  const palette={reminders:'blue',reviews:'aqua',bonuses:'coral',referrals:'violet',
    account:'blue',staff:'aqua',campaigns:'violet',clinic:'blue',chat:'aqua',
    documents:'blue',reply:'aqua',clock:'violet'};
  function draw(key){
    const name=map[key]||key;
    if(!palette[name])return icon(key);
    const id='ice'+(++count)+'-';
    const [light,main,deep,pale,tint]=hues[palette[name]];
    const paint=s=>'url(#'+id+s+')';
    const back=paint('body'),front=paint('ice'),snow=paint('pearl');
    const frost=(path,under,fill=front)=>`
      <clipPath id="${id}mask"><path d="${path}"/></clipPath>
      <g clip-path="url(#${id}mask)">
        ${shape(path,pale)}
        <g filter="${paint('blur')}">${under}</g>
        ${shape(path,fill)}${shape(path,paint('reflex'))}
      </g>${stroke(path,1.12,paint('edge'))}`;
    const mini=(x,y,s,content)=>`<g transform="translate(${x} ${y}) scale(${s}) translate(-48 -48)">${content}</g>`;
    let rear,art;
    switch(name){
    case 'reminders':
      rear=rect(10,18,76,58,7,back);
      art=rear+frost('M10 38 Q10 32 16 32 H80 Q86 32 86 38 V77 Q86 83 80 83 H16 Q10 83 10 77Z',rear)+
        rect(24,8,8,21,2.4,snow)+rect(64,8,8,21,2.4,snow)+solid('M30 58 42 70 67 45',6.3,'#fff');
      break;
    case 'reviews':
      rear=shape('M26 18 Q26 11 33 11 H82 Q89 11 89 18 V53 Q89 60 82 60 H80 V71 L66 60 H26Z',back);
      art=rear+frost('M7 35 Q7 28 14 28 H63 Q70 28 70 35 V68 Q70 75 63 75 H35 L17 87 V75 H14 Q7 75 7 68Z',rear)+mini(39,51,.446,shape(star,'#fff'));
      break;
    case 'bonuses':
      rear=rect(18,16,71,48,6,back)+rect(19,24,69,7,1,deep);
      art=rear+frost('M7 39 Q7 33 13 33 H71 Q77 33 77 39 V75 Q77 81 71 81 H13 Q7 81 7 75Z',rear)+
        rect(16,65,21,4,1,'#fff')+rect(41,65,8,4,1,'#ffffffcd')+shape('M59 40 62 48 70 51 62 54 59 62 56 54 48 51 56 48Z','#fff');
      break;
    case 'referrals':
      rear=solid('M70 20 21 48 70 76',8,back);
      art=rear+frost('M55 20 A15 15 0 1 1 85 20 A15 15 0 1 1 55 20ZM55 76 A15 15 0 1 1 85 76 A15 15 0 1 1 55 76ZM6 48 A15 15 0 1 1 36 48 A15 15 0 1 1 6 48Z',rear);
      break;
    case 'account':
      rear=rect(8,15,80,57,7,back)+rect(17,21,22,3.8,1,'#ffffffdc');
      art=rear+frost('M8 37 Q8 30 15 30 H81 Q88 30 88 37 V75 Q88 82 81 82 H15 Q8 82 8 75Z',rear)+
        dot(32,48,8.5,'#fff')+shape('M18 72 V67 Q18 57 32 57 Q46 57 46 67 V72Z','#fffffff0')+rect(54,47,24,4.6,1,'#fff')+rect(54,59,18,4.6,1,'#ffffffdc');
      break;
    case 'staff':
      rear=rect(15,18,66,54,6,back)+rect(34,7,28,21,4,deep)+rect(40,13,16,5,1.5,'#ffffffde');
      art=rear+frost('M15 38 Q15 32 21 32 H75 Q81 32 81 38 V80 Q81 86 75 86 H21 Q15 86 15 80Z',rear)+
        solid('M32 58 44 69 65 47',6.2,'#fff');
      break;
    case 'campaigns':
      rear=rect(8,32,55,31,5,back)+shape('M19 54 H32 L40 85 H27Z',back)+rect(70,34,18,27,5,back);
      art=rear+frost('M31 34 Q31 31 34 30 L72 12 Q76 10 76 15 V80 Q76 84 72 82 L34 65 Q31 64 31 61Z',rear)+rect(63,28,4,39,1,'#ffffffbc');
      break;
    case 'clinic':
      rear=rect(5,34,86,49,6,back)+rect(29,9,38,53,6,back);
      art=rear+frost('M21 15 Q21 9 27 9 H69 Q75 9 75 15 V83 H21Z',rear)+
        solid('M48 22 V46 M36 34 H60',7,'#fff')+rect(39,60,18,23,1.5,'#fff');
      break;
    case 'chat':
      rear=rect(19,12,66,55,7,back)+rect(28,21,32,4,1,'#ffffffcd');
      art=rear+frost('M8 36 Q8 29 15 29 H73 Q80 29 80 36 V67 Q80 74 73 74 H42 L24 86 V74 H15 Q8 74 8 67Z',rear)+
        dot(27,52,4.4,'#fff')+dot(44,52,4.4,'#fff')+dot(61,52,4.4,'#fff');
      break;
    case 'documents':
      rear=rect(17,9,62,69,6,back)+rect(26,19,32,4,1,'#ffffffcd');
      art=rear+frost('M9 38 Q9 32 15 32 H81 Q87 32 87 38 V79 Q87 85 81 85 H15 Q9 85 9 79Z',rear)+
        solid('M24 50 H70 M24 64 H55',5,'#fff');
      break;
    case 'reply':
      rear=rect(21,9,69,55,7,back);
      art=rear+frost('M6 30 Q6 23 13 23 H68 Q75 23 75 30 V66 Q75 73 68 73 H36 L18 85 V73 H13 Q6 73 6 66Z',rear)+
        solid('M24 47 36 58 57 37',6.3,'#fff');
      break;
    case 'clock':
      rear=dot(48,42,36,back);
      art=rear+frost('M48 17 A36 36 0 1 1 48 89 A36 36 0 1 1 48 17Z',rear)+
        solid('M48 22 V29 M17 53 H23 M73 53 H79 M48 78 V84',3,'#ffffffcd')+
        solid('M32 57 48 53 V74',5,'#fff')+dot(48,53,4,'#fff');
      break;
    }
    return `<svg class="ice-art" data-motif="${name}" viewBox="0 0 96 96" width="48" height="48" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><defs>
      <linearGradient id="${id}body" x1="0" y1="0" x2=".95" y2=".9"><stop stop-color="${light}"/><stop offset=".62" stop-color="${main}"/><stop offset="1" stop-color="${deep}"/></linearGradient>
      <linearGradient id="${id}ice" x1=".2" y1="0" x2=".48" y2="1"><stop stop-color="${pale}" stop-opacity=".61"/><stop offset=".55" stop-color="${tint}" stop-opacity=".68"/><stop offset="1" stop-color="${pale}" stop-opacity=".86"/></linearGradient>
      <linearGradient id="${id}pearl" x1=".2" y1="0" x2=".58" y2="1"><stop stop-color="${pale}"/><stop offset=".77" stop-color="#fff" stop-opacity=".91"/><stop offset="1" stop-color="#fff" stop-opacity=".64"/></linearGradient>
      <linearGradient id="${id}reflex" x1="0" y1="0" x2=".85" y2=".94"><stop stop-color="#fff" stop-opacity=".33"/><stop offset=".5" stop-color="#fff" stop-opacity=".04"/><stop offset=".98" stop-color="${main}" stop-opacity=".18"/></linearGradient>
      <linearGradient id="${id}edge" x1=".35" y1="0" x2=".64" y2="1"><stop stop-color="white" stop-opacity=".84"/><stop offset=".62" stop-color="white" stop-opacity=".08"/><stop offset="1" stop-color="${main}" stop-opacity=".04"/></linearGradient>
      <filter id="${id}blur" x="-35%" y="-35%" width="170%" height="170%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="4.3"/></filter>
    </defs>${art}</svg>`;
  }
  return draw;
})();
