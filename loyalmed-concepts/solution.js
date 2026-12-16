'use strict';

function renderSolution() {
  select('#intro').innerHTML = `
    <p class="eyebrow">${illustrate('hospital')}${type(ui.audience)}</p>
    <h1>${type(current.title).replace('и напоминания','<em>и напоминания</em>')}</h1>
    <p class="lead">${type('Пациент подтверждает визит в чат-боте. Администратор видит ответ в расписании, если система клиники меняет статус автоматически.')}</p>
    <div class="actions">
      <a class="primary" href="#demo">${type(ui.cta)} ${icon('arrow-down')}</a>
      ${external('bot',ui.bot)}
    </div>`;
  example(select('#scene'));

  function graphic(i) {
    if (theme === 'neon') {
      const time = [visit.time, '', '8:30'][i];
      const picture = illustrate(['reminders', 'alert', 'hourglass'][i]);
      return `<div aria-hidden="true" class="motif"><div>${picture}</div>${time ? '<strong>'+time+'</strong>' : ''}</div>`;
    }
    const motifs = [
      '<div class="date-card">' + icon('calendar-check') + '<strong>10:30</strong></div>',
      '<div class="notification">' + icon('message-square-text') + '<i>' + icon('check') + '</i></div>',
      '<div class="clock"><i></i><b></b></div><strong>8:30</strong>'
    ];
    return `<div aria-hidden="true" class="motif">${motifs[i]}</div>`;
  }
  const step = ([title, copy], i) => `<li>${graphic(i)}<div class="copy">
    <h3>${type(title)}</h3><p>${type(copy)}</p></div></li>`;
  select('#messages .wrap').innerHTML = `<h2>${type(current.how).replace('в '+visit.time,'<em>в '+visit.time+'</em>')}</h2>
    <ol>${current.steps.map(step).join('')}</ol>`;

  select('#faq').innerHTML = `<h2>${type(faqTitle)}</h2>
    <div>${faqFor(pageId).map(([question, answer])=>`
      <details>
        <summary><span>${type(question)}</span>${icon('plus')}${icon('minus')}</summary>
        <p>${type(answer)}</p>
      </details>`).join('')}</div>`;
  select('#related').innerHTML = `<h2>${type(current.more)}</h2>
    ${cards(current.related)}`;
}
