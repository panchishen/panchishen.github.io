'use strict';

const theme = document.documentElement.className;
const illustrate = theme === 'neon' ? neonArt : icon;
const select = q => document.querySelector(q);
const pageId = document.body.dataset.page || 'reminders';
const isHome = pageId === 'home';
const current = isHome ? homepage : solutions[pageId];
const logo = theme === 'neon' ? 'art/white.svg' : 'research/media/logo.svg';
const mark = theme === 'neon' ? 'art/symbol.svg' : 'art/mark.svg';
const {route,link,siteNav,ids} = siteNavigation(pageId,theme);

select('header').innerHTML = `
  <div class="wrap bar">
    <a class="brand" href="${route('home')}" aria-label="Главная LoyalMed"><img src="${logo}" width="148" height="38" alt="LoyalMed"></a>
    <button id="toggle" type="button" aria-expanded="false" aria-controls="nav" aria-label="Меню">
      ${icon('menu')}${icon('x')}
    </button>
    <nav id="nav" aria-label="Основное меню">
      <details id="chooser">
        <summary>Решения${icon('chevron-down')}</summary>
        <div class="menu">${ids.map(id =>
          `<a href="${route(id)}"${id === pageId ? ' aria-current="page"' : ''}>${illustrate(taskIcons[id])}${type(solutions[id].title)}</a>`).join('')}</div>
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
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Меню');
  chooser.open = false;
}
toggle.onclick = () => {
  if (toggle.getAttribute('aria-expanded') === 'true') closeMenu();
  else {
    toggle.setAttribute('aria-expanded', 'true');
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


document.querySelectorAll('.review a:first-child').forEach(el => el.insertAdjacentHTML('afterbegin',icon('arrow-left')));
function cards(keys) {
  return `<div class="cards">${keys.map(id =>
  `<a href="${route(id)}"><span class="task-icon">${illustrate(taskIcons[id])}</span>
    <div><h3>${type(solutions[id].title)}</h3><p>${type(solutions[id].short)}</p></div>
    ${icon('arrow-up-right')}</a>`).join('')}</div>`;
}

if (isHome) renderHome();
else renderSolution();

select('#launch .wrap').innerHTML = `
  <div class="need"><h2>${type(ui.launch)}</h2><p class="lead">${type(current.detail)}</p></div>
  <div class="scheme" role="img" aria-label="LoyalMed связывает медицинскую информационную систему клиники и чат-бот пациента">
    <div><i>${illustrate('hospital')}</i>МИС</div><span>${icon('arrow-right-left')}</span>
    <img src="${mark}" alt="LoyalMed"><span>${icon('arrow-right-left')}</span>
    <div><i>${illustrate('bot')}</i>Чат‑бот</div>
  </div>
  <div class="conditions"><ol>${ui.conditions.map(([title,text],i) =>
    `<li><div class="key" aria-hidden="true">${theme === 'warm' ? icon(i ? 'bot':'hospital') : '0' + (i+1)}</div><div><h3>${type(title)}</h3><p>${type(text)}</p></div></li>`).join('')}</ol>
    ${link('integrations', pages.integrations[0], true)}</div>`;

bindDemoDialog([select('header .primary')], current.topic);
mountDemo(inlineHost, current.topic);
document.querySelectorAll('a[href="#demo"]').forEach(button => button.addEventListener('click', () =>
  requestAnimationFrame(() => select('#formTitle').focus({preventScroll:true}))));
if (theme === 'warm') select('#demo .invitation').insertAdjacentHTML('beforeend','<img src="art/clinic.svg" alt="">');
if (theme === 'neon') select('#demo .invitation').insertAdjacentHTML('afterbegin',lightField().replaceAll('rays','form-rays'));
if (theme === 'blue') select('#demo .invitation').insertAdjacentHTML('beforeend',
  '<div class="video-art" aria-hidden="true"><i>'+icon('video')+'</i><i>'+illustrate('message-square-text')+'</i></div>');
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
  </div>
`;

if (new URLSearchParams(location.search).get('demo') === '1') select('header .primary').click();

pageMotion.observe();
