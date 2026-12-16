'use strict';

// Both the wireframes and the six concept pages use the same site map.
// Only home and reminders have full layouts. Keep the current edition on every detour.
function siteNavigation(pageId, theme, annotated=false) {
  const pageFiles = theme
    ? { home: theme+'-home.html', reminders: theme+'.html' }
    : { home: 'home.html', reminders: 'prototype.html' };
  const notes = annotated ? '?graphics=1' : '';
  const guide = theme ? 'structure/index.html?from='+pageFiles[pageId].slice(0,-5) : 'index.html'+notes;
  const route = id => id===pageId ? '#top' : pageFiles[id] ? pageFiles[id]+notes : guide+'#'+id;
  const link = (id, name=pages[id][0], arrow=false) =>
    `<a href="${route(id)}"${id===pageId ? ' aria-current="page"' : ''}>${type(name)}${arrow ? ' '+icon('arrow-right') : ''}</a>`;
  const sectionLink = (id,name) =>
    `<a href="${pageId==='home' ? '' : route('home')}#${id}">${type(name)}</a>`;
  const siteNav = link('integrations') + sectionLink('pricing','Стоимость') +
    sectionLink('voices','Отзывы клиник') + link('about') + link('contacts');
  return {route,link,siteNav,pageFiles,ids:Object.keys(solutions)};
}

// The guide has its own table of contents. Its logo always returns to the matching homepage.
// Preserve links explicitly labelled as wireframes and the guide's explanatory cross-references.
function guideNavigation(content) {
  const params = new URLSearchParams(location.search);
  const from = /^(blue|warm|neon)(?:-home)?$/.test(params.get('from')) ? params.get('from') : 'blue-home';
  const theme = /^(blue|warm|neon)(?:-home)?$/.exec(from)?.[1];
  const notes = !theme && params.get('graphics')==='1' ? '?graphics=1' : '';
  const home = theme ? '../'+theme+'-home.html' : 'home.html'+notes;
  const solution = theme ? '../'+theme+'.html' : 'prototype.html'+notes;
  const brand = document.querySelector('.bar .brand');
  const back = document.querySelector('.bar .primary');
  brand.setAttribute('href',home);
  if (theme) {
    back.href = '../'+from+'.html';
    back.textContent = 'К концепту';
  } else back.setAttribute('href',home);
  for (const a of content.querySelectorAll('a')) {
    const href=a.getAttribute('href');
    if (href.startsWith('home.html#')) a.setAttribute('href',home+a.hash);
    if (href.startsWith('prototype.html#')) a.setAttribute('href',solution+a.hash);
    if (href==='home.html?demo=1' && theme) a.setAttribute('href',home+'?demo=1');
    // Keep navigation inside the guide separate from visitor-facing actions.
    if (!a.closest('.copy')) continue;
    if (href==='#form') a.setAttribute('href',(location.hash==='#reminders' ? solution : home)+'#demo');
    if (theme && href==='#reminders') a.setAttribute('href',solution);
    if (theme && href==='#home') a.setAttribute('href',home);
  }
}
