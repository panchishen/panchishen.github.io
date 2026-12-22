'use strict';

// Flat, opaque fills. The same 96-unit drawing is used on the site and in the films.
const illustrate=(()=>{
  const blue='#145DCD',sky='#53B6EF',pale='#CDEAFF',ink='#143F88',white='#FFF';
  const rect=(x,y,w,h,r,fill)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
  const dot=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const shape=(d,fill)=>`<path d="${d}" fill="${fill}"/>`;
  const line=(d,w,stroke)=>`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const check=(x,y)=>dot(x,y,19,white)+dot(x,y,15,blue)+line(`M${x-7} ${y}l5 5 9-10`,4,white);
  const dots=(x,y)=>[0,13,26].map(d=>dot(x+d,y,3.8,white)).join('');
  const marks={
    reminders:rect(9,17,76,68,10,pale)+shape('M9 34V26Q9 17 18 17H76Q85 17 85 26V34Z',blue)+
      line('M27 10V23 M67 10V23',7,ink)+line('M23 51H30 M43 51H50 M23 67H30',6,sky)+check(70,69),
    reviews:shape('M17 16H76Q87 16 87 27V64Q87 75 76 75H45L22 89V75H17Q7 75 7 64V27Q7 16 17 16Z',pale)+
      shape('M47 6L58 29L84 33L65 51L70 77L47 65L24 77L28 51L10 33L36 29Z',blue)+
      shape('M47 6L58 29L84 33L47 45L10 33L36 29Z',sky),
    bonuses:line('M48 35C19 34 15 10 30 10C41 10 46 26 48 35C54 6 72 5 74 17C76 30 59 34 48 35',7,blue)+
      rect(14,40,68,45,7,pale)+rect(8,31,80,18,4,blue)+rect(41,49,14,36,0,sky)+rect(41,31,14,18,0,white),
    referrals:line('M21 47L67 21 M21 47L67 75',8,sky)+dot(68,21,15,pale)+dot(68,75,15,blue)+
      dot(21,47,18,white)+dot(21,47,15,blue)+dot(68,21,7,sky)+dot(68,75,6,white),
    account:rect(9,14,78,68,10,pale)+rect(33,8,30,12,4,blue)+dot(35,42,11,sky)+
      shape('M16 72V69C16 50 54 50 54 69V72Z',blue)+line('M58 39H75 M58 52H70',5,blue),
    staff:dot(43,27,19,sky)+shape('M8 82V71C8 42 78 42 78 71V82Z',blue)+
      shape('M32 50L43 65L54 50Q43 48 32 50Z',white)+check(73,70),
    campaigns:shape('M22 51L30 81Q32 86 37 84L45 81L37 54Z',ink)+
      rect(7,33,38,28,5,blue)+shape('M33 33L69 14V80L33 61Z',pale)+
      line('M69 14V80',7,blue)+line('M81 31L86 26 M82 47H90 M81 63L86 68',5,sky),
    clinic:rect(5,37,86,47,5,pale)+rect(24,10,48,74,6,blue)+
      shape('M24 70H72V84H24Z',blue)+shape('M39 84V63H57V84Z',white)+
      line('M48 23V45 M37 34H59',8,white)+line('M14 50H15 M14 62H15 M81 50H82 M81 62H82',6,sky),
    chat:shape('M33 12H79Q90 12 90 23V48Q90 59 79 59H78V71L59 59H33Q22 59 22 48V23Q22 12 33 12Z',pale)+
      shape('M16 31H62Q73 31 73 42V64Q73 75 62 75H37L18 87V75H16Q6 75 6 65V42Q6 31 16 31Z',blue)+dots(26.5,53),
    documents:shape('M22 8H56L78 30V80Q78 88 70 88H22Q14 88 14 80V16Q14 8 22 8Z',pale)+
      shape('M56 8V24Q56 30 62 30H78Z',sky)+line('M28 42H58 M28 56H44 M28 70H40',5,blue)+check(70,70),
    reply:shape('M17 12H79Q89 12 89 22V61Q89 71 79 71H45L22 85V71H17Q7 71 7 61V22Q7 12 17 12Z',pale)+
      line('M26 40L42 55L69 28',9,blue),
    clock:dot(48,48,41,pale)+shape('M48 7A41 41 0 0 1 89 48H48Z',sky)+
      line('M48 22V48L64 58',7,blue)+dot(48,48,6,blue)
  };
  const names={
    'calendar-check':'reminders',star:'reviews',gift:'bonuses','users-round':'referrals',
    'circle-user-round':'account','user-round-check':'staff',megaphone:'campaigns',
    'file-check-2':'documents',hospital:'clinic',bot:'chat','message-square-text':'reply','clock-3':'clock'
  };
  return (key,size=48)=>{
    const name=names[key]||key;
    if(!marks[name])return icon(key);
    return `<svg class="motif-icon" data-motif="${name}" viewBox="0 0 96 96" width="${size}" height="${size}" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">${marks[name]}</svg>`;
  };
})();
