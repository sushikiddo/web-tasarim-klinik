'use strict';

const { escapeHtml, resolveHref } = require('./html');
const { logoMark } = require('./icons');

function siteFooter({ t, basePath = '' }) {
  const brandHref = basePath ? `${basePath}index.html` : './';

  const colsHtml = t.footer.columns
    .map((col, idx) => {
      const linksHtml = col.links
        .map((link) => {
          const href = resolveHref(link.href, basePath);
          return `<li><a href="${escapeHtml(href)}">${escapeHtml(link.label)}</a></li>`;
        })
        .join('\n          ');

      return `<div class="footer-col footer-col--${idx + 1}">
        <h2>${escapeHtml(col.title)}</h2>
        <ul>
          ${linksHtml}
        </ul>
      </div>`;
    })
    .join('\n      ');

  return `<footer class="site-footer">
  <div class="container">
    <div class="footer-top">
      <div class="footer-brand">
        <a class="footer-logo" href="${escapeHtml(brandHref)}">
          ${logoMark({ size: 30, inverted: true })}
          <span>${escapeHtml(t.site.name)}</span>
        </a>
        <p class="footer-address">
          ${escapeHtml(t.site.address)}<br>
          <a href="${escapeHtml(t.site.phoneHref)}">${escapeHtml(t.site.phone)}</a>
        </p>
      </div>

      ${colsHtml}
    </div>

    <div class="footer-bottom">
      <p>${escapeHtml(t.footer.copyright)}</p>
      <p class="footer-school-note">${escapeHtml(t.footer.schoolNote)}</p>
    </div>
  </div>
</footer>`;
}

module.exports = siteFooter;
