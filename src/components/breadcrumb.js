'use strict';

const { escapeHtml, resolveHref } = require('./html');

// İç sayfaların üstünde tek satır ekmek kırıntısı (web.js drawBreadcrumb)
function breadcrumb(items, { basePath = '', ariaLabel = 'Sayfa konumu' } = {}) {
  const listHtml = items
    .map((item, idx) => {
      const isLast = idx === items.length - 1;
      if (isLast || !item.href) {
        return `<li class="breadcrumb__item" aria-current="page"><span>${escapeHtml(item.label)}</span></li>`;
      }
      const href = resolveHref(item.href, basePath);
      return `<li class="breadcrumb__item"><a href="${escapeHtml(href)}">${escapeHtml(item.label)}</a></li>`;
    })
    .join('\n      ');

  return `<nav class="breadcrumb" aria-label="${escapeHtml(ariaLabel)}">
    <ol class="breadcrumb__list">
      ${listHtml}
    </ol>
  </nav>`;
}

module.exports = breadcrumb;
