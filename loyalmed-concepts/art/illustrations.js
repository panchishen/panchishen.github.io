'use strict';

// Optical crops in a 200 × 200 coordinate space. Each source is a 2 × 2 sheet.
// The same image is reused at every size and is separate from Lucide controls.
const neonArt = (() => {
  const regions = {
    reminders:             ['core',            8,   5, 85],
    reviews:               ['core',          106,   7, 85],
    bonuses:               ['core',            8, 105, 85],
    bot:                   ['core',          105, 104, 85],
    referrals:             ['solutions',      10,   7, 85],
    account:               ['solutions',     105,   5, 85],
    staff:                 ['solutions',       8, 102, 86],
    campaigns:             ['solutions',     104, 102, 87],
    hospital:              ['communication',  10,   6, 86],
    'message-square-text': ['communication', 106,   7, 85],
    'credit-card':         ['communication',   9, 104, 86],
    'map-pinned':          ['communication', 104, 103, 85],
    alert:                 ['visit',           8,   5, 85],
    hourglass:             ['visit',         106,   8, 84],
    'file-check-2':        ['visit',          11, 104, 85],
    plans:                 ['visit',         104, 103, 85]
  };
  // Remove the studio floor colour in sRGB. Alpha falls to zero near navy
  // so the glass also works inside isolated layers (animated cards and menu).
  const library = document.createElementNS('http://www.w3.org/2000/svg','svg');
  library.setAttribute('width','0');
  library.setAttribute('height','0');
  library.setAttribute('aria-hidden','true');
  library.setAttribute('class','art-library');
  const sheets = new Set(Object.values(regions).map(([sheet]) => sheet));
  library.innerHTML = `<defs>
    <filter id="glass-light" color-interpolation-filters="sRGB" x="0%" y="0%" width="100%" height="100%">
      <feColorMatrix type="matrix" values="
        1.12  0    0    0  -.06
        0     1.17 0    0  -.06
        0     0    1.26 0  -.17
        0     1.3  3    0  -.54"/>
    </filter>
    ${[...sheets].map(sheet =>
      `<image id="glass-${sheet}" href="art/glass/${sheet}.webp" width="200" height="200"/>`
    ).join('')}
  </defs>`;
  document.body.append(library);

  const names = Object.fromEntries(Object.entries(taskIcons).map(([id,name]) => [name,id]));
  return name => {
    const id = names[name] || name;
    const [sheet,x,y,size] = regions[id];
    return `<svg class="illustration" filter="url(#glass-light)" aria-hidden="true" focusable="false" data-art="${id}" viewBox="${x} ${y} ${size} ${size}">
      <use href="#glass-${sheet}"/>
    </svg>`;
  };
})();
