'use strict';

const { escapeHtml, resolveHref } = require('../components/html');
const { logoMark, icon } = require('../components/icons');
const button = require('../components/button');
const floorBadge = require('../components/floorBadge');
const doorPlate = require('../components/doorPlate');
const sectionHead = require('../components/sectionHead');
const emergencyNote = require('../components/emergencyNote');
const locationMap = require('../components/kroki');
const siteHeader = require('../components/header');
const siteFooter = require('../components/footer');
const pageLayout = require('../components/layout');
const { getPageSeo, buildClinicJsonLd } = require('../site.config');

function renderFloorPanel({ code, panel, t, basePath }) {
  const floorKey = code.toLowerCase();
  const roomsHtml = panel.rooms
    .map(
      (rm) => `<li class="floor-panel__room">
        <span class="floor-panel__room-code floor-${floorKey}">${escapeHtml(rm.room)}</span>
        <div class="floor-panel__room-info">
          <span class="floor-panel__room-name">${escapeHtml(rm.dept)}</span>
          <span class="floor-panel__room-detail">${escapeHtml(rm.detail)}</span>
        </div>
        <span class="floor-panel__room-slot">${escapeHtml(rm.slot)}</span>
      </li>`
    )
    .join('\n      ');

  const mapHtml = panel.hasPlanImage
    ? `<div class="floor-panel__map">
      <img
        src="${escapeHtml(`${basePath}assets/3d/kat-2-rota.webp`)}"
        width="1280"
        height="800"
        loading="lazy"
        decoding="async"
        alt="${escapeHtml(panel.planAlt)}">
      <svg class="floor-panel__pins" viewBox="0 0 416 260" aria-hidden="true">
        <circle cx="121.7" cy="48.4" r="4" fill="#1C1F1E" stroke="#FAF8F3" stroke-width="1.5"/>
        <circle cx="214.8" cy="177.7" r="4.5" fill="#2C5D8A" stroke="#FAF8F3" stroke-width="1.5"/>
        <rect x="223" y="169" width="34" height="18" rx="2" fill="#FAF8F3" stroke="rgba(28, 31, 30, 0.48)" stroke-width="1"/>
        <text x="240" y="182" text-anchor="middle" font-family="Consolas, SF Mono, Menlo, monospace" font-size="12" font-weight="700" fill="#1C1F1E">204</text>
        <circle cx="197.2" cy="80.6" r="4.5" fill="#2C5D8A" stroke="#FAF8F3" stroke-width="1.5"/>
        <rect x="205" y="72" width="34" height="18" rx="2" fill="#FAF8F3" stroke="rgba(28, 31, 30, 0.48)" stroke-width="1"/>
        <text x="222" y="85" text-anchor="middle" font-family="Consolas, SF Mono, Menlo, monospace" font-size="12" font-weight="700" fill="#1C1F1E">208</text>
        <circle cx="323.7" cy="130.5" r="4.5" fill="#2C5D8A" stroke="#FAF8F3" stroke-width="1.5"/>
        <rect x="332" y="122" width="34" height="18" rx="2" fill="#FAF8F3" stroke="rgba(28, 31, 30, 0.48)" stroke-width="1"/>
        <text x="349" y="135" text-anchor="middle" font-family="Consolas, SF Mono, Menlo, monospace" font-size="12" font-weight="700" fill="#1C1F1E">211</text>
      </svg>
    </div>`
    : '';

  const gridClass = panel.hasPlanImage ? 'floor-panel__grid floor-panel__grid--with-map' : 'floor-panel__grid';

  return `<div class="floor-panel floor-panel--${floorKey}" data-floor-panel="${escapeHtml(code)}" data-status="${escapeHtml(panel.statusText)}" hidden>
  <div class="${gridClass}">
    ${mapHtml}
    <div class="floor-panel__body">
      <div class="floor-panel__head">
        <div class="floor-panel__title-wrap">
          ${floorBadge(code)}
          <h3 class="floor-panel__title">${escapeHtml(panel.heading)}</h3>
        </div>
        <button type="button" class="floor-panel__reset" data-filter-reset>${escapeHtml(t.today.showAllLabel)}</button>
      </div>
      <ul class="floor-panel__rooms">
        ${roomsHtml}
      </ul>
      <p class="floor-panel__note">${escapeHtml(panel.note)}</p>
    </div>
  </div>
</div>`;
}

function renderHomePage({ t, basePath = '', langSwitchHref = '' }) {
  const linkOpts = { isHome: true, homeHref: t.site.homeHref };
  const assetPrefix = basePath || './';
  const importMap = `  <script type="importmap">
  {
    "imports": {
      "three": "${escapeHtml(`${assetPrefix}assets/vendor/three/three.module.js`)}",
      "three/addons/": "${escapeHtml(`${assetPrefix}assets/vendor/three/addons/`)}"
    }
  }
  </script>`;

  const factsHtml = t.hero.facts
    .map(
      (f) => `<tr>
                <th scope="row">${escapeHtml(f.key)}</th>
                <td>${escapeHtml(f.value)}</td>
              </tr>`
    )
    .join('\n              ');

  const floorRailHtml = t.hero.floorOrder
    .map((code) => {
      const floor = t.floors[code];
      const depts = floor.shortLines.map(escapeHtml).join('<br>');
      return `<li class="floor-rail-item" data-floor="${escapeHtml(code)}">
                <button type="button" class="floor-rail-btn" aria-pressed="false">
                  ${floorBadge(code)}
                  <span class="floor-rail-text">
                    <span class="floor-rail-name">${escapeHtml(floor.label)}</span>
                    <span class="floor-rail-depts">${depts}</span>
                  </span>
                </button>
              </li>`;
    })
    .join('\n              ');

  const filterCodes = ['Z', 'K1', 'K2', 'K3'];
  const filterButtonsHtml = [
    `<button type="button" class="filter-btn is-active" data-floor="all" aria-pressed="true">${escapeHtml(t.today.allLabel)}</button>`,
    ...filterCodes.map(
      (code) => `<span class="filter-sep" aria-hidden="true">·</span>
          <button type="button" class="filter-btn filter-btn--code" data-floor="${escapeHtml(code)}" aria-pressed="false">
            <span class="filter-swatch floor-${code.toLowerCase()}" aria-hidden="true"></span>${escapeHtml(code)}
          </button>`
    ),
  ].join('\n          ');

  const todayRowsHtml = t.today.rows
    .map(
      (row) => `<tr role="row" data-floor="${escapeHtml(row.floor)}">
              <td role="cell" class="cell-dept">${escapeHtml(row.dept)}</td>
              <td role="cell" class="cell-room">${floorBadge(row.floor)}<span class="mono-text">${escapeHtml(t.site.roomPrefix)} ${escapeHtml(row.room)}</span></td>
              <td role="cell" class="cell-doc">${escapeHtml(row.doctor)}</td>
              <td role="cell" class="cell-hours">${escapeHtml(row.hours)}</td>
              <td role="cell" class="cell-slot" data-label="${escapeHtml(t.today.columns.slot)}">${escapeHtml(row.slot)}</td>
              <td role="cell" class="cell-act"><a class="row-link" href="${escapeHtml(resolveHref(row.href, basePath, linkOpts))}">${escapeHtml(t.today.actionLabel)}</a></td>
            </tr>`
    )
    .join('\n            ');

  const floorPanelsHtml = filterCodes
    .map((code) => renderFloorPanel({ code, panel: t.today.floorPanels[code], t, basePath }))
    .join('\n        ');

  const stepsHtml = t.wayfinding.steps
    .map(
      (st) => `<li>
              <span class="step-num" aria-hidden="true">${escapeHtml(st.num)}</span>
              <div>
                <h3>${escapeHtml(st.title)}</h3>
                <p>${escapeHtml(st.body)}</p>
              </div>
            </li>`
    )
    .join('\n            ');

  const legendHtml = ['Z', 'K1', 'K2', 'K3']
    .map((code) => {
      const floor = t.floors[code];
      return `<li>
                ${floorBadge(code)}
                <span class="legend-name">${escapeHtml(floor.label)}</span>
                <span class="legend-desc">${escapeHtml(floor.legend)}</span>
              </li>`;
    })
    .join('\n              ');

  const labMetaHtml = t.lab.meta
    .map(
      (m) => `<div class="lab-meta-row">
              <dt>${escapeHtml(m.label)}</dt>
              <dd>${escapeHtml(m.value)}</dd>
            </div>`
    )
    .join('\n            ');

  const labTestsHtml = t.lab.tests
    .map((test) => {
      const rowClass = test.flag ? ' class="is-flagged"' : '';
      const flagCell = test.flag
        ? `<span class="lab-flag">${escapeHtml(test.flag)}</span>`
        : '<span class="lab-normal">—</span>';
      return `<tr${rowClass}>
                  <td role="cell" class="lab-cell-name">${escapeHtml(test.name)}</td>
                  <td role="cell" class="lab-cell-val">${escapeHtml(test.val)}</td>
                  <td role="cell" class="lab-cell-unit">${escapeHtml(test.unit)}</td>
                  <td role="cell" class="lab-cell-ref">${escapeHtml(test.ref)}</td>
                  <td role="cell" class="lab-cell-flag">${flagCell}</td>
                </tr>`;
    })
    .join('\n                ');

  const labNotesHtml = t.lab.notes
    .map(
      (note) => `<div class="lab-note-item">
            <h3>${escapeHtml(note.title)}</h3>
            <p>${escapeHtml(note.body)}</p>
          </div>`
    )
    .join('\n          ');

  const doctorsHtml = t.doctors.items
    .map((doc) => {
      const activeDayNames = doc.days
        .map((on, i) => (on ? t.doctors.dayFull[i] : null))
        .filter(Boolean)
        .join(', ');
      const dayBoxes = t.doctors.dayShort
        .map(
          (short, i) =>
            `<span class="day-box${doc.days[i] ? ' is-on' : ''}" aria-hidden="true">${escapeHtml(short)}</span>`
        )
        .join('\n              ');

      return `<li class="doctor-row">
          ${doorPlate({ floor: doc.floor, room: doc.room, size: 'list' })}
          <div class="doctor-info">
            <h3>${escapeHtml(doc.name)}</h3>
            <p class="doctor-dept">${escapeHtml(doc.dept)}</p>
            <p class="doctor-focus">${escapeHtml(doc.focus)}</p>
          </div>
          <div class="doctor-room">
            ${floorBadge(doc.floor)}
            <span class="mono-text">${escapeHtml(t.site.roomPrefix)} ${escapeHtml(doc.room)}</span>
          </div>
          <div class="doctor-days">
            <span class="doctor-days-label">${escapeHtml(t.doctors.daysLabel)}</span>
            <div class="day-boxes" role="img" aria-label="${escapeHtml(activeDayNames)}">
              ${dayBoxes}
            </div>
          </div>
          <div class="doctor-action">
            <a class="row-link row-link--lg" href="${escapeHtml(resolveHref(doc.href || t.doctors.actionHref, basePath, linkOpts))}">${escapeHtml(t.doctors.actionLabel)}</a>
          </div>
        </li>`;
    })
    .join('\n        ');

  const mobileFeaturesHtml = t.mobileApp.features
    .map(
      (ft) => `<li>
              <span class="feature-num" aria-hidden="true">${escapeHtml(ft.num)}</span>
              <div>
                <h3>${escapeHtml(ft.title)}</h3>
                <p>${escapeHtml(ft.body)}</p>
              </div>
            </li>`
    )
    .join('\n            ');

  const hoursHtml = t.contact.hoursRows
    .map(
      (hr) => `<tr>
                  <th scope="row">${escapeHtml(hr.day)}</th>
                  <td class="hours-val${hr.closed ? ' hours-val--closed' : ''}">${escapeHtml(hr.val)}</td>
                </tr>`
    )
    .join('\n                ');

  const mh = t.mobile.home;
  const mobileActionsHtml = mh.actions
    .map((act) => {
      const href = resolveHref(act.href, basePath, linkOpts);
      const metaHtml = act.meta
        ? `<span class="m-action-row__meta">${escapeHtml(act.meta)}</span>`
        : '';
      return `<li>
          <a class="m-action-row" href="${escapeHtml(href)}">
            ${icon(act.icon, { size: 18, strokeWidth: 1.5, className: 'm-action-row__icon' })}
            <span class="m-action-row__label">${escapeHtml(act.label)}</span>
            <span class="m-action-row__right">
              ${metaHtml}
              ${icon('chevronRight', { size: 16, strokeWidth: 1.5, className: 'm-action-row__chevron' })}
            </span>
          </a>
        </li>`;
    })
    .join('\n        ');

  const mobileTabsHtml = mh.tabs
    .map((tab) => {
      const href = resolveHref(tab.href, basePath, linkOpts);
      return `<a class="mobile-tab-bar__item${tab.active ? ' is-active' : ''}" href="${escapeHtml(href)}"${tab.active ? ' aria-current="page"' : ''}>
      ${icon(tab.icon, { size: 18, strokeWidth: tab.active ? 1.8 : 1.4, className: 'mobile-tab-bar__icon' })}
      <span class="mobile-tab-bar__label">${escapeHtml(tab.label)}</span>
    </a>`;
    })
    .join('\n    ');

  const mobileHomeTopHtml = `  <!-- Mobil ana ekran üstü (mobil-ekran1, yalnız < 768 px) -->
  <section class="mobile-home-top" aria-label="${escapeHtml(mh.regionLabel)}">
    <div class="container">
      <article class="m-ticket">
        <div class="m-ticket__bar floor-k2" aria-hidden="true"></div>
        <div class="m-ticket__upper">
          <div class="m-ticket__eyebrow-row">
            <span class="m-ticket__eyebrow">${escapeHtml(mh.ticket.eyebrow)}</span>
            <span class="m-ticket__queue">${escapeHtml(mh.ticket.queue)}</span>
          </div>
          <div class="m-ticket__datetime">
            <p class="m-ticket__date">${escapeHtml(mh.ticket.dateShort)}</p>
            <p class="m-ticket__time">${escapeHtml(mh.ticket.time)}</p>
          </div>
          <p class="m-ticket__doctor">${escapeHtml(mh.ticket.deptDoctor)}</p>
          <div class="m-ticket__divider" aria-hidden="true"></div>
          <div class="m-ticket__room-row">
            <span class="m-ticket__room">
              ${floorBadge('K2')}
              <span class="m-ticket__room-code">${escapeHtml(mh.ticket.roomCode)}</span>
            </span>
            <span class="m-ticket__desk">${escapeHtml(mh.ticket.deskNote)}</span>
          </div>
          <p class="m-ticket__prep">${escapeHtml(mh.ticket.prepNote)}</p>
        </div>

        <div class="m-ticket__tear" aria-hidden="true">
          <span class="m-ticket__tear-line"></span>
        </div>

        <div class="m-ticket__lower">
          <div class="m-ticket__plan">
            <img
              src="${escapeHtml(`${basePath}assets/3d/kat-2-rota-mobil.webp`)}"
              width="600"
              height="480"
              decoding="async"
              alt="${escapeHtml(mh.ticket.planAlt)}">
            <svg class="m-plan-dots" viewBox="0 0 800 640" aria-hidden="true">
              <circle cx="161.5" cy="137.8" r="17" fill="#1C1F1E" stroke="#FAF8F3" stroke-width="7"/>
              <circle cx="435.7" cy="439.3" r="19" fill="#2C5D8A" stroke="#FAF8F3" stroke-width="7"/>
            </svg>
          </div>
          <div class="m-ticket__route">
            <div class="m-ticket__route-top">
              <p class="m-ticket__plan-eyebrow">${escapeHtml(mh.ticket.planEyebrow)}</p>
              <p class="m-ticket__plan-dist">${escapeHtml(mh.ticket.planDistance)}</p>
              <p class="m-ticket__plan-guide">${escapeHtml(mh.ticket.planGuide)}</p>
            </div>
            <a class="m-ticket__link" href="${escapeHtml(resolveHref(mh.ticket.detailHref, basePath, linkOpts))}">${escapeHtml(mh.ticket.detailLinkLabel)}</a>
          </div>
        </div>
      </article>

      <div class="m-home-actions">
        <p class="m-section-label">${escapeHtml(mh.actionsTitle)}</p>
        <ul class="m-action-list">
          ${mobileActionsHtml}
        </ul>
      </div>

      <div class="m-home-result">
        <p class="m-section-label">${escapeHtml(mh.lastResultTitle)}</p>
        <a class="m-result-card" href="${escapeHtml(resolveHref(mh.lastResult.href, basePath, linkOpts))}">
          <span class="m-result-card__info">
            <span class="m-result-card__title">${escapeHtml(mh.lastResult.title)}</span>
            <span class="m-result-card__meta">${escapeHtml(mh.lastResult.meta)}</span>
          </span>
          <span class="m-result-card__action">${escapeHtml(mh.lastResult.actionLabel)}</span>
        </a>
      </div>
    </div>
  </section>

`;

  const mobileTabBarHtml = `<nav class="mobile-tab-bar" aria-label="${escapeHtml(mh.bottomNavLabel)}">
  <div class="mobile-tab-bar__inner">
    ${mobileTabsHtml}
  </div>
</nav>`;

  const mainHtml = `${mobileHomeTopHtml}  <!-- Giriş: başlık + 3B bina kesiti ve kat etiketleri -->
  <section class="hero" aria-labelledby="hero-title">
    <div class="container">
      <div class="hero-grid">
        <div class="hero-copy">
          <h1 id="hero-title">${t.hero.titleLines.map(escapeHtml).join('<br>')}</h1>
          <p class="hero-desc">${escapeHtml(t.hero.desc)}</p>

          <div class="hero-cta">
            ${button({
              variant: 'primary',
              label: t.hero.primaryCta.label,
              href: t.hero.primaryCta.href,
              basePath,
              className: 'btn--hero',
            })}
            ${button({
              variant: 'secondary',
              label: t.hero.secondaryCta.label,
              href: t.hero.secondaryCta.href,
              basePath,
              className: 'btn--hero',
            })}
          </div>

          <table class="hero-facts" aria-label="${escapeHtml(t.hero.factsAriaLabel)}">
            <tbody>
              ${factsHtml}
            </tbody>
          </table>
        </div>

        <div class="hero-visual">
          <div class="hero-stage" id="hero-stage">
            <div class="hero-model-col">
              <div class="hero-model-box" id="bina-model-box" role="group" tabindex="0" aria-label="${escapeHtml(t.hero.modelCanvasLabel)}">
                <img
                  class="hero-model-img"
                  id="bina-model-img"
                  src="${escapeHtml(`${basePath}assets/3d/bina-kesit.webp`)}"
                  width="1040"
                  height="910"
                  decoding="async"
                  fetchpriority="high"
                  alt="${escapeHtml(t.hero.modelAlt)}">
                <div class="hero-canvas-host" id="bina-canvas-host"></div>
              </div>
              <p class="hero-model-hint">
                ${icon('rotate3d', { size: 16, strokeWidth: 1.5 })}
                <span>${escapeHtml(t.hero.modelHint)}</span>
              </p>
            </div>

            <svg class="hero-leaders" id="hero-leaders" viewBox="0 0 737 554" preserveAspectRatio="none" aria-hidden="true">
              <g data-leader="K3">
                <polyline points="534,108 510,108 392.4,180.9" fill="none" stroke="rgba(28, 31, 30, 0.48)" stroke-width="1" stroke-linecap="square" stroke-linejoin="miter"/>
                <circle cx="392.4" cy="180.9" r="4" fill="#B8862A" stroke="#F4F1EA" stroke-width="1.5"/>
              </g>
              <g data-leader="K2">
                <polyline points="534,212 510,212 392.4,267.4" fill="none" stroke="rgba(28, 31, 30, 0.48)" stroke-width="1" stroke-linecap="square" stroke-linejoin="miter"/>
                <circle cx="392.4" cy="267.4" r="4" fill="#2C5D8A" stroke="#F4F1EA" stroke-width="1.5"/>
              </g>
              <g data-leader="K1">
                <polyline points="534,316 510,316 392.4,354.0" fill="none" stroke="rgba(28, 31, 30, 0.48)" stroke-width="1" stroke-linecap="square" stroke-linejoin="miter"/>
                <circle cx="392.4" cy="354.0" r="4" fill="#2F6B4F" stroke="#F4F1EA" stroke-width="1.5"/>
              </g>
              <g data-leader="Z">
                <polyline points="534,420 510,420 392.4,440.6" fill="none" stroke="rgba(28, 31, 30, 0.48)" stroke-width="1" stroke-linecap="square" stroke-linejoin="miter"/>
                <circle cx="392.4" cy="440.6" r="4" fill="#8C8A84" stroke="#F4F1EA" stroke-width="1.5"/>
              </g>
            </svg>

            <ol class="floor-rail" aria-label="${escapeHtml(t.hero.floorRailLabel)}">
              ${floorRailHtml}
            </ol>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- 01 Bugün açık bölümler -->
  <section id="bolumler" class="section" aria-labelledby="sec-bolumler">
    <div class="container">
      ${sectionHead({ code: t.today.code, title: t.today.title, headingId: 'sec-bolumler' })}

      <div class="filter-bar">
        <div class="floor-filter" role="group" aria-label="${escapeHtml(t.today.filterAriaLabel)}">
          ${filterButtonsHtml}
        </div>
        <p class="filter-status" id="filter-status" aria-live="polite" hidden></p>
      </div>

      <div class="table-wrap">
        <table role="table" class="dept-table" id="dept-table">
          <thead>
            <tr>
              <th role="columnheader" scope="col" class="col-dept">${escapeHtml(t.today.columns.dept)}</th>
              <th role="columnheader" scope="col" class="col-room">${escapeHtml(t.today.columns.room)}</th>
              <th role="columnheader" scope="col" class="col-doc">${escapeHtml(t.today.columns.doctor)}</th>
              <th role="columnheader" scope="col" class="col-hours">${escapeHtml(t.today.columns.hours)}</th>
              <th role="columnheader" scope="col" class="col-slot">${escapeHtml(t.today.columns.slot)}</th>
              <th role="columnheader" scope="col" class="col-act"><span class="sr-only">${escapeHtml(t.today.columns.actionSr)}</span></th>
            </tr>
          </thead>
          <tbody>
            ${todayRowsHtml}
          </tbody>
        </table>
      </div>

      ${floorPanelsHtml}

      <p class="section-footnote">${escapeHtml(t.today.footnote)}</p>
    </div>
  </section>

  <!-- 02 Binada yol bulma -->
  <section id="yol-bulma" class="section" aria-labelledby="sec-yol-bulma">
    <div class="container">
      ${sectionHead({ code: t.wayfinding.code, title: t.wayfinding.title, headingId: 'sec-yol-bulma' })}

      <div class="wayfinding-grid">
        <div class="wayfinding-left">
          <ol class="step-list">
            ${stepsHtml}
          </ol>

          <div class="floor-legend-wrap">
            <h3 class="mono-label">${escapeHtml(t.wayfinding.legendTitle)}</h3>
            <ul class="floor-legend">
              ${legendHtml}
            </ul>
          </div>
        </div>

        <div class="wayfinding-right">
          <div class="route-strip">
            <div class="route-strip-title">
              ${floorBadge('K2')}
              <span>${escapeHtml(t.wayfinding.routeStripTitle)}</span>
            </div>
            <span class="route-strip-meta">${escapeHtml(t.wayfinding.routeStripMeta)}</span>
          </div>

          <figure class="route-figure">
            <div class="route-map" data-rota-bos="${escapeHtml(`${basePath}assets/3d/kat-2-rota-bos.webp`)}">
              <img
                src="${escapeHtml(`${basePath}assets/3d/kat-2-rota.webp`)}"
                width="1280"
                height="800"
                loading="lazy"
                decoding="async"
                alt="${escapeHtml(t.wayfinding.routeImageAlt)}">

              <svg class="route-leaders" viewBox="0 0 845 528" aria-hidden="true">
                <line x1="247.2" y1="98.2" x2="247.2" y2="70" stroke="rgba(28, 31, 30, 0.48)" stroke-width="1"/>
                <circle cx="247.2" cy="98.2" r="4.5" fill="#1C1F1E" stroke="#FAF8F3" stroke-width="1.5"/>
                <line x1="436.3" y1="361.0" x2="436.3" y2="389" stroke="rgba(28, 31, 30, 0.48)" stroke-width="1"/>
                <circle cx="436.3" cy="361.0" r="5" fill="#2C5D8A" stroke="#FAF8F3" stroke-width="1.5"/>
              </svg>

              <span class="pin-tag pin-tag--mono pin-tag--asansor">${escapeHtml(t.wayfinding.pinElevator)}</span>
              <span class="pin-tag pin-tag--mono pin-tag--rota">${escapeHtml(t.wayfinding.pinDistance)}</span>
              <span class="pin-tag pin-tag--oda">
                ${floorBadge('K2')}
                <span>${escapeHtml(t.wayfinding.pinRoom)}</span>
              </span>
            </div>
            <figcaption class="route-caption">${escapeHtml(t.wayfinding.caption)}</figcaption>
          </figure>
        </div>
      </div>
    </div>
  </section>

  <!-- 03 Tahlil sonucu belgesi -->
  <section id="sonuc" class="section" aria-labelledby="sec-sonuc">
    <div class="container">
      ${sectionHead({ code: t.lab.code, title: t.lab.title, headingId: 'sec-sonuc' })}

      <div class="lab-grid">
        <article class="lab-sheet" aria-label="${escapeHtml(t.lab.sheetAriaLabel)}">
          <div class="lab-sheet-head">
            <div class="lab-sheet-brand">
              ${logoMark({ size: 24, inverted: false, className: 'lab-logo-mark' })}
              <span>${escapeHtml(t.lab.brandTitle)}</span>
            </div>
            <span class="lab-doc-no">${escapeHtml(t.lab.docNo)}</span>
          </div>

          <dl class="lab-meta">
            ${labMetaHtml}
          </dl>

          <div class="table-wrap">
            <table role="table" class="lab-table">
              <thead>
                <tr>
                  <th role="columnheader" scope="col" class="lab-col-test">${escapeHtml(t.lab.columns.test)}</th>
                  <th role="columnheader" scope="col" class="lab-col-val">${escapeHtml(t.lab.columns.val)}</th>
                  <th role="columnheader" scope="col" class="lab-col-unit">${escapeHtml(t.lab.columns.unit)}</th>
                  <th role="columnheader" scope="col" class="lab-col-ref">${escapeHtml(t.lab.columns.ref)}</th>
                  <th role="columnheader" scope="col" class="lab-col-flag">${escapeHtml(t.lab.columns.flag)}</th>
                </tr>
              </thead>
              <tbody>
                ${labTestsHtml}
              </tbody>
            </table>
          </div>

          <div class="lab-sheet-foot">
            <span>${escapeHtml(t.lab.approver)}</span>
            <span class="lab-sample-note">${escapeHtml(t.lab.sampleNote)}</span>
          </div>
        </article>

        <div class="lab-notes">
          ${labNotesHtml}
          ${button({
            variant: 'secondary',
            label: t.lab.ctaLabel,
            href: t.lab.ctaHref,
            basePath,
            className: 'btn--lab',
          })}
        </div>
      </div>
    </div>
  </section>

  <!-- 04 Hekimlerimiz -->
  <section id="hekimler" class="section" aria-labelledby="sec-hekimler">
    <div class="container">
      ${sectionHead({
        code: t.doctors.code,
        title: t.doctors.title,
        headingId: 'sec-hekimler',
        rightNote: t.doctors.rightNote,
      })}

      <ul class="doctor-list">
        ${doctorsHtml}
      </ul>
    </div>
  </section>

  <!-- 05 Mobil uygulama -->
  <section id="mobil" class="section" aria-labelledby="sec-mobil">
    <div class="container">
      ${sectionHead({ code: t.mobileApp.code, title: t.mobileApp.title, headingId: 'sec-mobil' })}

      <div class="mobile-grid">
        <div class="phone-col">
          <div class="phone-frame">
            <img
              src="${escapeHtml(`${basePath}assets/img/mobil-ekran.webp`)}"
              width="390"
              height="844"
              loading="lazy"
              decoding="async"
              alt="${escapeHtml(t.mobileApp.screenAlt)}">
          </div>
        </div>

        <div class="mobile-copy">
          <p class="mobile-intro">${escapeHtml(t.mobileApp.intro)}</p>

          <ol class="feature-list">
            ${mobileFeaturesHtml}
          </ol>

          <div class="store-actions">
            ${button({
              variant: 'secondary',
              label: t.mobileApp.appStoreLabel,
              href: '#mobil',
              icon: 'download',
              className: 'btn--store',
            })}
            ${button({
              variant: 'secondary',
              label: t.mobileApp.googlePlayLabel,
              href: '#mobil',
              icon: 'download',
              className: 'btn--store',
            })}
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- 06 Ulaşım ve iletişim -->
  <section id="iletisim" class="section section--last" aria-labelledby="sec-iletisim">
    <div class="container">
      ${sectionHead({ code: t.contact.code, title: t.contact.title, headingId: 'sec-iletisim' })}

      <div class="contact-grid">
        <div class="contact-left">
          <div class="contact-block">
            <h3 class="mono-label">${escapeHtml(t.contact.addressLabel)}</h3>
            <p class="contact-address">${escapeHtml(t.site.address)}</p>
            <p class="contact-tel">${escapeHtml(t.contact.telPrefix)} <a href="${escapeHtml(t.site.phoneHref)}">${escapeHtml(t.site.phone)}</a> &nbsp;·&nbsp; <a href="${escapeHtml(t.site.emailHref)}">${escapeHtml(t.site.email)}</a></p>
          </div>

          <div class="contact-block contact-block--hours">
            <h3 class="mono-label">${escapeHtml(t.contact.hoursLabel)}</h3>
            <table class="hours-table">
              <tbody>
                ${hoursHtml}
              </tbody>
            </table>
          </div>

          <div class="contact-block">
            <h3 class="mono-label">${escapeHtml(t.contact.parkingLabel)}</h3>
            <p class="contact-text">${escapeHtml(t.contact.parkingText)}</p>
          </div>

          <div class="contact-block">
            <h3 class="mono-label">${escapeHtml(t.contact.insuranceLabel)}</h3>
            <p class="contact-text">${escapeHtml(t.contact.insuranceText)}</p>
          </div>

          ${emergencyNote(t.site.emergencyNote)}
        </div>

        <div class="contact-right">
          ${locationMap(t.contact.kroki)}
          <p class="transit-note">${escapeHtml(t.contact.transitNote)}</p>
        </div>
      </div>
    </div>
  </section>`;

  const seo = getPageSeo('home', t.lang);

  return pageLayout({
    lang: t.lang,
    siteName: t.site.name,
    title: t.meta.homeTitle,
    description: t.meta.homeDescription,
    basePath,
    bodyClass: 'home-page',
    skipLabel: t.meta.skipToMain,
    canonicalUrl: seo.canonicalUrl,
    alternates: seo.alternates,
    ogImageUrl: seo.ogImageUrl,
    ogImageWidth: seo.ogImageWidth,
    ogImageHeight: seo.ogImageHeight,
    ogImageAlt: t.meta.ogImageAlt,
    jsonLd: buildClinicJsonLd({ t, pageUrl: seo.canonicalUrl, imageUrl: seo.ogImageUrl }),
    styles: ['assets/fonts/fonts.css', 'styles/tokens.css', 'styles/base.css', 'styles/components.css', 'styles/home.css'],
    extraHead: importMap,
    headerHtml: siteHeader({ t, basePath, isHome: true, langSwitchHref, mobileBar: 'home' }),
    mainHtml,
    footerHtml: siteFooter({ t, basePath, isHome: true }),
    afterFooterHtml: mobileTabBarHtml,
    scripts: ['scripts/site.js'],
    dataBina3d: 'scripts/bina3d.js',
  });
}

module.exports = renderHomePage;
