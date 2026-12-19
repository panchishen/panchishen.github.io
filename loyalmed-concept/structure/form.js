'use strict';

function mountDemo(host, topic, prefix = '') {
  const key = name => prefix + name;
  function check(id, firstWord) {
    const cut = ui[id].indexOf(firstWord);
    const start = ui[id].slice(0, cut);
    return `<div class="check">
      <input type="checkbox" id="${key(id)}" required aria-describedby="${key(id)}Error" aria-label="${ui[id]}">
      <div><label for="${key(id)}">${type(start)}</label>${external(id, ui[id].slice(cut))}
        <p id="${key(id)}Error" class="error"></p>
      </div>
    </div>`;
  }

  host.innerHTML = `
    <div class="invitation">
      ${prefix ? '' : `<h2 tabindex="-1" id="formTitle">${type(ui.cta)}</h2>`}
      <p class="lead">${type(topic)}</p>
      <p class="after-request">${type(ui.followup)}</p>
    </div>
    <div class="sheet">
      <form novalidate autocomplete="off">
        <div>
          <label for="${key('phone')}">${type(ui.phone)}</label>
          <input type="tel" id="${key('phone')}" placeholder="${ui.testNumber}" autocomplete="off" maxlength="28"
            aria-describedby="${key('phoneError')}" required>
          <p id="${key('phoneError')}" class="error"></p>
        </div>
        <div>
          <label for="${key('system')}">${type(ui.system)} <span>· ${ui.hint}</span></label>
          <input id="${key('system')}" maxlength="80" autocomplete="off">
        </div>
        <div class="checks">${check('policy','политикой')}${check('consent','согласие')}</div>
        <p id="${key('failure')}" tabindex="-1" role="alert" class="error failure"></p>
        <button class="primary" type="submit">${type(ui.cta)}</button>
      </form>
      <div hidden class="success" id="${key('success')}" role="status" tabindex="-1">
        <small>${type(ui.preview)}</small>
        <h3>${icon('circle-check')}${type(ui.success)}</h3>
        <p>${type(ui.confirmation)}</p>
        <button class="again" id="${key('again')}" type="button">${type(ui.again)}</button>
      </div>
    </div>`;

  const find = id => host.querySelector('#' + key(id));
  const form = host.querySelector('form');
  const submit = form.querySelector('button');
  const phone = find('phone');
  const fail = find('failure');
  const success = find('success');
  // A dedicated test URL can exercise retry without showing debug controls.
  if (new URLSearchParams(location.search).get('failure') === '1') form.dataset.failOnce = '1';
  const fields = [phone, find('policy'), find('consent')];
  let pending = false;
  let timer;

  function validate(field) {
    let error = '';
    if (field === phone) {
      const value = phone.value.trim();
      const digits = value.replace(/[\s()-]/g, '');
      const ok = /^([78]\d{10}|\+7\d{10}|\+[1-689]\d{7,14})$/.test(digits);
      if (!value) error = ui.missing;
      else if (!ok) error = ui.invalid;
    } else if (!field.checked) {
      error = field === find('policy') ? ui.uncheckedPolicy : ui.uncheckedConsent;
    }
    field.setAttribute('aria-invalid', String(Boolean(error)));
    host.querySelector('#' + field.id + 'Error').textContent = type(error);
    return !error;
  }

  fields.forEach(field => field.addEventListener('input', () => {
    if (field.hasAttribute('aria-invalid')) validate(field);
  }));
  function setPending(value) {
    pending = value;
    form.setAttribute('aria-busy', String(value));
    host.querySelectorAll('input,button').forEach(el => { el.disabled = value; });
    submit.innerHTML = (value && !ui.textControls ? icon('loader-circle') : '') + type(value ? ui.busy : ui.cta);
  }

  form.onsubmit = event => {
    event.preventDefault();
    if (pending || form.hidden) return;
    fail.textContent = '';
    const invalid = fields.filter(field => !validate(field));
    if (invalid.length) {
      invalid[0].focus();
      return;
    }
    setPending(true);
    timer = window.setTimeout(() => {
      setPending(false);
      if (form.dataset.failOnce === '1') {
        delete form.dataset.failOnce;
        fail.textContent = type(ui.failed);
        submit.textContent = type(ui.retry);
        fail.focus();
        submit.scrollIntoView({block:'nearest'});
        return;
      }
      form.reset();
      form.hidden = true;
      success.hidden = false;
      success.focus();
    }, 850);
  };
  find('again').onclick = () => {
    fields.forEach(field => field.removeAttribute('aria-invalid'));
    success.hidden = true;
    form.hidden = false;
    phone.focus();
  };
  return () => clearTimeout(timer);
}

function bindDemoDialog(triggers, topic) {
  const dialog = document.createElement('dialog');
  dialog.id = 'demoDialog';
  dialog.setAttribute('aria-labelledby', 'modal-formTitle');
  dialog.innerHTML = `
    <div class="modal-body">
      <div class="modal-head">
        <h2 tabindex="-1" id="modal-formTitle" autofocus>${type(ui.cta)}</h2>
        <button type="button" class="dismiss" aria-label="Закрыть форму">${ui.textControls ? 'Закрыть' : icon('x')}</button>
      </div>
      <div class="modal-form"></div>
    </div>`;
  document.body.append(dialog);
  const close = dialog.querySelector('.dismiss');
  const host = dialog.querySelector('.modal-form');
  let cancel;
  let opener;
  for (const trigger of triggers) {
    trigger.setAttribute('aria-controls', dialog.id);
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.addEventListener('click', openDialog);
  }
  function openDialog(event) {
    if (dialog.open) return;
    opener = event.currentTarget;
    cancel?.();
    cancel = mountDemo(host, topic, 'modal-');
    document.documentElement.classList.toggle('reserve-scrollbar', innerWidth > document.documentElement.clientWidth);
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  close.onclick = () => dialog.close();
  let onBackdrop = false;
  dialog.onpointerdown = event => { onBackdrop = event.target === dialog; };
  dialog.onclick = event => {
    if (onBackdrop && event.target === dialog) dialog.close();
    onBackdrop = false;
  };
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    cancel?.();
    document.documentElement.classList.remove('reserve-scrollbar');
    host.replaceChildren();
    opener.focus({preventScroll:true});
  });
}
