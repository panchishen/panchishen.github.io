'use strict';

function siteNavigation(pageId) {
  const pageFiles = { home: 'home.html', reminders: 'reminders.html' };
  const guide = 'sections.html?from=' + pageId;
  const route = id => id === pageId ? '#top' : pageFiles[id] || guide+'#'+id;
  const link = (id, name=pages[id][0]) =>
    `<a href="${route(id)}"${id===pageId ? ' aria-current="page"' : ''}>${type(name)}</a>`;
  const sectionLink = (id,name) =>
    `<a href="${pageId==='home' ? '' : route('home')}#${id}">${type(name)}</a>`;
  const siteNav = link('integrations') + sectionLink('pricing','Стоимость') +
    sectionLink('voices','Отзывы клиник') + link('about') + link('contacts');
  return {route,link,siteNav,pageFiles,ids:Object.keys(solutions)};
}

function guideNavigation(content) {
  const from = new URLSearchParams(location.search).get('from');
  const back = from === 'reminders' ? 'reminders.html' : 'home.html';
  document.querySelector('.bar .primary').href = back;
  const routes = {'#form':'home.html#demo','#reminders':'reminders.html','#home':'home.html'};
  for (const link of content.querySelectorAll('.copy a[href]')) {
    const target = routes[link.getAttribute('href')];
    if (target) link.setAttribute('href',target);
  }
}
