'use strict';

// The directory suggests a field value. Only a specialist can confirm a version.
function mountIntegrations(host) {
  const request = host.querySelector('form');
  const field = host.querySelector('#system');
  const chooser = select('#systems');
  select('#requirements').innerHTML = `
    <div class="conditions">
      <h2 id="launch-title">${type(ui.launch)}</h2>
      ${link('integrations','Подробнее о подключении')}
    </div>
    <ul class="launch-steps">
      ${systems.steps.map(([art,title,body])=>`
        <li><div aria-hidden="true">${illustrate(art)}</div>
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
      <li class="system-other">
        <button type="button" class="system-item" data-key="other" aria-pressed="false"
          aria-controls="custom-system" aria-label="${systems.other}">${type(systems.other)}</button>
      </li>
    </ul>
    <div class="system-choice">
      <div class="system-result">
        <div role="status" aria-atomic="true">
          <p class="chosen"></p>
          <p class="scope"></p>
        </div>
        <div id="custom-system" inert>
          <label for="system-name">Название МИС</label>
          <input id="system-name" type="text" maxlength="80" autocomplete="off" aria-describedby="system-hint">
          <p id="system-hint" class="scope">Для 1С укажите название конфигурации.</p>
        </div>
      </div>
      <a href="#demo" class="underlined"></a>
    </div>`;
  const buttons = [...chooser.querySelectorAll('button')];
  const other = systems.logos.length;
  const custom = chooser.querySelector('#custom-system');
  const input = custom.querySelector('input');
  const info = chooser.querySelector('[role=status]');
  const action = chooser.querySelector('.system-choice a');
  let selected = -1;
  let previous = field.value;
  const lookup = value => systems.logos.findIndex(([,name])=>name.toLowerCase()===value.trim().toLowerCase());

  function paint(){
    const name=systems.logos[selected]?.[1];
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
    custom.inert=selected!==other;
    info.inert=selected===other;
    action.textContent=type(name?ui.cta:systems.cta);
    info.querySelector('.chosen').textContent=type(name?'Система в заявке — '+name:systems.terms);
    info.querySelector('.scope').textContent=type(name?'На демо обсудим возможности вашей версии.':systems.missing);
  }
  function choose(i){
    if(selected<0)previous=field.value;
    selected=selected===i?-1:i;
    // The fallback is a real name field, never a placeholder value in a request.
    field.value=selected===other?input.value:systems.logos[selected]?.[1]??previous;
    paint();
    if(selected===other)input.focus();
  }
  buttons.forEach((button,i)=>button.addEventListener('click',()=>choose(i)));
  input.addEventListener('input',()=>{
    previous=field.value=input.value;
  });
  field.addEventListener('input',()=>{
    previous=field.value;
    selected=lookup(previous);
    if(selected<0){
      input.value=previous;
      if(previous.trim())selected=other;
    }
    paint();
  });
  request.addEventListener('reset',()=>{
    selected=-1;
    previous=input.value='';
    paint();
  });
  // The dialog is rebuilt on every opening. Only copy the name, never contact data.
  select('header .primary').addEventListener('click',()=>{
    select('#modal-system').value=field.value;
  });
  paint();
}
