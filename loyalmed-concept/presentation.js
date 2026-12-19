'use strict';
// Preserve both existing presentation bookmarks. Each gallery owns its current view,
// keyboard navigation, zoom and focus return through the research viewer.
{
  const tabs = [...document.querySelectorAll('.pages a')];
  const panels = [...document.querySelectorAll('#variants article')];
  function selectPage(){
    const tab = tabs.find(a=>a.hash===location.hash);
    if(!tab) return;
    for(const a of tabs){
      if(a===tab) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    }
    for(const panel of panels) panel.hidden = panel.id!==tab.getAttribute('aria-controls');
  }
  window.addEventListener('hashchange',selectPage);
  selectPage();
}
pageMotion.observe();
