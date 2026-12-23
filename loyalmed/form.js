(()=>{
'use strict';
const copy={
  "cta": "Заказать демо",
  "missing": "Укажите номер телефона.",
  "invalid": "Проверьте номер телефона и код страны.",
  "uncheckedPolicy": "Подтвердите, что ознакомились с политикой.",
  "uncheckedConsent": "Для отправки заявки нужно ваше согласие.",
  "busy": "Отправляем заявку…",
  "failed": "Не удалось отправить заявку. Попробуйте ещё раз.",
  "retry": "Повторить отправку"
};
// Set the path only after the backend accepts the contract in integration.md.
// No server is configured in the review build. No URL parameter enables requests.
const endpoint = null;
const timeoutMs = 12000;

async function sendRequest(payload, requestId, controller) {
  if (!endpoint) return {state:'preview'};
  const timer = setTimeout(()=>controller.abort(), timeoutMs);
  try {
    const response = await fetch(endpoint, {
      method:'POST', mode:'same-origin', credentials:'same-origin', redirect:'error',
      headers:{'Content-Type':'application/json','Accept':'application/json','Idempotency-Key':requestId},
      body:JSON.stringify(payload), signal:controller.signal, cache:'no-store'
    });
    const data = await response.json();
    if (response.status===422 && data?.errors) return {state:'invalid',errors:data.errors};
    if (response.ok && data?.accepted===true) return {state:'accepted'};
    return {state:'error'};
  } catch {
    return {state:'error'};
  } finally {
    clearTimeout(timer);
  }
}

// Only MIS is shared on the current page. No contact data leaves its form.
function createSystemChoice() {
  const section = document.querySelector('#systems');
  const buttons = [...document.querySelectorAll('#systems .system-item')];
  const other = buttons.find(button=>button.dataset.key==='other');
  const custom = section?.querySelector('#custom-system');
  const input = custom?.querySelector('input');
  const info = section?.querySelector('[role=status]');
  const action = section?.querySelector('.system-choice a');
  const chosen = info?.querySelector('.chosen');
  const scope = info?.querySelector('.scope');
  const initial = {title:chosen?.textContent, detail:scope?.textContent, action:action?.textContent};
  let active, value='';

  function update(button, name, source) {
    active=button;
    value=name;
    for (const field of document.querySelectorAll('form [name=system]')) {
      if (field===source || field.value===value) continue;
      field.value=value;
      field.removeAttribute('aria-invalid');
      document.getElementById(field.id+'Error').textContent='';
    }
    if (!section) return;
    for(const item of buttons) item.setAttribute('aria-pressed',String(item===active));
    const known=active && active!==other;
    custom.inert=input.disabled=active!==other;
    other.setAttribute('aria-expanded',String(active===other));
    info.inert=active===other;
    if (active===other && source!==input) input.value=value;
    action.textContent=known?copy.cta:initial.action;
    chosen.textContent=known?'Система в заявке — '+active.title:initial.title;
    scope.textContent=known?'На демо обсудим возможности вашей версии.':initial.detail;
  }

  for(const button of buttons) button.addEventListener('click',()=>{
    // A deselected free-text draft survives only inside its disabled editor.
    if(button===active) update(null,'');
    else if(button===other) {
      update(other,input.value);
      input.focus();
    } else update(button,button.title);
  });
  input?.addEventListener('input',()=>{
    if(active===other) update(other,input.value,input);
  });
  update(null,'');

  return {
    connect(field) {
      field.value=value;
      field.addEventListener('input',()=>{
        const key=field.value.trim().toLowerCase();
        const match=buttons.find(b=>b!==other && b.title.toLowerCase()===key);
        update(key?(match||other):null,field.value,field);
      });
    },
    clear(){
      if(input) input.value='';
      update(null,'');
    },
    lock(busy){
      for(const button of buttons) button.disabled=busy;
      if(input) input.disabled=busy||active!==other;
    }
  };
}

const headerAction = document.querySelector('.bar .primary');
const page = document.body.dataset.page;
const sheet = document.querySelector('[data-form=inline]');
const invitation = document.querySelector('#demo .lead');
const defaultTopic = invitation.textContent;
const title = document.getElementById('formTitle');
const choice = createSystemChoice();
let fieldsTemplate,dialog,inlineForm,modalForm;
let loading,opening=false,lockOwner=null,context='demo';

function reportField(field, message) {
  field.setAttribute('aria-invalid',String(!!message));
  document.getElementById(field.id+'Error').textContent=message;
}
function normalizedPhone(value) {
  return value.trim().replace(/[\s()‐‑–-]/g,'').replace(/^[78](\d{10})$/,'+7$1');
}
function validate(field) {
  let error='';
  if (field.name==='phone') {
    if (!field.value.trim()) error=copy.missing;
    else if (field.value.length>28 || !/^\+(7\d{10}|[1-689]\d{7,14})$/.test(normalizedPhone(field.value))) error=copy.invalid;
  } else if (field.name==='system') {
    if (field.value.length>80) error='Сократите название до 80 символов.';
  } else if (!field.checked) {
    error=field.name==='policy'?copy.uncheckedPolicy:copy.uncheckedConsent;
  }
  reportField(field,error);
  return !error;
}

// Keep IDs and error associations unique across both instances.
function fields(prefix) {
  const content=fieldsTemplate.content.cloneNode(true);
  if(prefix) for(const node of content.querySelectorAll('[id],[for],[aria-describedby]')) {
    for(const attr of ['id','for','aria-describedby']) if(node.hasAttribute(attr)) {
      node.setAttribute(attr,prefix+node.getAttribute(attr));
    }
  }
  return content;
}

function bindForm(host) {
  const modal=host.dataset.form==='dialog';
  host.replaceChildren(fields(modal?'modal-':''));
  host.removeAttribute('aria-busy');
  const form=host.querySelector('form');
  const inputs=[...form.querySelectorAll('input')];
  const [phone,system,policy,consent]=inputs;
  const submit=form.querySelector('button[type=submit]');
  const caption=submit.querySelector('span');
  const failure=host.querySelector('.failure');
  const success=host.querySelector('.success');
  const again=host.querySelector('.again');
  let controller,previous,requestId,disposed=false;
  choice.connect(system);
  submit.querySelector('small').hidden=!!endpoint;

  function pending(busy) {
    if (busy) lockOwner=form;
    else if (lockOwner===form) lockOwner=null;
    form.setAttribute('aria-busy',String(busy));
    for (const control of [...inputs,submit]) control.disabled=busy;
    choice.lock(busy);
    if(!modal) headerAction.disabled=busy;
    caption.textContent=busy?copy.busy:copy.cta;
  }
  function clean() {
    previous=requestId=null;
    form.reset();
    for(const field of inputs) {
      reportField(field,'');
      field.removeAttribute('aria-invalid');
    }
    failure.textContent='';
    caption.textContent=copy.cta;
  }
  function startOver(focus=true){
    if (!form.hidden) return;
    success.hidden=true;
    form.hidden=false;
    if(focus) phone.focus();
  }
  function problem(message) {
    failure.textContent=message;
    caption.textContent=copy.retry;
    failure.focus();
    submit.scrollIntoView({block:'nearest'});
  }
  for(const field of inputs) field.addEventListener('input',()=>{
    if(field.hasAttribute('aria-invalid')) validate(field);
    if (failure.textContent) {
      failure.textContent='';
      caption.textContent=copy.cta;
    }
  });
  again.addEventListener('click',()=>startOver());
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if (lockOwner || disposed || form.hidden) return;
    failure.textContent='';
    const invalid=inputs.filter(field=>!validate(field));
    if(invalid.length) {
      invalid[0].focus();
      return;
    }
    const payload={
      phone:normalizedPhone(phone.value),system:system.value.trim()||undefined,
      policy:policy.checked,consent:consent.checked,
      page,topic:modal?'demo':context,placement:host.dataset.form
    };
    const signature=JSON.stringify(payload);
    if (signature!==previous) {
      previous=signature;
      requestId=endpoint?crypto.randomUUID():null;
    }
    controller=new AbortController();
    pending(true);
    const result=await sendRequest(payload,requestId,controller);
    if(disposed || (modal&&!dialog.open)) return;
    pending(false);
    controller=null;

    if(result.state==='invalid') {
      const bad=inputs.filter(field=>{
        const error=result.errors[field.name];
        if(typeof error!=='string'||!error.trim())return false;
        reportField(field,error);
        return true;
      });
      if(bad.length) {
        bad[0].focus();
        return;
      }
    }
    if(result.state!=='accepted' && result.state!=='preview') {
      problem(copy.failed);
      return;
    }
    if(result.state==='preview'){
      success.querySelector('h3 span').textContent='Поля заполнены верно';
      success.querySelector('p').textContent='Заявка не отправлена. В этой версии сайта можно только проверить форму.';
    }
    clean();
    choice.clear();
    form.hidden=true;
    success.hidden=false;
    success.focus();
  });
  return {
    startOver,
    dispose(){
      disposed=true;
      controller?.abort();
      if(lockOwner===form) pending(false);
      previous=requestId=null;
      host.replaceChildren();
    }
  };
}

function installDialog(template) {
  dialog=template.content.querySelector('dialog').cloneNode(true);
  document.body.append(dialog);
  headerAction.setAttribute('aria-controls',dialog.id);
  dialog.querySelector('.lead').textContent=defaultTopic;
  dialog.querySelector('.dismiss').addEventListener('click',()=>dialog.close());
  let backdrop=false;
  dialog.addEventListener('pointerdown',event=>{backdrop=event.target===dialog});
  dialog.addEventListener('click',event=>{
    if(backdrop && event.target===dialog)dialog.close();
    backdrop=false;
  });
  dialog.addEventListener('close',()=>{
    if(dialog.open)return;
    modalForm?.dispose();
    modalForm=null;
    document.documentElement.classList.remove('reserve-scrollbar');
    headerAction.focus({preventScroll:true});
  });
}

async function fetchTemplates() {
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),8000);
  try {
    const response=await fetch(document.body.dataset.root+'form.html',{
      signal:controller.signal, mode:'same-origin',redirect:'error'
    });
    if(!response.ok)throw Error('Missing form');
    const template=document.createElement('template');
    template.innerHTML=await response.text();
    const modal=template.content.querySelector('template#demo-dialog');
    const fields=template.content.querySelector('template#demo-fields');
    if(!modal?.content.querySelector('dialog') || fields?.content.querySelectorAll('input').length!==4)throw Error('Invalid form');
    fieldsTemplate=fields;
    inlineForm=bindForm(sheet);
    installDialog(modal);
    return true;
  } finally {clearTimeout(timer)}
}
function load() {
  if(dialog)return Promise.resolve(true);
  if(loading)return loading;
  sheet.setAttribute('aria-busy','true');
  loading=fetchTemplates().catch(()=>{
    sheet.removeAttribute('aria-busy');
    sheet.innerHTML='<p class="error" role="alert">Не удалось загрузить форму. Проверьте соединение и попробуйте ещё раз.</p><button class="form-retry" type="button">Загрузить форму</button>';
    const retry=sheet.querySelector('.form-retry');
    retry.addEventListener('click',async()=>{
      retry.disabled=true;
      if(await load())document.getElementById('phone').focus();
      else sheet.querySelector('.form-retry').focus();
    });
    return false;
  }).finally(()=>{loading=null});
  return loading;
}

async function openDialog() {
  if(opening || dialog?.open || headerAction.disabled)return;
  opening=true;
  const ready=await load();
  opening=false;
  if(!ready) {
    sheet.querySelector('.form-retry').focus();
    return;
  }
  modalForm?.dispose();
  modalForm=bindForm(dialog.querySelector('.sheet'));
  document.documentElement.classList.toggle('reserve-scrollbar',innerWidth>document.documentElement.clientWidth);
  dialog.showModal();
  dialog.scrollTop=0;
}

headerAction.addEventListener('click',openDialog);
for (const link of document.querySelectorAll('a[href="#demo"]')) {
  link.addEventListener('click',async event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    inlineForm?.startOver(false);
    invitation.textContent=link.dataset.topic || defaultTopic;
    context=link.closest('#systems,#pricing')?.id||'demo';
    const ready=await load();
    const target=ready?(page==='contacts'?document.getElementById('phone'):title):sheet.querySelector('.form-retry');
    requestAnimationFrame(()=>target.focus({preventScroll:true}));
  });
}
load();
if(new URLSearchParams(location.search).get('demo')==='1')openDialog();

})();
