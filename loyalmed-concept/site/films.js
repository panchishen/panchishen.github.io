'use strict';

// The examples are deliberately silent. Each has a text equivalent and a result poster.
const featureStories = {
  reminders: {
    tab:'Запись',
    title:'Получайте подтверждение визита в расписании',
    copy:'Пациент отвечает на напоминание в чате. Администратор видит ответ в расписании, если МИС клиники поддерживает смену статуса.',
    link:'Как работает подтверждение',
    scene:'Пациент подтверждает завтрашний приём в 10:30. В расписании клиники у этой записи появляется отметка о подтверждении.'
  },
  reviews: {
    tab:'Отзывы',
    title:'Узнайте, как прошёл приём',
    copy:'При оценке 9 или 10 чат-бот предложит пациенту оставить отзыв. Если оценка низкая, администратор получит уведомление и сможет связаться с пациентом.',
    link:'Как собирать отзывы',
    scene:'После приёма пациент выбирает 10 из 10. Чат-бот предлагает оставить отзыв о клинике.'
  },
  bonuses: {
    tab:'Бонусы',
    title:'Начисляйте баллы за приём',
    copy:'Клиника выбирает услуги и правила начисления баллов. После оплаты чат-бот сообщает пациенту о начислении. Проверить баланс можно в этом же чате.',
    link:'Как устроена программа лояльности',
    scene:'Пациент оплачивает приём, получает сообщение о начислении баллов и открывает раздел «Мои бонусы».'
  },
  referrals: {
    tab:'Рекомендации',
    title:'Привлекайте пациентов по рекомендации',
    copy:'Пациент приглашает друга в клинику через чат-бота. Когда друг приходит на первый приём, LoyalMed начисляет баллы тому, кто его пригласил.',
    link:'Как работают рекомендации',
    scene:'Пациент отправляет приглашение другу. После первого визита друга чат-бот сообщает пациенту о начислении баллов.'
  },
  account: {
    tab:'Личный кабинет',
    title:'Дайте пациенту доступ к записям в чате',
    copy:'Пациенту достаточно открыть чат с клиникой, чтобы узнать время приёма, проверить бонусы или написать администратору.',
    link:'Что доступно в личном кабинете',
    scene:'Пациент нажимает «Мои записи» и видит, что ближайший приём состоится завтра в 10:30.'
  },
  staff: {
    tab:'Сотрудники',
    title:'Поощряйте администраторов за подключение пациентов',
    copy:'Администратор приглашает пациента в чат. Когда пациент сам подключает бота, LoyalMed начисляет баллы на счёт сотрудника.',
    link:'Как начислять баллы сотрудникам',
    scene:'Пациент подключает чат-бота клиники. Администратор получает баллы за подключение.'
  },
  campaigns: {
    tab:'Рассылки',
    title:'Приглашайте пациентов на повторный приём',
    copy:'Клиника задаёт условие рассылки. Например, чат-бот может предложить записаться тем, кто давно не был на приёме. Рассылки оплачиваются отдельно.',
    link:'Как настроить рассылку',
    scene:'Чат-бот отправляет приглашение пациенту, который давно не был в клинике. Пациент нажимает «Записаться».'
  }
};

function mountFilm(figure, id, description, {width=1280,height=960,resume=0,opening=false}={}) {
  const film = document.createElement('video');
  film.width=width;
  film.height=height;
  if(resume>0)film.addEventListener('loadedmetadata',()=>{
    film.currentTime=resume%film.duration;
  },{once:true});
  const still='film/'+id+'.webp';
  const choosePoster=()=>{film.poster=opening&&!showMotion.matches?'film/'+id+'-start.webp':still};
  choosePoster();
  film.setAttribute('aria-hidden','true');
  const caption=document.createElement('figcaption');
  caption.className='screen-text';
  caption.textContent=type(description);
  figure.dataset.shot=id;
  figure.replaceChildren(film,caption);
  if(opening)showMotion.addEventListener('change',choosePoster);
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
    // Both movies use the same event clock. Keep the current step on rotation.
    const previous=figure.querySelector('video');
    if(previous?.readyState)position=previous.currentTime;
    release?.();
    const [id,width,height]=narrow.matches?['journey-mobile',864,1152]:['journey',1920,896];
    release=mountFilm(figure,id,homepage.journey,{width,height,resume:position,opening:true});
  }
  narrow.addEventListener('change',choose);
  choose();
}

function renderFeatures(){
  const target=select('#tasks .wrap');
  const buttons=ids.map(id=>
    `<button id="tab-${id}" type="button" role="tab" aria-controls="feature-panel" aria-selected="false" tabindex="-1">${type(featureStories[id].tab)}</button>`);
  target.innerHTML=`
    <h2 id="feature-heading">${type(homepage.tasks)}</h2>
    <div role="tablist" aria-labelledby="feature-heading" class="feature-tabs">${buttons.join('')}</div>
    <div role="tabpanel" class="feature-panel" id="feature-panel" tabindex="0">
      <div class="feature-copy"></div>
      <figure class="movie"></figure>
    </div>`;
  const tabs=[...target.querySelectorAll('[role=tab]')];
  const panel=select('#feature-panel');
  const figure=panel.querySelector('figure');
  const copy=panel.querySelector('.feature-copy');
  let active=-1,release;
  function show(index,animate=false){
    if(index===active)return;
    const id=ids[index], item=featureStories[id];
    release?.();
    tabs.forEach((tab,i)=>{
      tab.setAttribute('aria-selected',i===index);
      tab.tabIndex=i===index?0:-1;
    });
    panel.setAttribute('aria-labelledby',tabs[index].id);
    copy.innerHTML=`<h3>${type(item.title)}</h3><p>${type(item.copy)}</p>
      <a class="detail-link" href="${route(id)}">${type(item.link)}</a>`;
    release=mountFilm(figure,id,item.scene);
    if(active!==-1)pageMotion.feature(panel,{changing:true,instant:!animate});
    active=index;
  }
  tabs.forEach((tab,index)=>{
    tab.onclick=event=>show(index,event.detail>0);
    tab.onkeydown=event=>{
      const next={ArrowLeft:(index-1+tabs.length)%tabs.length,ArrowRight:(index+1)%tabs.length,Home:0,End:tabs.length-1}[event.key];
      if(next===undefined||event.altKey||event.metaKey||event.ctrlKey)return;
      event.preventDefault();
      tabs[next].focus({preventScroll:true});
      show(next);
    };
  });
  // A shared preview may open a specific example. Plain and unknown URLs use the first tab.
  const requested=new URLSearchParams(location.search).get('task');
  show(Math.max(0,ids.indexOf(requested)));
  // Bookmarks made before the two lists were combined still lead to this section.
  if(location.hash==='#choices')location.replace('#tasks');
}
