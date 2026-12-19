'use strict';

function setupHeaderScroll() {
  const header = select('.mast');
  const root = document.documentElement;
  const hideAfter = 16;
  const revealAfter = 6;
  let pivot = scrollY;

  function showHeader() {
    pivot = scrollY;
    header.classList.remove('is-retracted');
  }

  function onScroll() {
    // Ignore elastic overscroll. Track distance from the last turn, even on a slow touchpad.
    const y = Math.max(0, Math.min(scrollY, root.scrollHeight - root.clientHeight));
    if (header.classList.contains('is-retracted')) {
      pivot = Math.max(pivot, y);
      if (y <= header.offsetHeight || pivot - y >= revealAfter) showHeader();
      return;
    }

    pivot = Math.min(pivot, y);
    if (y <= header.offsetHeight || y - pivot < hideAfter) return;
    pivot = y;
    const usingNav = root.hasAttribute('data-keyboard') && header.contains(document.activeElement);
    if (usingNav || chooser.open || toggle.getAttribute('aria-expanded') === 'true' || select('dialog[open]')) return;
    header.classList.add('is-retracted');
  }

  header.addEventListener('focusin', showHeader);
  // A wheel gesture can follow Escape without any pointer movement.
  window.addEventListener('wheel', () => root.removeAttribute('data-keyboard'), {passive:true});
  document.addEventListener('click', event => {
    // Repeating the current anchor scrolls again without firing hashchange.
    const link = event.target.closest('a[href^="#"]');
    if (link && link.hash === location.hash) requestAnimationFrame(showHeader);
  });
  window.addEventListener('pageshow', showHeader);
  window.addEventListener('hashchange', showHeader);
  window.addEventListener('scroll', onScroll, {passive:true});
}

// These helpers render local previews. External media opens only on an explicit link.
function renderHome() {
  setupHeaderScroll();
  const demoLink = (text, style) => `<a href="#demo" class="${style}">${type(text)}</a>`;
  select('#intro').innerHTML = `
    <h1>${type(homepage.title).replace('для частных клиник','<em>для частных клиник</em>')}</h1>
    <p class="lead">${type(homepage.lead)}</p>
    <div class="actions">
      ${demoLink(ui.cta,'primary')}
      <a href="#tasks">${type(homepage.chooseLink)}</a>
    </div>`;
  mountFilm(select('#showcase'),'hero','Пациент подтверждает визит на 10:30 в чате. После приёма бот просит оценить визит, а после оплаты сообщает о начислении баллов.');
  renderFeatures();
  const speaker = ([id, duration, name, job, city, photo, scene], i) => `
    <a class="clip" href="${videoUrl(id)}" target="_blank" rel="noopener noreferrer"
       aria-label="${type('Смотреть видео на Vimeo. '+name+'. '+job+', '+city+'. '+duration)}">
      <span class="poster" data-photo="${photo}">
        <img src="art/voices/${photo}.webp" loading="${i<3?'eager':'lazy'}" fetchpriority="low" decoding="async" alt="${scene || ''}">
      </span>
      <div class="speaker">
        <h3>${type(name)}</h3>
        <p>${type(job)}</p><span class="city">${type(city)}</span>
      </div>
      <span class="play"><span class="start-video">${icon('play')}Смотреть видео</span><span class="duration">${duration}</span></span>
    </a>`;
  const profiles = founders.map(([file, name, description]) => `
    <article><img src="../structure/media/company/${file}.jpg" width="373" height="560" alt="${type(name)}">
      <div><h3>${type(name)}</h3><p>${type(description)}</p></div></article>`);
  const documents = records.map(([file, title, number, action]) => `
    <a href="../structure/media/company/${file}" target="_blank" rel="noopener noreferrer">
      <img src="../structure/media/company/${file}" width="130" height="104" alt="">
      <div><h4>${type(title)}</h4><p>${type(number)}</p>
      <span class="watch">${type(action)} ${icon('arrow-up-right')}</span></div>
    </a>`);
  const priceItem = (label, amount) => `<div><dt>${type(label)}</dt><dd>${amount}</dd></div>`;

  mountClientDirectory(select('#clients .wrap'),{initial:new URLSearchParams(location.search).get('clients')});

  select('#process').textContent=type(homepage.process);
  mountJourney(select('#journey'));
  mountPatientChat(select('#try'),select('#journey'));
  select('#pricing').innerHTML = `
    <h2>${type(pricing.title)}</h2>
    <div class="quote">
      <dl>${priceItem(pricing.setup,pricing.setupValue)}${priceItem(pricing.fee,pricing.feeValue)}</dl>
      <p>${type(pricing.extra)}</p>
    </div>
    <div class="consult">
      <p class="lead">${type(pricing.request)}</p>
      ${demoLink(pricing.cta,'primary')}
    </div>`;

  const reviews = testimonials.map(speaker);
  select('#voices .wrap').innerHTML = `
    <h2>${type(homepage.voices)}</h2>
    <div class="clips featured">${reviews.slice(0,3).join('')}</div>
    <div class="clips" id="more-voices" hidden>${reviews.slice(3).join('')}</div>`;

  select('#company').innerHTML = `
    <div class="company-heading">
      <h2>${type(homepage.company)}</h2>
      <div class="company-links">${link('about',homepage.about)}</div>
    </div>
    <div class="people">${profiles.join('')}</div>
    <div class="company-heading doc-label">
      <h3>${type(homepage.documents)}</h3>
      <div class="technical">${external('docs','Техническая документация')}</div>
    </div>
    <div class="records">${documents.join('')}</div>`;
  select('#plans').innerHTML = `<h2>${illustrate('calendar-check')}${type(homepage.plans)}</h2><p>${type(homepage.future)}</p>`;
  setupHomeLists();
  select('#voices .expand').addEventListener('click',()=>{
    for (const img of document.querySelectorAll('#more-voices img')) img.loading = 'eager';
  },{once:true});
}
