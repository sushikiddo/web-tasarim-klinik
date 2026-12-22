'use strict';

const { escapeHtml } = require('../components/html');
const breadcrumb = require('../components/breadcrumb');
const button = require('../components/button');
const floorBadge = require('../components/floorBadge');
const sectionHead = require('../components/sectionHead');
const emergencyNote = require('../components/emergencyNote');
const formField = require('../components/formField');
const locationMap = require('../components/kroki');
const siteHeader = require('../components/header');
const siteFooter = require('../components/footer');
const pageLayout = require('../components/layout');
const { ROUTES, getPageSeo, buildBreadcrumbJsonLd } = require('../site.config');

function renderContactPage({ t, basePath = '../', langSwitchHref = '' }) {
  const cp = t.contactPage;
  const v = t.formValidation;

  const hoursHtml = cp.hoursAndTransit.hoursRows
    .map((hr) => {
      const dayCell = hr.badge
        ? `<span class="contact-hours-table__day">${floorBadge(hr.badge)}<span>${escapeHtml(hr.day)}</span></span>`
        : escapeHtml(hr.day);
      return `<tr${hr.muted ? ' class="is-muted"' : ''}>
                <th scope="row">${dayCell}</th>
                <td>${escapeHtml(hr.val)}</td>
              </tr>`;
    })
    .join('\n              ');

  const transitHtml = cp.hoursAndTransit.transitRows
    .map(
      (tr) => `<div class="transit-row">
              <dt>${escapeHtml(tr.key)}</dt>
              <dd>${escapeHtml(tr.body)}</dd>
            </div>`
    )
    .join('\n            ');

  const floorSummaryHtml = ['Z', 'K1', 'K2', 'K3']
    .map((code) => {
      const fl = t.floors[code];
      return `<li>
              ${floorBadge(code)}
              <span class="floor-summary__name">${escapeHtml(fl.label)}</span>
              <span class="floor-summary__desc">${escapeHtml(fl.legend)}</span>
            </li>`;
    })
    .join('\n            ');

  const topicOptions = [
    { value: '', label: cp.form.fields.topicPlaceholder },
    ...cp.form.fields.topicOptions.map((opt) => ({ value: opt, label: opt })),
  ];

  const faqHtml = cp.faq.items
    .map(
      (item) => `<li class="faq-item">
          <div class="faq-q-wrap">
            <span class="faq-num" aria-hidden="true">${escapeHtml(item.num)}</span>
            <h3 class="faq-q">${escapeHtml(item.q)}</h3>
          </div>
          <p class="faq-a">${escapeHtml(item.a)}</p>
        </li>`
    )
    .join('\n        ');

  const deskLinesHtml = cp.strip.deskLines.map(escapeHtml).join('<br>');

  const mainHtml = `  <!-- 02. Sayfa başlığı ve temel iletişim şeridi -->
  <section class="page-hero page-hero--contact" aria-labelledby="page-title">
    <div class="container">
      ${breadcrumb(cp.breadcrumb, { basePath, ariaLabel: t.breadcrumbLabel })}

      <div class="contact-hero-head">
        <h1 id="page-title" class="page-title">${escapeHtml(cp.title)}</h1>
        <p class="page-lead">${escapeHtml(cp.lead)}</p>
      </div>

      <div class="contact-strip">
        <div class="contact-strip__item">
          <h2 class="mono-label">${escapeHtml(cp.strip.addressLabel)}</h2>
          <p class="contact-strip__value">${escapeHtml(t.site.address)}</p>
        </div>

        <div class="contact-strip__item">
          <h2 class="mono-label">${escapeHtml(cp.strip.phoneEmailLabel)}</h2>
          <p class="contact-strip__value contact-strip__value--mono">
            <a href="${escapeHtml(t.site.phoneHref)}">${escapeHtml(t.site.phone)}</a><br>
            <a href="${escapeHtml(t.site.emailHref)}">${escapeHtml(t.site.email)}</a>
          </p>
        </div>

        <div class="contact-strip__item">
          <h2 class="mono-label">${escapeHtml(cp.strip.deskLabel)}</h2>
          <div class="contact-strip__desk">
            ${floorBadge('Z')}
            <span class="contact-strip__desk-text">${deskLinesHtml}</span>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- 01. Çalışma saatleri, ulaşım ve konum krokisi -->
  <section id="saatler" class="section" aria-labelledby="sec-saatler">
    <div class="container">
      ${sectionHead({
        code: cp.hoursAndTransit.code,
        title: cp.hoursAndTransit.title,
        headingId: 'sec-saatler',
      })}

      <div class="contact-info-grid">
        <div class="contact-info-left">
          <h3 class="mono-label">${escapeHtml(cp.hoursAndTransit.hoursLabel)}</h3>
          <table class="contact-hours-table">
            <tbody>
              ${hoursHtml}
            </tbody>
          </table>

          <div id="ulasim" class="transit-block">
            <h3 class="mono-label">${escapeHtml(cp.hoursAndTransit.transitLabel)}</h3>
            <dl class="transit-list">
              ${transitHtml}
            </dl>
          </div>

          ${emergencyNote(t.site.emergencyNote)}
        </div>

        <div class="contact-info-right">
          ${locationMap(t.contact.kroki)}

          <div class="floor-summary">
            <h3 class="mono-label">${escapeHtml(cp.hoursAndTransit.floorSummaryLabel)}</h3>
            <ul class="floor-summary__list">
              ${floorSummaryHtml}
            </ul>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- 02. Bize yazın -->
  <section id="bize-yazin" class="section" aria-labelledby="sec-bize-yazin">
    <div class="container">
      ${sectionHead({
        code: cp.form.code,
        title: cp.form.title,
        headingId: 'sec-bize-yazin',
      })}

      <div class="form-section-grid">
        <aside class="form-aside">
          <div class="form-aside__block">
            <h3>${escapeHtml(cp.form.replyTitle)}</h3>
            <p>${escapeHtml(cp.form.replyBody)}</p>
          </div>
          <div class="form-aside__block">
            <h3>${escapeHtml(cp.form.medicalTitle)}</h3>
            <p>${escapeHtml(cp.form.medicalBody)}</p>
          </div>
        </aside>

        <form
          class="clinic-form"
          id="iletisim-formu"
          data-clinic-form="contact"
          data-msg-name="${escapeHtml(v.requiredName)}"
          data-msg-phone="${escapeHtml(v.requiredPhone)}"
          data-msg-topic="${escapeHtml(v.requiredTopic)}"
          data-msg-message="${escapeHtml(v.requiredMessage)}"
          data-msg-kvkk="${escapeHtml(v.requiredKvkk)}"
          data-success-title="${escapeHtml(cp.form.successTitle)}"
          data-success-template="${escapeHtml(cp.form.successTemplate)}"
          novalidate>
          <div class="form-grid">
            ${formField({
              type: 'text',
              id: 'iletisim-ad',
              name: 'name',
              label: cp.form.fields.nameLabel,
              placeholder: cp.form.fields.namePlaceholder,
              required: true,
              attrs: { autocomplete: 'name' },
            })}
            ${formField({
              type: 'tel',
              id: 'iletisim-telefon',
              name: 'phone',
              label: cp.form.fields.phoneLabel,
              placeholder: cp.form.fields.phonePlaceholder,
              required: true,
              attrs: { autocomplete: 'tel', inputmode: 'tel' },
            })}
            ${formField({
              type: 'select',
              id: 'iletisim-konu',
              name: 'topic',
              label: cp.form.fields.topicLabel,
              value: '',
              options: topicOptions,
              required: true,
              className: 'form-field--full',
            })}
            ${formField({
              type: 'textarea',
              id: 'iletisim-mesaj',
              name: 'message',
              label: cp.form.fields.messageLabel,
              placeholder: cp.form.fields.messagePlaceholder,
              required: true,
              className: 'form-field--full',
              attrs: { rows: 4 },
            })}
            ${formField({
              type: 'checkbox',
              id: 'iletisim-kvkk',
              name: 'kvkk',
              label: cp.form.fields.kvkkLabel,
              checked: false,
              required: true,
              className: 'form-field--full',
            })}
          </div>

          <div class="form-actions">
            ${button({
              variant: 'primary',
              type: 'submit',
              label: cp.form.submitLabel,
              className: 'btn--submit-contact',
            })}
          </div>

          <div class="form-status" data-form-status role="status" aria-live="polite" hidden>
            <p class="form-status__title" data-form-status-title></p>
            <p class="form-status__body" data-form-status-body></p>
          </div>
        </form>
      </div>
    </div>
  </section>

  <!-- 03. Sık sorulan sorular -->
  <section id="sss" class="section section--last" aria-labelledby="sec-sss">
    <div class="container">
      ${sectionHead({
        code: cp.faq.code,
        title: cp.faq.title,
        headingId: 'sec-sss',
      })}

      <ol class="faq-list">
        ${faqHtml}
      </ol>
    </div>
  </section>`;

  const seo = getPageSeo('contact', t.lang);
  const homePath = ROUTES.home[t.lang];
  const contactPath = ROUTES.contact[t.lang];
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: cp.breadcrumb[0].label, path: homePath },
    { name: cp.breadcrumb[1].label, path: contactPath },
  ]);

  return pageLayout({
    lang: t.lang,
    siteName: t.site.name,
    title: t.meta.contactTitle,
    description: t.meta.contactDescription,
    basePath,
    bodyClass: 'inner-page',
    skipLabel: t.meta.skipToMain,
    canonicalUrl: seo.canonicalUrl,
    alternates: seo.alternates,
    ogImageUrl: seo.ogImageUrl,
    ogImageWidth: seo.ogImageWidth,
    ogImageHeight: seo.ogImageHeight,
    ogImageAlt: t.meta.ogImageAlt,
    jsonLd: breadcrumbJsonLd,
    styles: ['assets/fonts/fonts.css', 'styles/tokens.css', 'styles/base.css', 'styles/components.css', 'styles/inner.css'],
    headerHtml: siteHeader({ t, basePath, activeNav: 'iletisim', isHome: false, langSwitchHref }),
    mainHtml,
    footerHtml: siteFooter({ t, basePath, isHome: false }),
    scripts: ['scripts/site.js'],
  });
}

module.exports = renderContactPage;
