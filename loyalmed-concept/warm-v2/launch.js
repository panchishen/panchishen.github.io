'use strict';

// The directory suggests a field value. Only a specialist can confirm a version.
function mountIntegrations(host) {
  const request = host.querySelector('form');
  const field = host.querySelector('#system');
  const chooser = select('#systems');
  const cta = systems.cta;
  select('#requirements').innerHTML = `
    <div class="conditions">
      <h2 id="launch-title">${type(ui.launch)}</h2>
      ${link('integrations','Подробнее о подключении')}
    </div>
    <ul class="launch-steps">
      ${systems.steps.map(([art,title,body])=>`
        <li><div aria-hidden="true">${chatIcon(art)}</div>
          <div><h3>${type(title)}</h3><p>${type(body)}</p></div>
        </li>`).join('')}
    </ul>`;
  chooser.innerHTML = `
    <h3 id="systems-title">${type(systems.heading)}</h3>
    <ul class="system-logos" aria-labelledby="systems-title">
      ${systems.logos.map(([file,name,kind])=>`
        <li>
          <button type="button" class="system-item" aria-pressed="false" aria-label="${name}"
            data-key="${file.split('.')[0]}" title="${name}">
            <span class="system-art">
              <img src="art/systems/${file}" alt="">
              ${kind==='caption'?'<span>'+name+'</span>':''}
            </span>
          </button>
        </li>`).join('')}
    </ul>
    <div class="system-choice">
      <div role="status" aria-atomic="true">
        <p class="chosen"></p>
        <p class="scope"></p>
      </div>
      <a href="#demo" class="underlined">${type(cta)}</a>
    </div>`;
  const buttons = [...chooser.querySelectorAll('button')];
  let selected = -1;
  let previous = field.value;
  const crm = () => systems.logos[selected]?.[2] === 'crm';
  const notice = document.createElement('p');
  notice.className = 'connection-note';
  notice.id = field.id+'-connection';
  notice.textContent = 'Вы выбрали Битрикс24. Для запуска понадобится и МИС.';
  field.after(notice);
  function describe(input) {
    if(crm())input.setAttribute('aria-describedby',input.id+'-connection');
    else input.removeAttribute('aria-describedby');
  }
  function paint() {
    const name = systems.logos[selected]?.[1];
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===selected)));
    notice.hidden = !crm();
    describe(field);
    chooser.querySelector('.chosen').textContent = type(!name ? systems.terms :
      crm() ? 'Битрикс24 — это CRM' : 'Система в заявке — '+name);
    chooser.querySelector('.scope').textContent = type(!name ? systems.missing :
      crm() ? 'Для запуска понадобится и МИС. Укажите её в заявке.' :
      'На демо обсудим возможности вашей версии.');
  }
  function choose(i) {
    if(selected<0)previous = field.value;
    selected = selected===i ? -1 : i;
    // Keep an earlier manual value when cancelling or choosing a CRM.
    field.value = selected<0 || crm() ? previous : systems.logos[selected][1];
    paint();
  }
  for(const [index,button] of buttons.entries())button.addEventListener('click',()=>choose(index));
  field.addEventListener('input',()=>{
    previous = field.value;
    if(!crm())selected = systems.logos.findIndex(([,name,kind])=>
      kind!=='crm' && name.toLowerCase()===field.value.trim().toLowerCase());
    paint();
  });
  request.addEventListener('reset',()=>{
    selected = -1;
    previous = '';
    paint();
  });
  // The dialog is built by the shared form script for each opening.
  select('header .primary').addEventListener('click',()=>{
    if(selected<0)return;
    const modal = select('#modal-system');
    modal.value = field.value;
    if(crm()){
      const tip = notice.cloneNode(true);
      tip.id = modal.id+'-connection';
      modal.after(tip);
      describe(modal);
    }
  });
  paint();
}
