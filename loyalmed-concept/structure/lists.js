'use strict';

// Keep each control after its list in the visual, reading and keyboard order.
function setupHomeLists() {
  function connect(id, show, hide) {
    const list = document.getElementById(id);
    if (!list) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'expand';
    button.setAttribute('aria-controls', id);
    button.setAttribute('aria-expanded', 'false');
    button.innerHTML = `<span>${type(show)}</span><span hidden>${type(hide)}</span>${ui.textControls ? '' : icon('chevron-down')}`;
    const [more, less] = button.children;
    list.after(button);
    button.addEventListener('click', event => {
      const opening = list.hidden;
      const top = button.getBoundingClientRect().top;
      list.hidden = !opening;
      button.setAttribute('aria-expanded', String(opening));
      more.hidden = opening;
      less.hidden = !opening;

      // Reveal the first new row, even if the control was at the bottom of the screen.
      // When folding, keep the button where the visitor pressed it.
      const target = opening ? list : button;
      const minTop = document.querySelector('header').offsetHeight + 12;
      const maxTop = innerHeight - (opening ? Math.min(list.firstElementChild.offsetHeight, innerHeight / 2) : button.offsetHeight) - 16;
      const position = Math.max(minTop, Math.min(top, maxTop));
      window.scrollBy({top:target.getBoundingClientRect().top - position, behavior:'instant'});
      if (opening && event.detail === 0) {
        const first = list.querySelector('a') || list;
        if (first === list) list.tabIndex = -1;
        first.focus({preventScroll:true});
      }
    });
  }
  connect('more-clients', homepage.moreClients, homepage.lessClients);
  connect('more-voices', homepage.moreVoices, homepage.lessVoices);
}
