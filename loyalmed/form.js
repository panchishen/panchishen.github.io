(()=>{
'use strict';
const legalLinks={"policy":"policy.html","consent":"consent.html"};
const demoTopic="Покажем, как пациент подтверждает запись, оставляет отзыв и проверяет бонусы в чат‑боте.";
const systemNames=["Dental4Windows","IDENT","Инфоклиника","Инфодент","Реновацио","iStom","Adenta","Клиентикс","Медиалог","MEDODS","DentalPRO","МедАнгел","ClinicIQ","Dentist+","Медохват","StomX"];
const copy={
  "cta": "Заказать демо",
  "compatibility": "На демо обсудим, как подключить вашу МИС.",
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

// Limit handoff to an explicit same-tab link, reload or history traversal.
// This key is scoped to the site, even when several projects share an origin.
function createSystemChoice(){
  const section=document.getElementById('systems');
  const buttons=[...document.querySelectorAll('#systems .system-item')];
  const other=buttons.find(b=>b.dataset.key==='other');
  const custom=section?.querySelector('#custom-system');
  const editor=custom?.querySelector('input');
  const message=section?.querySelector('[role=status]');
  const title=message?.querySelector('.chosen');
  const detail=message?.querySelector('.scope');
  const action=section?.querySelector('.system-choice a');
  const initial=[title?.textContent,detail?.textContent,action?.textContent];
  const root=new URL(document.body.dataset.root||'./',location.href);
  const key='loyalmed:mis:v1:'+root.pathname;
  const entry=performance.getEntriesByType('navigation')[0]?.type;
  const lifetime=15*60*1000;
  let value='',draft='',kind='',time=0,expiry;
  const known=name=>systemNames.find(v=>v.toLowerCase()===name.trim().toLowerCase());
  function pageName(url){
    if(url.origin!==location.origin||!url.pathname.startsWith(root.pathname))return '';
    const relative=url.pathname.slice(root.pathname.length).replace(/(^|\/)$/,'$1index.html');
    return /^(?:[a-z-]+\/)?[a-z-]+\.html$/.test(relative)?relative:'';
  }
  function remember(destination=''){
    try{
      if(!kind||!value.trim()||value.length>80||Date.now()-time>=lifetime)sessionStorage.removeItem(key);
      else sessionStorage.setItem(key,JSON.stringify({kind,value,time,destination}));
    }catch{
      // A refused write must not leave the previous choice active.
      try{sessionStorage.removeItem(key)}catch{}
    }
  }
  function startExpiry(){
    clearTimeout(expiry);
    if(value.trim())expiry=setTimeout(clear,Math.max(0,lifetime-(Date.now()-time)));
  }
  function restore(fresh){
    let data;
    try{data=JSON.parse(sessionStorage.getItem(key))}catch{}
    value=draft=kind='';
    time=0;
    const age=Date.now()-data?.time;
    const current=pageName(location);
    if(data&&current&&Number.isFinite(data.time)&&age>=0&&age<lifetime&&
        (!fresh||data.destination===current)&&typeof data.value==='string'&&
        data.value.trim()&&data.value.length<=80&&!/[\r\n]/.test(data.value)&&
        (data.kind==='other'||data.kind==='known'&&known(data.value))){
      ({value,kind,time}=data);
      if(kind==='other')draft=value;
    }
    remember();
    startExpiry();
    paint();
  }
  function setField(field){
    if(field.value!==value){
      field.value=value;
      field.removeAttribute('aria-invalid');
      document.getElementById(field.id+'Error').textContent='';
    }
    const note=field.form.querySelector('.system-context');
    if(note){
      note.hidden=kind!=='other';
      field.setAttribute('aria-describedby',field.id+'Error'+(note.hidden?'':' '+note.id));
    }
  }
  function paint(){
    for(const field of document.querySelectorAll('form [name=system]'))setField(field);
    if(!section)return;
    const active=kind==='other'?other:buttons.find(b=>b.title&&b.title===known(value));
    for(const button of buttons)button.setAttribute('aria-pressed',String(button===active));
    other.setAttribute('aria-expanded',String(active===other));
    message.inert=active===other;
    // A voice or accessibility click can activate a tile without focusing it first.
    if(active!==other&&document.activeElement===editor)(active||other).focus({preventScroll:true});
    editor.disabled=custom.inert=active!==other;
    const text=active===other?value:'';
    if(editor.value!==text)editor.value=text;
    const listed=active&&active!==other;
    action.textContent=listed?copy.cta:initial[2];
    title.textContent=listed?'Система в заявке — '+active.title:initial[0];
    detail.textContent=listed?'На демо обсудим возможности вашей версии.':initial[1];
  }
  function update(type,name){
    kind=type;
    value=name;
    time=Date.now();
    if(type==='other')draft=name;
    paint();
    remember();
    startExpiry();
  }
  function clear(){draft='';update('','')}
  for(const button of buttons)button.addEventListener('click',()=>{
    if(button.getAttribute('aria-pressed')==='true')update('','');
    else if(button===other){update('other',draft);editor.focus()}
    else update('known',button.title);
  });
  editor?.addEventListener('input',()=>{if(kind==='other')update('other',editor.value)});
  document.addEventListener('click',event=>{
    const a=event.target.closest('a[href]');
    if(!a||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||
       event.altKey||a.target||a.hasAttribute('download'))return;
    const destination=pageName(a);
    if(destination&&destination!==pageName(location))remember(destination);
  });
  restore(entry!=='reload'&&entry!=='back_forward');
  // Drop the page-only draft and stop expired documents from clearing a newer choice.
  window.addEventListener('pagehide',()=>{
    clearTimeout(expiry);
    draft='';
  });
  window.addEventListener('pageshow',event=>{
    if(event.persisted||entry==='back_forward'){
      restore(false);
      requestAnimationFrame(paint);
    }
  });
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&value&&Date.now()-time>=lifetime)clear();
  });
  return {
    connect(field){
      // A previous cached form template may not yet include the context line.
      let note=field.form.querySelector('.system-context');
      if(!note){
        note=document.createElement('p');
        note.className='system-context';
        note.setAttribute('role','status');
        note.textContent=copy.compatibility;
        field.after(note);
      }
      note.id=field.id+'Context';
      setField(field);
      field.addEventListener('input',()=>{
        const name=field.value;
        if(!name.trim())clear();
        else update(known(name)?'known':'other',name);
      });
    },
    clear,
    lock(busy){
      for(const button of buttons)button.disabled=busy;
      if(editor)editor.disabled=busy||kind!=='other';
    }
  };
}

const headerAction = document.querySelector('.bar .primary');
const page = document.body.dataset.page;
const sheet = document.querySelector('[data-form=inline]');
const invitation = document.querySelector('#demo .lead');
const defaultTopic = invitation?.textContent || demoTopic;
// Reading pages only need the dialog. On failure expose a retry above the text.
const feedback = sheet || document.createElement('div');
if(!sheet)feedback.className='load-error';
const title = document.getElementById('formTitle');
const choice = createSystemChoice();
let fieldsTemplate,dialog,inlineForm,modalForm;
let loading,focusIntent=0,lockOwner=null,context='demo';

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
  // Resolve both local documents from the current page, including nested
  // examples and an older template still in the browser cache.
  for(const [name,file] of Object.entries(legalLinks)){
    const link=content.querySelector('[name="'+name+'"]').closest('.check').querySelector('a');
    link.setAttribute('href',document.body.dataset.root+file);
    link.setAttribute('title','Откроется в новой вкладке');
    if(link.querySelector('svg'))link.textContent=link.textContent.trim();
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
  // Ignore any obsolete siblings in a previously cached template.
  submit.replaceChildren(caption);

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
    const request=new AbortController();
    controller=request;
    pending(true);
    const result=await sendRequest(payload,requestId,controller);
    if(disposed || controller!==request || (modal&&!dialog.open)) return;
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
    leave(){
      controller?.abort();
      controller=null;
      if(lockOwner===form)pending(false);
      clean();
      startOver(false);
    },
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
    // close is dispatched later. Respect a move to a visible field in the meantime.
    const active=document.activeElement;
    if(active===document.body||!active||dialog.contains(active))headerAction.focus({preventScroll:true});
  });
}

async function fetchTemplates() {
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),8000);
  try {
    const response=await fetch(document.body.dataset.root+'form.html',{
      signal:controller.signal, mode:'same-origin',redirect:'error',cache:'no-cache'
    });
    if(!response.ok)throw Error('Missing form');
    const template=document.createElement('template');
    template.innerHTML=await response.text();
    const modal=template.content.querySelector('template#demo-dialog');
    const fields=template.content.querySelector('template#demo-fields');
    if(!modal?.content.querySelector('dialog') || fields?.content.querySelectorAll('input').length!==4)throw Error('Invalid form');
    fieldsTemplate=fields;
    if(sheet)inlineForm=bindForm(sheet);
    else feedback.remove();
    installDialog(modal);
    return true;
  } finally {clearTimeout(timer)}
}
// A slow template response must not override a more recent keyboard or pointer choice.
function keepFocusIntent(){
  const owner=document.activeElement;
  const token=++focusIntent;
  return ()=>token===focusIntent&&(!document.activeElement||document.activeElement===document.body||document.activeElement===owner);
}
document.addEventListener('pointerdown',()=>{focusIntent++},true);
document.addEventListener('keydown',event=>{
  if(event.key==='Tab'||event.key==='Escape')focusIntent++;
},true);
function load() {
  if(dialog)return Promise.resolve(true);
  if(loading)return loading;
  feedback.setAttribute('aria-busy','true');
  loading=fetchTemplates().catch(()=>{
    feedback.removeAttribute('aria-busy');
    if(!sheet)document.querySelector('.legal-copy').prepend(feedback);
    feedback.innerHTML='<p class="error" role="alert">Не удалось загрузить форму. Проверьте соединение и попробуйте ещё раз.</p><button class="form-retry" type="button">Загрузить форму</button>';
    const retry=feedback.querySelector('.form-retry');
    retry.addEventListener('click',async()=>{
      if(!sheet)return openDialog();
      const stillHere=keepFocusIntent();
      retry.disabled=true;
      const ready=await load();
      if(stillHere())sheet.querySelector(ready?'#phone':'.form-retry')?.focus();
    });
    return false;
  }).finally(()=>{loading=null});
  return loading;
}

async function openDialog() {
  if(dialog?.open || headerAction.disabled)return;
  const stillHere=keepFocusIntent();
  const ready=await load();
  if(!stillHere())return;
  if(!ready) {
    feedback.querySelector('.form-retry').focus();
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
    const stillHere=keepFocusIntent();
    inlineForm?.startOver(false);
    invitation.textContent=link.dataset.topic || defaultTopic;
    context=link.dataset.intent||link.closest('#systems,#pricing')?.id||'demo';
    const ready=await load();
    const target=ready?(page==='contacts'?document.getElementById('phone'):title):sheet.querySelector('.form-retry');
    requestAnimationFrame(()=>{
      if(!stillHere()||!target?.isConnected)return;
      target.focus({preventScroll:true});
      // In landscape the section heading can leave the phone below the viewport.
      if(page==='contacts'){
        const {top,bottom}=target.getBoundingClientRect();
        if(top<document.querySelector('.mast').offsetHeight||bottom>innerHeight)
          target.scrollIntoView({block:'center',behavior:'instant'});
      }
    });
  });
}
// History may restore a whole page. Contact details and confirmations belong to one view only.
window.addEventListener('pagehide',()=>{
  focusIntent++;
  if(dialog?.open){
    modalForm?.dispose();
    modalForm=null;
    dialog.close();
  }
  inlineForm?.leave();
});
window.addEventListener('pageshow',event=>{
  if(sheet&&(event.persisted||performance.getEntriesByType('navigation')[0]?.type==='back_forward')){
    requestAnimationFrame(()=>{
      for(const field of sheet.querySelectorAll('input:not([name=system])')){
        if(field.type==='checkbox')field.checked=false;
        else field.value='';
      }
    });
  }
});
if(sheet)load();
if(new URLSearchParams(location.search).get('demo')==='1')openDialog();

})();
