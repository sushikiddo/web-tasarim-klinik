'use strict';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveHref(href, basePath = '', { isHome = false, homeHref = 'index.html' } = {}) {
  if (!href) return '#';
  if (
    href.startsWith('#') ||
    href.startsWith('http://') ||
    href.startsWith('https://') ||
    href.startsWith('tel:') ||
    href.startsWith('mailto:')
  ) {
    return href;
  }
  if (isHome && href.startsWith(`${homeHref}#`)) {
    return href.slice(homeHref.length);
  }
  if (href.startsWith('en/') && basePath === '../') {
    return href.slice('en/'.length);
  }
  if (href.startsWith('en/') && basePath === '../../') {
    return `../${href.slice('en/'.length)}`;
  }
  return `${basePath}${href}`;
}

function resolveBrandHref(homeHref = 'index.html', basePath = '', { isHome = false } = {}) {
  if (isHome) return './';
  return resolveHref(homeHref, basePath, { isHome: false, homeHref });
}

function renderAttrs(attrs = {}) {
  return Object.entries(attrs)
    .filter(([, value]) => value !== undefined && value !== null && value !== false)
    .map(([key, value]) => (value === true ? ` ${key}` : ` ${key}="${escapeHtml(value)}"`))
    .join('');
}

module.exports = {
  escapeHtml,
  resolveHref,
  resolveBrandHref,
  renderAttrs,
};
