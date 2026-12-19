const menu = document.querySelector('nav details');
const dialog = document.querySelector('dialog');
const stage = dialog.querySelector('.stage');
const picture = document.createElement('img');
const zoom = dialog.querySelector('.zoom');
const closeButton = dialog.querySelector('.close');
let step;

function setZoom(large) {
  stage.classList.toggle('large', large);
  stage.scrollTo(0, 0);
  zoom.setAttribute('aria-pressed', String(large));
  zoom.textContent = large ? 'Вписать' : 'Увеличить';
}

function showPicture(group, figure) {
  const img = figure.querySelector('img');
  dialog.querySelector('strong').textContent = group.getAttribute('aria-label') + ' · ' + figure.dataset.label;
  const caption = figure.querySelector('figcaption').cloneNode(true);
  dialog.querySelector('.controls div').replaceChildren(...caption.childNodes);
  picture.alt = img.alt;
  picture.src = img.src;
  if (!picture.isConnected) stage.append(picture);
  setZoom(false);
}

document.querySelectorAll('.gallery').forEach(group => {
  const figures = [...group.querySelectorAll('figure')];
  const buttons = [];
  let active = 0;
  function select(index) {
    active = (index + figures.length) % figures.length;
    figures.forEach((figure, i) => {
      figure.hidden = active !== i;
      buttons[i].setAttribute('aria-pressed', String(i === active));
    });
    if (dialog.open) showPicture(group, figures[active]);
  }
  figures.forEach((figure, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = figure.dataset.label;
    button.addEventListener('click', () => select(index));
    group.querySelector('.tabs').append(button);
    buttons.push(button);
    figure.querySelector('.screen').addEventListener('click', event => {
      if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      step = direction => select(active + direction);
      showPicture(group, figure);
      dialog.addEventListener('close', () => {
        figures[active].querySelector('.screen').focus({preventScroll: true});
      }, {once: true});
      dialog.showModal();
      closeButton.focus();
    });
  });
  select(0);
});

zoom.addEventListener('click', () => setZoom(!stage.classList.contains('large')));
closeButton.addEventListener('click', () => dialog.close());
dialog.querySelector('.prev').addEventListener('click', () => step(-1));
dialog.querySelector('.next').addEventListener('click', () => step(1));
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('keydown', event => {
  if (stage.classList.contains('large')) return;
  if (event.key === 'ArrowLeft') step(-1);
  if (event.key === 'ArrowRight') step(1);
});

document.addEventListener('click', event => {
  if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false;
});
document.addEventListener('focusin', event => {
  if (!menu.contains(event.target)) menu.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});
