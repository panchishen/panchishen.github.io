'use strict';

const theme = document.documentElement.className;
const select = q => document.querySelector(q);
const pageId = document.body.dataset.page || 'reminders';
const isHome = pageId === 'home';
const current = isHome ? homepage : solutions[pageId];
const logo = '../research/media/logo.svg';
const mark = 'art/mark.svg';
const {route,link,siteNav,ids} = siteNavigation(pageId);

select('header').innerHTML = `
  <div class="wrap bar">
    <a class="brand" href="${route('home')}" aria-label="Главная LoyalMed"><img src="${logo}" width="148" height="38" alt="LoyalMed"></a>
    <button id="toggle" type="button" aria-expanded="false" aria-controls="nav" aria-label="Меню">
      Меню
    </button>
    <nav id="nav" aria-label="Основное меню">
      <details id="chooser">
        <summary>Решения</summary>
        <div class="menu">${ids.map(id =>
          `<a href="${route(id)}"${id === pageId ? ' aria-current="page"' : ''}>${type(solutions[id].title)}</a>`).join('')}</div>
      </details>
      ${siteNav}
    </nav>
    <button type="button" class="primary">${type(ui.cta)}</button>
  </div>`;
const toggle = select('#toggle');
const chooser = select('#chooser');
const narrow = matchMedia('(max-width: 1160px)');
const inlineHost = select('#demo .wrap');

function closeMenu() {
  if (toggle.getAttribute('aria-expanded') === 'true') {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = 'Меню';
    toggle.setAttribute('aria-label', 'Меню');
  }
  chooser.open = false;
}
toggle.onclick = () => {
  if (toggle.getAttribute('aria-expanded') === 'true') closeMenu();
  else {
    toggle.setAttribute('aria-expanded', 'true');
    toggle.textContent = 'Закрыть';
    toggle.setAttribute('aria-label', 'Закрыть меню');
    chooser.open = true;
  }
};
narrow.addEventListener('change', closeMenu);
document.addEventListener('click', event => {
  if (!event.target.closest('nav,#toggle') || event.target.closest('nav a')) closeMenu();
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('nav,#toggle')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (toggle.getAttribute('aria-expanded') === 'true') toggle.focus();
  else if (chooser.open) chooser.querySelector('summary').focus();
  closeMenu();
});


function cards(keys) {
  return `<div class="cards">${keys.map(id =>
  `<a href="${route(id)}">
    <div><h3>${type(solutions[id].title)}</h3><p>${type(solutions[id].short)}</p></div></a>`).join('')}</div>`;
}

if (isHome) renderHome();
else renderSolution();

if (!isHome) {
  select('#launch .wrap').innerHTML = `
    <div class="need"><h2>${type(ui.launch)}</h2><p class="lead">${type(current.detail)}</p></div>
    <div class="scheme" role="img" aria-label="LoyalMed связывает медицинскую информационную систему клиники и чат-бот пациента">
      <div><i>${illustrate('clinic')}</i>МИС</div><span>${icon('arrow-right-left')}</span>
      <img src="${mark}" alt="LoyalMed"><span>${icon('arrow-right-left')}</span>
      <div><i>${illustrate('chat')}</i>Чат‑бот</div>
    </div>
    <div class="conditions"><ol>${ui.conditions.map(([title,text],i) =>
      `<li><div class="key" aria-hidden="true">${illustrate(i ? 'chat':'clinic')}</div><div><h3>${type(title)}</h3><p>${type(text)}</p></div></li>`).join('')}</ol>
      ${link('integrations', pages.integrations[0])}</div>`;
}

bindDemoDialog([select('header .primary')], current.topic);
mountDemo(inlineHost, current.topic);
if (isHome) mountIntegrations(inlineHost);
document.querySelectorAll('a[href="#demo"]').forEach(button => button.addEventListener('click', () => {
  if (isHome) {
    if (inlineHost.querySelector('form').hidden) inlineHost.querySelector('#again').click();
    const source = button.closest('#systems,#pricing')?.id;
    inlineHost.querySelector('.invitation .lead').textContent = type(homepage.topics[source] || current.topic);
  }
  requestAnimationFrame(() => select('#formTitle').focus({preventScroll:true}));
}));
mountDemoGuide(inlineHost,isHome
  ? '<span class="guide-orb"></span>'
  : '<img src="art/mark.svg" width="108" height="108" alt="">');
select('#end').innerHTML = `
  <div class="columns">
    <div><a href="${route('home')}" aria-label="Главная LoyalMed"><img src="${logo}" width="136" height="35" alt="LoyalMed"></a>
      <a href="${links.email}">info@loyalmed.ru</a></div>
    <div><strong>Решения</strong>${ids.map(id => link(id)).join('')}</div>
    <div><strong>LoyalMed</strong>${link('home')}${siteNav}
      ${external('docs','Документация')}${external('blog','Блог')}</div>
  </div>
  <div class="legal"><span>${type(ui.company)} · ${type(ui.tax)}</span>
    ${external('policy','Политика обработки персональных данных')}${external('consent','Согласие на обработку персональных данных')}
    <span class="credit">Разработка сайта — ${external('agency','«Алькон»')}</span>
  </div>
`;

if (new URLSearchParams(location.search).get('demo') === '1') select('header .primary').click();

pageMotion.observe();
