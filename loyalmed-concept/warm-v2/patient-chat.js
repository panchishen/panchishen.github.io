'use strict';

// Painted from art/glass.js at build time so the first scroll doesn't compile
// the glass filters while the orb and the launch diagram enter the viewport.
function chatIcon(motif){
  return `<b class="ice-art chat-glass" data-motif="${motif}" aria-hidden="true"></b>`;
}

// Examples only. Only the MAX link and the QR code lead out of the page.
function mountPatientChat(section,journey){
  const samples={
    visit:{label:'Мои записи',lead:'Ближайший приём',reply:'Завтра в 10:30',motif:'reminders'},
    balance:{label:'Мои бонусы',lead:'На вашем счёте',reply:'350 баллов',motif:'bonuses'},
    staff:{label:'Написать в клинику',query:'Я задержусь на пять минут. Предупредите, пожалуйста, врача.',
      reply:'Спасибо, что предупредили! Я передам врачу.'}
  };
  section.innerHTML=`
    <div class="chat-intro">
      <h2 id="chat-heading">${type(homepage.tryBot)}</h2>
      <div class="chat-info">
        <p>${type(homepage.botLead)}</p>
        <ul class="messengers" aria-label="Где работает чат-бот">
          <li><img width="30" height="30" src="../structure/media/network/max.svg" alt="">MAX</li>
          <li><img width="30" height="30" src="../structure/media/network/telegram.svg" alt="">Telegram</li>
          <li><img width="30" height="30" src="../structure/media/network/vk.png" alt="">VK</li>
        </ul>
      </div>
    </div>
    <div class="chat-demo">
      <div class="conversation" aria-live="polite" aria-atomic="true">
        <div class="sent"></div>
        <div class="incoming">
          <div class="chat-avatar" aria-hidden="true">
            <div class="chat-orb"><span></span><span></span></div>
            <div class="chat-pending"><i></i><i></i><i></i></div>
            ${chatIcon('account')}
          </div>
          <div class="received"></div>
        </div>
      </div>
      <div class="chat-choices">
        <p id="chat-prompt">Попробуйте сами</p>
        <div class="chat-actions" role="group" aria-labelledby="chat-prompt" aria-describedby="chat-note">
          ${Object.entries(samples).map(([key,{label}])=>
            `<button type="button" data-choice="${key}">${type(label)}</button>`).join('')}
        </div>
        <p id="chat-note">Пример переписки. Данные условные, сообщения в клинику не отправляются.</p>
      </div>
    </div>
    <div class="handoff">
      <img width="111" height="111" src="art/max-qr.svg" alt="QR-код демобота LoyalMed в MAX">
      <div>
        <a class="bot-link" href="${links.bot}" target="_blank" rel="noopener noreferrer">${type(ui.bot)} ${icon('arrow-up-right')}</a>
        <p>${type(homepage.tryText)}</p>
      </div>
    </div>`;

  const box=section.querySelector('.conversation');
  const sent=box.querySelector('.sent'),received=box.querySelector('.received');
  const buttons=[...section.querySelectorAll('[data-choice]')];
  const easing=getComputedStyle(document.documentElement).getPropertyValue('--ease-out').trim();
  function show(key,animate){
    const sample=samples[key],human=key==='staff';
    for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.choice===key));
    box.classList.toggle('human',human);
    sent.innerHTML='<span class="screen-text">Пациент. </span>'+type(sample.query||sample.label);
    received.innerHTML=`
      <div class="chat-author">${human?'Администратор':type(visit.bot)}</div>
      ${human?'<div class="answer-copy">'+type(sample.reply)+'</div>':
        '<div class="chat-fact">'+chatIcon(sample.motif)+'<div>'+type(sample.lead)+
        '<strong>'+type(sample.reply)+'</strong></div></div>'}`;
    for(const el of [sent,received])el.getAnimations?.().forEach(a=>a.cancel());
    if(!animate||showMotion.matches||!sent.animate)return;
    const enter=(el,transform,delay,duration)=>el.animate([{opacity:0,transform},{}],
      {duration,delay,easing,fill:'backwards'});
    enter(sent,'translate(9px,9px) scale(.97)',0,220);
    enter(received,'translate(-6px,12px) scale(.97)',150,280);
    if(!human)enter(received.querySelector('.ice-art'),'translateY(6px) scale(.92)',220,250);
  }
  show('visit',false);
  connectChatOrb(journey,section);
  for(const button of buttons)button.addEventListener('click',event=>show(button.dataset.choice,event.detail>0));
}
