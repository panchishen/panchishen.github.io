'use strict';

// These helpers render local previews. External media opens only on an explicit link.
function renderHome() {
  const demoLink = (text, style) => `<a href="#demo" class="${style}">${type(text)} ${icon('arrow-down')}</a>`;
  select('#intro').innerHTML = `
    <h1>${type(homepage.title).replace('для частных клиник','<em>для частных клиник</em>')}</h1>
    <p class="lead">${type(homepage.lead)}</p>
    <div class="actions">
      ${demoLink(ui.cta,'primary')}
      <a href="#choices">${type(homepage.chooseLink)} ${icon('arrow-down')}</a>
    </div>`;
  renderNetwork();
  // Match the five places named in the copy to existing points of the SVG (1080 × 576.1).
  const towns=[
    ['petersburg','Санкт-Петербург',162.3,281.4],
    ['moscow','Москва',220.7,344.5],
    ['ekaterinburg','Екатеринбург',404.7,330.4],
    ['krasnoyarsk','Красноярск',663.1,341.5],
    ['vladivostok','Владивосток',975.3,502]
  ];
  const logo = ([file, name]) =>
    `<li><img width="132" height="132" alt="${type(name)}" src="structure/media/clients/client-${file}"></li>`;
  const thumbnail = (id, duration) => `<span class="poster">
    <img src="structure/media/clips/${id}.jpg" width="640" height="360" alt="">
    <span class="play">${icon('play')}</span>
    <span class="duration">${duration}</span>
  </span>`;
  const speaker = ([id, duration, name, job, city]) => `
    <a class="clip" href="${videoUrl(id)}" target="_blank" rel="noopener noreferrer">
      ${thumbnail(id,duration)}
      <h3>${type(name)}</h3>
      <p>${type(job)}</p><span class="city">${icon('map-pin')}${type(city)}</span>
      <span class="watch">Смотреть на Vimeo ${icon('arrow-up-right')}</span>
    </a>`;
  const systemsLogos = systems.logos.map(([file, label], index) => `
    <li><img width="144" height="44" src="structure/media/integrations/${file}" alt="${index < 2 ? label : ''}">
      ${index < 2 ? '' : `<span>${label}</span>`}</li>`).join('');
  const profiles = founders.map(([file, name, description]) => `
    <article><img src="structure/media/company/${file}.jpg" width="373" height="560" alt="${type(name)}">
      <div><h3>${type(name)}</h3><p>${type(description)}</p></div></article>`);
  const documents = records.map(([file, title, number, action]) => `
    <a href="structure/media/company/${file}" target="_blank" rel="noopener noreferrer">
      <img src="structure/media/company/${file}" width="130" height="104" alt="">
      <div><h3>${type(title)}</h3><p>${type(number)}</p>
      <span class="watch">${type(action)} ${icon('arrow-up-right')}</span></div>
    </a>`);
  const priceItem = (label, amount) => `<div><dt>${type(label)}</dt><dd>${amount}</dd></div>`;

  select('#choices').innerHTML = `<h2 id="choicesTitle">${type(homepage.gate)}</h2>
    <div class="task-links">${ids.map(id => `
      <a href="${route(id)}">${illustrate(taskIcons[id])}<span>${type(taskLinks[id])}</span>${icon('arrow-right')}</a>`
    ).join('')}</div>`;

  select('#clients .wrap').innerHTML = `
    <h2>${type(homepage.clients)}</h2>
    <ul class="brands">${clients.slice(0,6).map(logo).join('')}</ul>
    <ul class="brands" id="more-clients" hidden>${clients.slice(6).map(logo).join('')}</ul>
    <div class="geography split">
      <div><h3>${type(homepage.geo)}</h3>
        <p>${type(homepage.cities)}</p>
        <div class="map-link">${external('map',homepage.addresses)}</div>
        <a class="voices-link" href="#voices">Посмотреть видеоотзывы ${icon('arrow-down')}</a>
      </div>
      <a class="map" href="${links.map}" target="_blank" rel="noopener noreferrer">
        <span class="atlas">
          <img src="art/geography.svg#${theme}" width="1080" height="576" alt="Адреса клиник на карте LoyalMed. Открыть в Яндекс Картах">
          <span class="map-overlay" aria-hidden="true">
            <span class="sweep"></span>
            ${towns.map(([id,name])=>`<span class="landmark ${id}"><i class="stem"></i>
              <i class="beacon"></i><span class="town">${name}</span></span>`).join('')}
          </span>
        </span>
      </a>
    </div>`;

  for(const [id,,x,y] of towns){
    const spot=select('.landmark.'+id);
    spot.style.setProperty('--x',100*x/1080+'%');
    spot.style.setProperty('--y',100*y/576.1+'%');
    // Start the pin just before the moving band reaches the underlying dot.
    spot.style.setProperty('--wake',Math.round(300+x*1.41)+'ms');
  }

  select('#process').innerHTML = `<h2>${type(homepage.process)}</h2>
    <div class="timeline">${visitSteps.map(([title,copy],i) =>
      `<div><i aria-hidden="true">${theme==='blue' ? '0'+(i+1) : illustrate(['calendar-check','star','gift'][i])}</i><h3>${type(title)}</h3><p>${type(copy)}</p></div>`).join('')}</div>`;
  const video = select('.presentation');
  video.href = videoUrl(presentation.id);
  video.innerHTML = `
      <img src="structure/media/clips/${presentation.id}.jpg" width="640" height="360" alt="">
      <span>${icon('circle-play')}${type(homepage.video)} · ${presentation.duration} ${icon('arrow-up-right')}</span>`;
  select('#tasks .wrap').innerHTML = `<h2>${type(homepage.tasks)}</h2>${cards(ids)}`;
  select('#try').innerHTML = `
    <div><h2>${type(homepage.tryBot)}</h2>
      <p class="lead">${type(homepage.botLead)}</p>
      <p>${type(homepage.tryText)}</p>
      <a class="bot-link" href="${links.bot}" target="_blank" rel="noopener noreferrer">${type(ui.bot)} ${icon('arrow-up-right')}</a>
    </div>
    <div class="devices">
      <img class="bot-image" width="1680" height="1187" src="structure/media/bot.png" alt="Чат-бот LoyalMed в MAX, VK и Telegram">
    </div>`;
  select('#systems').innerHTML = `
    <h3>${type(systems.heading)}</h3>
    <ul class="system-logos">${systemsLogos}</ul>
    <div class="split">
      <div><h4>${type(systems.otherTitle)}</h4><p>${type(systems.others.join(', '))}</p></div>
      <div><p>${type(systems.terms)}</p>${demoLink(systems.cta,'underlined')}</div>
    </div>`;
  select('#pricing').innerHTML = `
    <div><h2>${type(pricing.title)}</h2><p class="lead">${type(pricing.basis)}</p></div>
    <div class="quote"><dl>${priceItem(pricing.setup,pricing.setupValue)}${priceItem(pricing.fee,pricing.feeValue)}</dl>
      <p>${type(pricing.request)}</p>${demoLink(pricing.cta,'primary')}</div>`;

  select('#voices .wrap').innerHTML = `
    <h2>${type(homepage.voices)}</h2>
    <div class="clips">${testimonials.slice(0,3).map(speaker).join('')}</div>
    <div class="clips" id="more-voices" hidden>${testimonials.slice(3).map(speaker).join('')}</div>`;

  select('#company').innerHTML = `
    <h2>${type(homepage.company)}</h2>
    <div class="people">${profiles.join('')}</div>
    <h3 class="doc-label">${illustrate('file-check-2')}${type(homepage.documents)}</h3>
    <div class="records">${documents.join('')}</div>
    <div class="company-links">${link('about',homepage.about,true)}${external('docs','Техническая документация')}</div>`;
  select('#plans').innerHTML = `<h2>${illustrate(theme==='neon'?'plans':'calendar-check')}${type(homepage.plans)}</h2><p>${type(homepage.future)}</p>`;
  setupHomeLists();
}
