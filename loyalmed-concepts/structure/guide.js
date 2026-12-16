'use strict';
const groups = [['Решения',Object.keys(solutions).filter(id=>id!=='reminders')],['LoyalMed',mainNav]];
function ref(id) { return '<a href="#'+id+'">'+type(pages[id][0])+'</a>'; }
const sections = document.querySelector('#sections');
const opener = document.querySelector('#open');
const content = document.querySelector('#content');
const order = groups.flatMap(([,ids]) => ids);

sections.innerHTML = groups.map(([caption,ids]) =>
  '<section><h2>' + type(caption) + '</h2>' + ids.map(id => ref(id)).join('') + '</section>').join('');
function closeIndex() {
  opener.setAttribute('aria-expanded','false');
}
opener.onclick = () => opener.setAttribute('aria-expanded', String(opener.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && opener.getAttribute('aria-expanded') === 'true') {
    closeIndex();
    opener.focus();
  }
});
document.addEventListener('click', event => {
  if (!event.target.closest('#open')) closeIndex();
  const link = event.target.closest('a[href^="#"]');
  if (link && (link.hash === '#content' || link.hash === location.hash)) {
    event.preventDefault();
    content.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('#open,#sections')) closeIndex();
});

function render(event){
  const hash = location.hash.slice(1);
  const id = order.includes(hash) ? hash : 'integrations';
  const title = type(pages[id][0]);
  document.title = title+' · LoyalMed';
  closeIndex();
  sections.querySelector('[aria-current]')?.removeAttribute('aria-current');
  const current = sections.querySelector('a[href="#' + id + '"]');
  current.setAttribute('aria-current','page');

  content.innerHTML = '<div class="overline"><a href="../index.html#homes">Все концепты</a> / Схема страницы</div><h1>'+title+'</h1>';
  content.append(document.getElementById('text-'+id).content.cloneNode(true));
  guideNavigation(content);
  for (const a of content.querySelectorAll('a')) {
    if (/[→↑←↓↗]/.test(a.textContent)) {
      a.innerHTML = a.innerHTML.replaceAll('→', icon('arrow-right')).replaceAll('↑', icon('arrow-up')).replaceAll('←', icon('arrow-left'))
        .replaceAll('↓', icon('arrow-down')).replaceAll('↗', icon('arrow-up-right'));
    }
  }
  if (event) content.focus({preventScroll:true});
  window.scrollTo(0,0);
  if (current.offsetTop + current.offsetHeight > sections.scrollTop + sections.clientHeight ||
      current.offsetTop < sections.scrollTop) sections.scrollTop = Math.max(0,current.offsetTop - 48);
}
window.addEventListener('hashchange',render);
render();
