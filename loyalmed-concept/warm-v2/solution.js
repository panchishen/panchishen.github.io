'use strict';

function renderSolution() {
  select('#intro').innerHTML = `
    <p class="eyebrow">${illustrate('hospital')}${type(ui.audience)}</p>
    <h1>${type(current.title).replace('и напоминания','<em>и напоминания</em>')}</h1>
    <p class="lead">${type(current.lead)}</p>
    <div class="actions">
      <a class="primary" href="#demo">${type(ui.cta)}</a>
      ${external('bot',ui.bot)}
    </div>`;
  example(select('#scene'));

  function graphic(i) {
    const [image,time] = [['calendar-check',visit.time],['message-square-text',''],['clock-3','8:30']][i];
    return `<div aria-hidden="true" class="motif">${illustrate(image)}${time?'<strong>'+time+'</strong>':''}</div>`;
  }
  const step = ([title, copy], i) => `<li>${graphic(i)}<div class="copy">
    <h3>${type(title)}</h3><p>${type(copy)}</p></div></li>`;
  select('#messages .wrap').innerHTML = `<h2>${type(current.how).replace('в '+visit.time,'<em>в '+visit.time+'</em>')}</h2>
    <ol>${current.steps.map(step).join('')}</ol>`;

  select('#faq').innerHTML = `<h2>${type(faqTitle)}</h2>
    <div>${faqFor(pageId).map(([question, answer])=>`
      <details>
        <summary><span>${type(question)}</span><span class="disclosure" aria-hidden="true"><span>Показать</span><span>Скрыть</span></span></summary>
        <p>${type(answer)}</p>
      </details>`).join('')}</div>`;
  select('#related').innerHTML = `<h2>${type(current.more)}</h2>
    ${cards(current.related)}`;
}
