'use strict';

const { escapeHtml, resolveHref } = require('../components/html');
const breadcrumb = require('../components/breadcrumb');
const button = require('../components/button');
const floorBadge = require('../components/floorBadge');
const siteHeader = require('../components/header');
const siteFooter = require('../components/footer');
const pageLayout = require('../components/layout');

function renderNotFoundPage({ t, basePath = '' }) {
  const nf = t.notFound;

  const quickLinksHtml = nf.quickLinks
    .map(
      (link) => `<li>
          <a href="${escapeHtml(resolveHref(link.href, basePath))}">
            <span class="notfound-link__left">
              ${floorBadge(link.code)}
              <span class="notfound-link__label">${escapeHtml(link.label)}</span>
            </span>
            <span class="notfound-link__arrow" aria-hidden="true">→</span>
          </a>
        </li>`
    )
    .join('\n        ');

  const mainHtml = `  <section class="notfound-section" aria-labelledby="notfound-title">
    <div class="container">
      ${breadcrumb(nf.breadcrumb, { basePath, ariaLabel: t.breadcrumbLabel })}

      <div class="notfound-grid">
        <div class="notfound-plate-col">
          <div class="notfound-plate" aria-hidden="true">
            <span class="notfound-plate__top">${escapeHtml(nf.plateTop)}</span>
            <span class="notfound-plate__divider"></span>
            <span class="notfound-plate__code">${escapeHtml(nf.plateCode)}</span>
          </div>
        </div>

        <div class="notfound-copy">
          <p class="notfound-eyebrow">${escapeHtml(nf.eyebrow)}</p>
          <h1 id="notfound-title" class="page-title">${escapeHtml(nf.title)}</h1>
          <p class="page-lead">${escapeHtml(nf.lead)}</p>

          <div class="notfound-actions">
            ${button({
              variant: 'primary',
              label: nf.primaryCta.label,
              href: nf.primaryCta.href,
              basePath,
            })}
            ${button({
              variant: 'secondary',
              label: nf.secondaryCta.label,
              href: nf.secondaryCta.href,
              basePath,
            })}
          </div>

          <div class="notfound-links">
            <h2 class="mono-label">${escapeHtml(nf.quickTitle)}</h2>
            <ul class="notfound-link-list">
              ${quickLinksHtml}
            </ul>
          </div>
        </div>
      </div>
    </div>
  </section>`;

  return pageLayout({
    lang: t.lang,
    title: t.meta.notFoundTitle,
    description: t.meta.notFoundDescription,
    basePath,
    bodyClass: 'inner-page',
    styles: ['assets/fonts/fonts.css', 'styles/tokens.css', 'styles/base.css', 'styles/components.css', 'styles/inner.css'],
    headerHtml: siteHeader({ t, basePath, activeNav: null }),
    mainHtml,
    footerHtml: siteFooter({ t, basePath }),
    scripts: ['scripts/site.js'],
  });
}

module.exports = renderNotFoundPage;
