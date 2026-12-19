'use strict';

// Keep keyboard travel instant, even when a mouse happens to rest over a control.
{
  const root = document.documentElement;
  const usePointer = () => root.removeAttribute('data-keyboard');
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (['Tab','Enter',' ','Escape','ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(event.key)) {
      root.setAttribute('data-keyboard','');
      document.addEventListener('pointermove', usePointer, {once:true});
    }
  },true);
  document.addEventListener('pointerdown', usePointer,true);
}
