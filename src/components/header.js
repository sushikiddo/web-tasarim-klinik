'use strict';

const { escapeHtml, resolveHref } = require('./html');
const { logoMark, icon } = require('./icons');
const button = require('./button');
const floorBadge = require('./floorBadge');

function siteHeader({ t, basePath = '', activeNav = null }) {
  const navHtml = t.header.navItems
    .map((item) => {
      const isActive = activeNav === item.slug;
      const activeClass = isActive ? ' is-active' : '';
      if (item.hasDropdown) {
        return `<div class="nav-item nav-item--dropdown">
          <button
            type="button"
            class="nav-link nav-dropdown-trigger${activeClass}"
            id="bolumler-trigger"
            aria-expanded="false"
            aria-controls="bolumler-dropdown">
            <span>${escapeHtml(item.label)}</span>
            ${icon('chevronDown', { size: 12, strokeWidth: 1.6, className: 'nav-chevron' })}
          </button>
        </div>`;
      }
      const href = resolveHref(item.href, basePath);
      return `<div class="nav-item">
        <a class="nav-link${activeClass}" href="${escapeHtml(href)}"${isActive ? ' aria-current="page"' : ''}>${escapeHtml(item.label)}</a>
      </div>`;
    })
    .join('\n        ');

  const dropdownColsHtml = t.header.dropdown.floors
    .map((col) => {
      const floor = t.floors[col.code];
      const itemsHtml = col.items
        .map((it) => {
          const href = resolveHref(it.href, basePath);
          const hlClass = it.highlight ? ' is-highlight' : '';
          return `<li>
            <a class="mega-item${hlClass}" href="${escapeHtml(href)}" data-dropdown-close>
              <span class="mega-item__name">${escapeHtml(it.name)}</span>
              <span class="mega-item__room">${escapeHtml(it.room)}</span>
            </a>
          </li>`;
        })
        .join('\n          ');

      return `<div class="mega-col mega-col--${col.code.toLowerCase()}">
        <div class="mega-col__bar floor-${col.code.toLowerCase()}" aria-hidden="true"></div>
        <div class="mega-col__head">
          ${floorBadge(col.code)}
          <span class="mega-col__title">${escapeHtml(floor.label)}</span>
        </div>
        <ul class="mega-list">
          ${itemsHtml}
        </ul>
      </div>`;
    })
    .join('\n      ');

  const mobileLinksHtml = t.header.navItems
    .map((item) => {
      const href = resolveHref(item.href, basePath);
      const isActive = activeNav === item.slug;
      const mainLink = `<a href="${escapeHtml(href)}"${isActive ? ' aria-current="page"' : ''}>${escapeHtml(item.label)}</a>`;
      if (item.hasDropdown && t.header.mobileSubLinks && t.header.mobileSubLinks.length > 0) {
        const subLinks = t.header.mobileSubLinks
          .map(
            (sub) =>
              `<a class="mobile-menu-sub" href="${escapeHtml(resolveHref(sub.href, basePath))}">${escapeHtml(sub.label)}</a>`
          )
          .join('\n          ');
        return `${mainLink}\n          ${subLinks}`;
      }
      return mainLink;
    })
    .join('\n          ');

  const brandHref = basePath ? `${basePath}index.html` : './';

  return `<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="${escapeHtml(brandHref)}">
      ${logoMark({ size: 36, inverted: false })}
      <span class="brand-name">${escapeHtml(t.site.name)}</span>
    </a>

    <nav class="main-nav" aria-label="${escapeHtml(t.header.navLabel)}">
      ${navHtml}
    </nav>

    <div class="header-actions">
      <a class="header-phone" href="${escapeHtml(t.site.phoneHref)}">
        ${icon('phone', { size: 15, strokeWidth: 1.5 })}
        <span>${escapeHtml(t.site.phone)}</span>
      </a>
      ${button({
        variant: 'primary',
        label: t.header.ctaLabel,
        href: t.header.ctaHref,
        basePath,
        className: 'btn--header',
      })}
    </div>

    <details class="mobile-menu">
      <summary class="mobile-menu-summary">${escapeHtml(t.header.mobileMenuLabel)}</summary>
      <nav class="mobile-menu-nav" aria-label="${escapeHtml(t.header.mobileNavLabel)}">
        ${mobileLinksHtml}
        <a class="mobile-menu-phone" href="${escapeHtml(t.site.phoneHref)}">${escapeHtml(t.site.phone)}</a>
        ${button({
          variant: 'primary',
          label: t.header.ctaLabel,
          href: t.header.ctaHref,
          basePath,
          className: 'mobile-menu-cta',
        })}
      </nav>
    </details>
  </div>

  <!-- Bölümler açılır menüsü (web-comp-02_menu_acik) -->
  <div class="mega-menu-shell" id="bolumler-dropdown" role="region" aria-label="${escapeHtml(t.header.dropdown.ariaLabel)}" hidden>
    <div class="container">
      <div class="mega-panel">
        <div class="mega-grid">
          ${dropdownColsHtml}
        </div>
        <div class="mega-foot">
          <a class="mega-foot__link" href="${escapeHtml(resolveHref(t.header.dropdown.allLinkHref, basePath))}" data-dropdown-close>${escapeHtml(t.header.dropdown.allLinkLabel)}</a>
          <span class="mega-foot__note">${escapeHtml(t.header.dropdown.elevatorNote)}</span>
        </div>
      </div>
    </div>
  </div>
</header>`;
}

module.exports = siteHeader;
