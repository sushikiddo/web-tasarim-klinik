'use strict';

const { escapeHtml, resolveBrandHref } = require('../components/html');
const { logoMark, icon } = require('../components/icons');
const breadcrumb = require('../components/breadcrumb');
const button = require('../components/button');
const floorBadge = require('../components/floorBadge');
const doorPlate = require('../components/doorPlate');
const sectionHead = require('../components/sectionHead');
const emergencyNote = require('../components/emergencyNote');
const formField = require('../components/formField');
const siteHeader = require('../components/header');
const siteFooter = require('../components/footer');
const pageLayout = require('../components/layout');
const { ROUTES, getPageSeo, buildBreadcrumbJsonLd } = require('../site.config');

function renderCardiologyPage({ t, basePath = '../', langSwitchHref = '' }) {
  const c = t.cardiology;
  const v = t.formValidation;

  const summaryRowsHtml = c.summaryRows
    .map(
      (row) => `<tr>
                <th scope="row">${escapeHtml(row.key)}</th>
                <td${row.strong ? ' class="is-strong"' : ''}>${escapeHtml(row.val)}</td>
              </tr>`
    )
    .join('\n              ');

  const symptomsHtml = c.symptoms.items
    .map(
      (item) => `<li>
            <span class="symptom-num" aria-hidden="true">${escapeHtml(item.num)}</span>
            <span class="symptom-text">${escapeHtml(item.text)}</span>
          </li>`
    )
    .join('\n          ');

  const proceduresHtml = c.procedures.rows
    .map(
      (pr) => `<tr>
              <td role="cell" class="proc-cell-name">${escapeHtml(pr.name)}</td>
              <td role="cell" class="proc-cell-scope">${escapeHtml(pr.scope)}</td>
              <td role="cell" class="proc-cell-room">${floorBadge('K2')}<span class="mono-text">${escapeHtml(pr.room)}</span></td>
              <td role="cell" class="proc-cell-dur">${escapeHtml(pr.dur)}</td>
            </tr>`
    )
    .join('\n            ');

  const scheduleHtml = c.doctor.schedule
    .map((row) => {
      const cls = [row.active ? 'is-active' : '', row.today ? 'is-today' : ''].filter(Boolean).join(' ');
      return `<tr${cls ? ` class="${cls}"` : ''}>
                <th role="rowheader" scope="row">${escapeHtml(row.day)}</th>
                <td role="cell" class="schedule-cell-hours">${escapeHtml(row.hours)}</td>
                <td role="cell" class="schedule-cell-note">${escapeHtml(row.note)}</td>
              </tr>`;
    })
    .join('\n              ');

  const renderPrepList = (items) =>
    items
      .map(
        (item) => `<li>
            <span class="prep-num" aria-hidden="true">${escapeHtml(item.num)}</span>
            <div>
              <h3>${escapeHtml(item.title)}</h3>
              <p>${escapeHtml(item.body)}</p>
            </div>
          </li>`
      )
      .join('\n          ');

  const routeStepsHtml = c.route.steps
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

  const infoLinesHtml = c.form.infoLines.map(escapeHtml).join('<br>');
  const md = t.mobile.appointmentDetail;
  const brandHref = resolveBrandHref(t.site.homeHref, basePath, { isHome: false });
  const subbarLangHtml = siteHeader.renderLangSwitch({ t, langSwitchHref, className: 'lang-switch--mobile' });

  const mobilePrepHtml = md.prepItems
    .map(
      (it) => `<li>
          <span class="m-prep-list__num" aria-hidden="true">${escapeHtml(it.num)}</span>
          <span class="m-prep-list__text">${escapeHtml(it.text)}</span>
        </li>`
    )
    .join('\n        ');

  const mobileDetailTopHtml = `  <!-- Mobil randevu detayı görünümü (mobil-ekran3, yalnız < 768 px) -->
  <section class="mobile-detail-top" aria-label="${escapeHtml(md.regionLabel)}">
    <div class="container">
      <article class="m-detail-card">
        <div class="m-ticket__bar floor-k2" aria-hidden="true"></div>
        <div class="m-detail-card__body">
          <div class="m-detail-card__top">
            <p class="m-detail-card__date">${escapeHtml(md.dateLabel)}</p>
            <p class="m-detail-card__time">${escapeHtml(md.time)}</p>
          </div>
          <p class="m-detail-card__doctor">${escapeHtml(md.deptDoctor)}</p>
          <div class="m-ticket__divider" aria-hidden="true"></div>
          <div class="m-detail-card__loc">
            ${floorBadge('K2')}
            <div class="m-detail-card__loc-text">
              <p class="m-detail-card__room">${escapeHtml(md.roomCode)}</p>
              <p class="m-detail-card__sub">${escapeHtml(md.subInfo)}</p>
            </div>
          </div>
          <p class="m-detail-card__dur">${escapeHtml(md.duration)}</p>
        </div>
      </article>

      <div class="m-detail-route">
        <div class="m-detail-route__head">
          <p class="m-section-label">${escapeHtml(md.routeTitle)}</p>
          <span class="m-detail-route__meta">${escapeHtml(md.routeMeta)}</span>
        </div>
        <div class="m-detail-map-frame">
          <div class="m-detail-map-stage">
            <img
              src="${escapeHtml(`${basePath}assets/3d/kat-2-rota-mobil.webp`)}"
              width="600"
              height="480"
              decoding="async"
              alt="${escapeHtml(md.routeAlt)}">
            <svg class="m-plan-dots" viewBox="0 0 800 640" aria-hidden="true">
              <circle cx="161.5" cy="137.8" r="14" fill="#12372A" stroke="#FFFAF7" stroke-width="5.5"/>
              <circle cx="435.7" cy="439.3" r="16" fill="#2C5D8A" stroke="#FFFAF7" stroke-width="5.5"/>
            </svg>
          </div>
        </div>
        <p class="m-detail-route__desc">${escapeHtml(md.routeDesc)}</p>
      </div>

      <div class="m-detail-prep">
        <p class="m-section-label">${escapeHtml(md.prepTitle)}</p>
        <ol class="m-prep-list">
          ${mobilePrepHtml}
        </ol>
      </div>

      <div class="m-detail-actions">
        ${button({
          variant: 'primary',
          label: md.startDirectionsLabel,
          href: md.startDirectionsHref,
          icon: 'navigation',
          iconSize: 16,
          className: 'btn--mobile-full',
        })}
        ${button({
          variant: 'secondary',
          label: md.rescheduleLabel,
          href: md.rescheduleHref,
          icon: 'calendar',
          iconSize: 16,
          className: 'btn--mobile-full',
        })}
      </div>
    </div>
  </section>

  <!-- Mobil alt gezinme şeridi: Kardiyoloji bölüm ayrıntıları + menü ve dil erişimi -->
  <div class="m-page-subbar">
    <div class="container m-page-subbar__inner">
      <a class="brand" href="${escapeHtml(brandHref)}">
        ${logoMark({ size: 28, inverted: false })}
        <span class="brand-name brand-name--subbar">${escapeHtml(t.site.name)}</span>
      </a>
      <div class="m-page-subbar__tools">
        ${subbarLangHtml}
        <button
          type="button"
          class="m-icon-btn"
          data-mobile-menu-open
          aria-expanded="false"
          aria-controls="mobile-menu-drawer"
          aria-label="${escapeHtml(t.mobile.menu.openLabel)}">
          ${icon('menu', { size: 20, strokeWidth: 1.6 })}
        </button>
      </div>
    </div>
  </div>

  <!-- 02. Bölüm başlığı ve özet rayı -->
`;

  const mainHtml = `${mobileDetailTopHtml}  <section class="page-hero" aria-labelledby="page-title">
    <div class="container">
      ${breadcrumb(c.breadcrumb, { basePath, ariaLabel: t.breadcrumbLabel })}

      <div class="floor-strip floor-k2" aria-hidden="true"></div>

      <div class="dept-hero-grid">
        <div class="dept-hero-left">
          <div class="dept-eyebrow">
            ${floorBadge('K2')}
            <span class="dept-eyebrow__text">${escapeHtml(c.eyebrow)}</span>
          </div>
          <h1 id="page-title" class="page-title">${escapeHtml(c.title)}</h1>
          <p class="page-lead">${escapeHtml(c.lead)}</p>

          <div class="dept-hero-cta">
            ${button({
              variant: 'primary',
              label: c.primaryCta.label,
              href: c.primaryCta.href,
              className: 'btn--dept-primary',
            })}
            ${button({
              variant: 'secondary',
              label: c.secondaryCta.label,
              href: c.secondaryCta.href,
              icon: 'navigation',
              className: 'btn--dept-secondary',
            })}
          </div>
        </div>

        <div class="dept-hero-rail">
          <table class="summary-rail" aria-label="${escapeHtml(c.summaryAriaLabel)}">
            <tbody>
              ${summaryRowsHtml}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </section>

  <!-- 01. Ne zaman gelinir? -->
  <section id="ne-zaman-gelinir" class="section" aria-labelledby="sec-belirtiler">
    <div class="container">
      ${sectionHead({
        code: c.symptoms.code,
        title: c.symptoms.title,
        headingId: 'sec-belirtiler',
        rightNote: c.symptoms.rightNote,
      })}

      <div class="symptoms-grid">
        <ol class="symptom-list">
          ${symptomsHtml}
        </ol>

        <aside class="eval-box" aria-labelledby="eval-heading">
          <h3 id="eval-heading">${escapeHtml(c.symptoms.noteTitle)}</h3>
          <p class="eval-box__body">${escapeHtml(c.symptoms.noteBody)}</p>
          ${emergencyNote(c.symptoms.emergencyText)}
        </aside>
      </div>
    </div>
  </section>

  <!-- 02. Yapılan işlemler -->
  <section id="islemler" class="section" aria-labelledby="sec-islemler">
    <div class="container">
      ${sectionHead({
        code: c.procedures.code,
        title: c.procedures.title,
        headingId: 'sec-islemler',
        rightNote: c.procedures.rightNote,
      })}

      <div class="table-wrap">
        <table role="table" class="proc-table">
          <thead>
            <tr>
              <th role="columnheader" scope="col" class="proc-col-name">${escapeHtml(c.procedures.columns.name)}</th>
              <th role="columnheader" scope="col" class="proc-col-scope">${escapeHtml(c.procedures.columns.scope)}</th>
              <th role="columnheader" scope="col" class="proc-col-room">${escapeHtml(c.procedures.columns.room)}</th>
              <th role="columnheader" scope="col" class="proc-col-dur">${escapeHtml(c.procedures.columns.dur)}</th>
            </tr>
          </thead>
          <tbody>
            ${proceduresHtml}
          </tbody>
        </table>
      </div>

      <p class="section-footnote">${escapeHtml(c.procedures.footnote)}</p>
    </div>
  </section>

  <!-- 03. Bölüm hekimi ve haftalık saatler -->
  <section id="hekim" class="section" aria-labelledby="sec-hekim">
    <div class="container">
      ${sectionHead({
        code: c.doctor.code,
        title: c.doctor.title,
        headingId: 'sec-hekim',
      })}

      <div class="doctor-detail-grid">
        <div class="doctor-profile">
          <div class="doctor-profile__top">
            ${doorPlate({ floor: 'K2', room: '204', size: 'detail' })}
            <div class="doctor-profile__meta">
              <h3>${escapeHtml(c.doctor.name)}</h3>
              <p class="doctor-profile__role">${escapeHtml(c.doctor.role)}</p>
              <div class="doctor-profile__room">
                ${floorBadge('K2')}
                <span class="mono-text">${escapeHtml(c.doctor.roomInfo)}</span>
              </div>
            </div>
          </div>

          <div class="doctor-profile__areas">
            <h4 class="mono-label">${escapeHtml(c.doctor.areasLabel)}</h4>
            <p>${escapeHtml(c.doctor.areasText)}</p>
          </div>
        </div>

        <div class="doctor-schedule">
          <div class="table-wrap">
            <table role="table" class="schedule-table" aria-label="${escapeHtml(c.doctor.scheduleAriaLabel)}">
              <tbody>
                ${scheduleHtml}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- 04. Muayeneye hazırlık -->
  <section id="hazirlik" class="section" aria-labelledby="sec-hazirlik">
    <div class="container">
      ${sectionHead({
        code: c.prep.code,
        title: c.prep.title,
        headingId: 'sec-hazirlik',
      })}

      <div class="prep-grid">
        <ol class="prep-list">
          ${renderPrepList(c.prep.left)}
        </ol>
        <ol class="prep-list" start="4">
          ${renderPrepList(c.prep.right)}
        </ol>
      </div>
    </div>
  </section>

  <!-- 05. 2. Kat · Oda 204 yol tarifi -->
  <section id="yol-tarifi" class="section" aria-labelledby="sec-yol-tarifi">
    <div class="container">
      ${sectionHead({
        code: c.route.code,
        title: c.route.title,
        headingId: 'sec-yol-tarifi',
        rightNote: c.route.rightNote,
      })}

      <div class="route-section-grid">
        <div class="route-section-left">
          <ol class="step-list">
            ${routeStepsHtml}
          </ol>
        </div>

        <div class="route-section-right">
          <div class="route-strip">
            <div class="route-strip-title">
              ${floorBadge('K2')}
              <span>${escapeHtml(c.route.stripTitle)}</span>
            </div>
            <span class="route-strip-meta">${escapeHtml(c.route.stripMeta)}</span>
          </div>

          <figure class="route-figure">
            <div class="route-map" data-rota-bos="${escapeHtml(`${basePath}assets/3d/kat-2-rota-bos.webp`)}">
              <img
                src="${escapeHtml(`${basePath}assets/3d/kat-2-rota.webp`)}"
                width="1280"
                height="800"
                loading="lazy"
                decoding="async"
                alt="${escapeHtml(c.route.imageAlt)}">

              <svg class="route-leaders" viewBox="0 0 845 528" aria-hidden="true">
                <line x1="247.2" y1="98.2" x2="247.2" y2="70" stroke="rgba(18, 55, 42, 0.48)" stroke-width="1"/>
                <circle cx="247.2" cy="98.2" r="4.5" fill="#12372A" stroke="#FFFAF7" stroke-width="1.5"/>
                <line x1="436.3" y1="361.0" x2="436.3" y2="389" stroke="rgba(18, 55, 42, 0.48)" stroke-width="1"/>
                <circle cx="436.3" cy="361.0" r="5" fill="#2C5D8A" stroke="#FFFAF7" stroke-width="1.5"/>
              </svg>

              <span class="pin-tag pin-tag--mono pin-tag--asansor">${escapeHtml(c.route.pinElevator)}</span>
              <span class="pin-tag pin-tag--oda">
                ${floorBadge('K2')}
                <span>${escapeHtml(c.route.pinRoom)}</span>
              </span>
            </div>
            <figcaption class="route-caption">${escapeHtml(c.route.caption)}</figcaption>
          </figure>
        </div>
      </div>
    </div>
  </section>

  <!-- 06. Kardiyoloji randevu formu -->
  <section id="randevu" class="section section--last" aria-labelledby="sec-randevu">
    <div class="container">
      ${sectionHead({
        code: c.form.code,
        title: c.form.title,
        headingId: 'sec-randevu',
      })}

      <div class="form-section-grid">
        <aside class="form-aside">
          <div class="form-aside__head">
            ${floorBadge('K2')}
            <h3>${escapeHtml(c.form.deptHeading)}</h3>
          </div>
          <p class="form-aside__info">${infoLinesHtml}</p>
          <div class="form-aside__phone-wrap">
            <span class="mono-label">${escapeHtml(c.form.phoneLabel)}</span><br>
            <a class="form-aside__phone" href="${escapeHtml(t.site.phoneHref)}">${escapeHtml(t.site.phone)}</a>
          </div>
        </aside>

        <form
          class="clinic-form"
          id="kardiyoloji-randevu-formu"
          data-clinic-form="appointment"
          data-msg-name="${escapeHtml(v.requiredName)}"
          data-msg-phone="${escapeHtml(v.requiredPhone)}"
          data-msg-kvkk="${escapeHtml(v.requiredKvkk)}"
          data-success-title="${escapeHtml(c.form.successTitle)}"
          data-success-template="${escapeHtml(c.form.successTemplate)}"
          novalidate>
          <div class="form-grid">
            ${formField({
              type: 'text',
              id: 'randevu-ad',
              name: 'name',
              label: c.form.fields.nameLabel,
              placeholder: c.form.fields.namePlaceholder,
              required: true,
              attrs: { autocomplete: 'name' },
            })}
            ${formField({
              type: 'tel',
              id: 'randevu-telefon',
              name: 'phone',
              label: c.form.fields.phoneLabel,
              placeholder: c.form.fields.phonePlaceholder,
              required: true,
              attrs: { autocomplete: 'tel', inputmode: 'tel' },
            })}
            ${formField({
              type: 'select',
              id: 'randevu-islem',
              name: 'procedure',
              label: c.form.fields.procedureLabel,
              value: c.form.fields.procedureOptions[0],
              options: c.form.fields.procedureOptions,
              required: true,
            })}
            ${formField({
              type: 'select',
              id: 'randevu-tarih',
              name: 'slot',
              label: c.form.fields.slotLabel,
              value: c.form.fields.slotOptions[0],
              options: c.form.fields.slotOptions,
              required: true,
            })}
            ${formField({
              type: 'text',
              id: 'randevu-not',
              name: 'note',
              label: c.form.fields.noteLabel,
              placeholder: c.form.fields.notePlaceholder,
              className: 'form-field--full',
            })}
            ${formField({
              type: 'checkbox',
              id: 'randevu-kvkk',
              name: 'kvkk',
              label: c.form.fields.kvkkLabel,
              checked: true,
              required: true,
              className: 'form-field--full',
            })}
          </div>

          <div class="form-actions">
            ${button({
              variant: 'primary',
              type: 'submit',
              label: c.form.submitLabel,
              className: 'btn--submit-appt',
            })}
            ${button({
              variant: 'secondary',
              label: c.form.callLabel,
              href: t.site.phoneHref,
              icon: 'phone',
              className: 'btn--call-appt',
            })}
          </div>

          <div class="form-status form-status--k2" data-form-status role="status" aria-live="polite" hidden>
            <p class="form-status__title" data-form-status-title></p>
            <p class="form-status__body" data-form-status-body></p>
          </div>
        </form>
      </div>
    </div>
  </section>`;

  const seo = getPageSeo('cardiology', t.lang);
  const homePath = ROUTES.home[t.lang];
  const cardiologyPath = ROUTES.cardiology[t.lang];
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: c.breadcrumb[0].label, path: homePath },
    { name: c.breadcrumb[1].label, path: `${homePath}#bolumler` },
    { name: c.breadcrumb[2].label, path: cardiologyPath },
  ]);

  return pageLayout({
    lang: t.lang,
    siteName: t.site.name,
    title: t.meta.cardiologyTitle,
    description: t.meta.cardiologyDescription,
    basePath,
    bodyClass: 'inner-page cardiology-page',
    skipLabel: t.meta.skipToMain,
    canonicalUrl: seo.canonicalUrl,
    alternates: seo.alternates,
    ogImageUrl: seo.ogImageUrl,
    ogImageWidth: seo.ogImageWidth,
    ogImageHeight: seo.ogImageHeight,
    ogImageAlt: t.meta.ogImageAlt,
    jsonLd: breadcrumbJsonLd,
    styles: ['assets/fonts/fonts.css', 'styles/tokens.css', 'styles/base.css', 'styles/components.css', 'styles/inner.css'],
    headerHtml: siteHeader({ t, basePath, activeNav: 'bolumler', isHome: false, langSwitchHref, mobileBar: 'detail' }),
    mainHtml,
    footerHtml: siteFooter({ t, basePath, isHome: false }),
    scripts: ['scripts/site.js'],
  });
}

module.exports = renderCardiologyPage;
