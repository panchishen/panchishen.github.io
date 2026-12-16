'use strict';
{
  const panel=document.querySelector('#panel');
  const homePanel=panel.cloneNode(true);
  const solutionPanel=document.querySelector('#solution-panel').content;
  function compare(home){
    const target=home?'#homes':'#compare';
    document.querySelectorAll('.pages a').forEach(a=>{
      if(a.hash===target)a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    const copy=(home?homePanel:solutionPanel).cloneNode(true);
    panel.replaceChildren(...copy.childNodes);
    bindViews();
  }
  function bindViews() {
    const variants = document.querySelector('#variants');
    const views = [...document.querySelectorAll('.views button')];
    const frames = [...variants.querySelectorAll('.frame')];
    let view = views[0];
    views.forEach(button => button.onclick = () => {
      view = button;
      views.forEach(el => el.setAttribute('aria-pressed',el===button));
      variants.dataset.view = button.dataset.view;
      frames.forEach(frame => {
        const item = frame.closest('article');
        const img = frame.querySelector('img');
        img.alt = item.querySelector('h3').innerText + ' · ' + view.innerText;
        img.src = 'preview/' + item.dataset.name + button.dataset.view + '.jpg';
      });
    });
    // Reuse the keyboard-accessible viewer from the research.
    frames.forEach((frame, start) => frame.onclick = () => {
      let i = start;
      const display = index => {
        i=(index+frames.length)%frames.length;
        const item=frames[i].closest('article');
        const img=frames[i].querySelector('img');
        dialog.querySelector('strong').textContent=img.alt;
        dialog.querySelector('.controls div').textContent=item.querySelector('p').textContent;
        picture.alt=img.alt;
        picture.src=img.src;
        if(!picture.isConnected)stage.append(picture);
        setZoom(false);
      };
      display(i);
      step=direction=>display(i+direction);
      dialog.addEventListener('close',()=>frames[i].focus({preventScroll:true}),{once:true});
      dialog.showModal();
      closeButton.focus();
    });
  }
  function showPanel(){
    if (!panel.dataset.bound || ['#homes','#compare'].includes(location.hash)) {
      compare(location.hash!=='#compare');
      panel.dataset.bound='true';
    }
  }
  window.addEventListener('hashchange',showPanel);
  showPanel();
}

pageMotion.observe();
