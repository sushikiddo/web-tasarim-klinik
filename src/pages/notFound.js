'use strict';

const { escapeHtml, resolveHref } = require('../components/html');
const breadcrumb = require('../components/breadcrumb');
const button = require('../components/button');
const floorBadge = require('../components/floorBadge');
const siteHeader = require('../components/header');
const siteFooter = require('../components/footer');
const pageLayout = require('../components/layout');
const { getPageSeo } = require('../site.config');

const NOT_FOUND_STYLES = [
  'assets/fonts/fonts.css',
  'styles/tokens.css',
  'styles/base.css',
  'styles/components.css',
  'styles/inner.css',
];

function buildNotFoundAssetLoader({ basePath, isRoot404 }) {
  const stylesJson = JSON.stringify(NOT_FOUND_STYLES);
  const noscriptLinks = NOT_FOUND_STYLES
    .map((href) => `    <link rel="stylesheet" href="${escapeHtml(`${basePath}${href}`)}">`)
    .join('\n');

  if (isRoot404) {
    return `  <script>
    (function () {
      var styles = ${stylesJson};
      var scriptSrc = 'scripts/site.js';
      var isFile = window.location.protocol === 'file:';
      var path = window.location.pathname || '/';
      var isDirect = isFile || /\\/404\\.html$/i.test(path);
      var root = '';

      if (!isDirect) {
        var segs = path.split('/').filter(Boolean);
        var isGhPages = /\\.github\\.io$/i.test(window.location.hostname);
        var known = { en: 1, kardiyoloji: 1, iletisim: 1, assets: 1, styles: 1, scripts: 1 };
        root = isGhPages && segs.length >= 2 && !known[segs[0]] ? '/' + segs[0] + '/' : '/';
        var rest = path.slice(root.length);
        if (/^en(\\/|$)/i.test(rest)) {
          window.location.replace(root + 'en/404.html');
          return;
        }
        var base = document.createElement('base');
        base.href = root;
        document.head.appendChild(base);
      }

      function appendAssets(prefix, withFallback) {
        var head = document.head;
        var fellBack = false;
        var fav = document.querySelector('link[rel="icon"]');
        if (fav) fav.href = prefix + 'assets/img/favicon.svg';
        styles.forEach(function (href, idx) {
          var link = document.createElement('link');
          link.rel = 'stylesheet';
          link.href = prefix + href;
          if (withFallback && idx === 0) {
            link.onerror = function () {
              if (fellBack) return;
              fellBack = true;
              var baseEl = document.querySelector('base');
              if (baseEl) baseEl.href = '/';
              document.querySelectorAll('link[data-nf-asset], script[data-nf-asset]').forEach(function (n) {
                n.remove();
              });
              appendAssets('/', false);
            };
          }
          link.setAttribute('data-nf-asset', '1');
          head.appendChild(link);
        });
        var sc = document.createElement('script');
        sc.src = prefix + scriptSrc;
        sc.defer = true;
        sc.setAttribute('data-nf-asset', '1');
        head.appendChild(sc);
      }

      appendAssets(isDirect ? '' : root, !isDirect && root !== '/');
    })();
  </script>
  <noscript>
${noscriptLinks}
  </noscript>`;
  }

  return `  <script>
    (function () {
      var styles = ${stylesJson};
      var scriptSrc = 'scripts/site.js';
      var isFile = window.location.protocol === 'file:';
      var path = window.location.pathname || '/';
      var isDirect = isFile || /\\/404\\.html$/i.test(path);
      var prefix = '../';

      if (!isDirect) {
        var idx = path.toLowerCase().indexOf('/en/');
        if (idx !== -1) {
          var root = path.slice(0, idx + 1);
          var base = document.createElement('base');
          base.href = root + 'en/';
          document.head.appendChild(base);
          prefix = root;
        }
      }

      var head = document.head;
      var fav = document.querySelector('link[rel="icon"]');
      if (fav) fav.href = prefix + 'assets/img/favicon.svg';
      styles.forEach(function (href) {
        var link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = prefix + href;
        head.appendChild(link);
      });
      var sc = document.createElement('script');
      sc.src = prefix + scriptSrc;
      sc.defer = true;
      head.appendChild(sc);
    })();
  </script>
  <noscript>
${noscriptLinks}
  </noscript>`;
}

function renderNotFoundPage({ t, basePath = '', langSwitchHref = '', isRoot404 = false }) {
  const nf = t.notFound;
  const linkOpts = { isHome: false, homeHref: t.site.homeHref };

  const quickLinksHtml = nf.quickLinks
    .map(
      (link) => `<li>
          <a href="${escapeHtml(resolveHref(link.href, basePath, linkOpts))}">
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
              href: resolveHref(nf.primaryCta.href, basePath, linkOpts),
            })}
            ${button({
              variant: 'secondary',
              label: nf.secondaryCta.label,
              href: resolveHref(nf.secondaryCta.href, basePath, linkOpts),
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

  const seo = getPageSeo(null, t.lang);

  return pageLayout({
    lang: t.lang,
    siteName: t.site.name,
    title: t.meta.notFoundTitle,
    description: t.meta.notFoundDescription,
    basePath,
    bodyClass: 'inner-page',
    skipLabel: t.meta.skipToMain,
    noindex: true,
    ogImageUrl: seo.ogImageUrl,
    ogImageWidth: seo.ogImageWidth,
    ogImageHeight: seo.ogImageHeight,
    ogImageAlt: t.meta.ogImageAlt,
    styles: [],
    headPrefix: buildNotFoundAssetLoader({ basePath, isRoot404 }),
    headerHtml: siteHeader({ t, basePath, activeNav: null, isHome: false, langSwitchHref }),
    mainHtml,
    footerHtml: siteFooter({ t, basePath, isHome: false }),
    scripts: [],
  });
}

module.exports = renderNotFoundPage;
