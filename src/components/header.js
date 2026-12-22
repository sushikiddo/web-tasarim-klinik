'use strict';

const { escapeHtml, resolveHref, resolveBrandHref } = require('./html');
const { logoMark, icon } = require('./icons');
const button = require('./button');
const floorBadge = require('./floorBadge');

function renderLangSwitch({ t, langSwitchHref, className = '' }) {
  if (!langSwitchHref) return '';
  const ls = t.header.langSwitch;
  const isTr = t.lang === 'tr';
  const classes = ['lang-switch', className].filter(Boolean).join(' ');

  const trItem = isTr
    ? '<span class="lang-switch__item is-active" aria-current="true">TR</span>'
    : `<a class="lang-switch__item" href="${escapeHtml(langSwitchHref)}" lang="tr" hreflang="tr" aria-label="${escapeHtml(ls.switchToTr)}">TR</a>`;

  const enItem = isTr
    ? `<a class="lang-switch__item" href="${escapeHtml(langSwitchHref)}" lang="en" hreflang="en" aria-label="${escapeHtml(ls.switchToEn)}">EN</a>`
    : '<span class="lang-switch__item is-active" aria-current="true">EN</span>';

  return `<div class="${escapeHtml(classes)}" role="group" aria-label="${escapeHtml(ls.ariaLabel)}">
        ${trItem}
        <span class="lang-switch__sep" aria-hidden="true">/</span>
        ${enItem}
      </div>`;
}

function renderMobileTopBar({ t, basePath, mobileBar, isHome }) {
  const linkOpts = { isHome, homeHref: t.site.homeHref };

  if (mobileBar === 'home') {
    const mh = t.mobile.home;
    const mm = t.mobile.menu;
    return `<div class="mobile-app-bar mobile-app-bar--home">
    <div class="container mobile-app-bar__inner">
      <button
        type="button"
        class="m-icon-btn"
        data-mobile-menu-open
        aria-expanded="false"
        aria-controls="mobile-menu-drawer"
        aria-label="${escapeHtml(mm.openLabel)}">
        ${icon('menu', { size: 20, strokeWidth: 1.6 })}
      </button>
      <div class="mobile-app-bar__greet">
        <p class="mobile-app-bar__hello">${escapeHtml(mh.greeting)}</p>
        <p class="mobile-app-bar__date">${escapeHtml(mh.todayLabel)}</p>
      </div>
      <a class="m-icon-btn m-icon-btn--bell" href="#sonuc" aria-label="${escapeHtml(mh.notifAriaLabel)}">
        ${icon('bell', { size: 20, strokeWidth: 1.5 })}
        <span class="m-bell-dot" aria-hidden="true"></span>
      </a>
    </div>
  </div>`;
  }

  if (mobileBar === 'detail') {
    const md = t.mobile.appointmentDetail;
    const backHref = resolveHref(t.site.homeHref, basePath, linkOpts);
    return `<div class="mobile-app-bar mobile-app-bar--detail">
    <div class="container mobile-app-bar__inner mobile-app-bar__inner--detail">
      <a class="m-icon-btn" href="${escapeHtml(backHref)}" aria-label="${escapeHtml(md.backAriaLabel)}">
        ${icon('chevronLeft', { size: 20, strokeWidth: 1.6 })}
      </a>
      <p class="mobile-app-bar__title">${escapeHtml(md.title)}</p>
      <span class="mobile-app-bar__queue">${escapeHtml(md.queue)}</span>
    </div>
  </div>`;
  }

  return '';
}

function renderMobileDrawer({ t, basePath, activeNav, isHome, langSwitchHref }) {
  const mm = t.mobile.menu;
  const linkOpts = { isHome, homeHref: t.site.homeHref };
  const brandHref = resolveBrandHref(t.site.homeHref, basePath, { isHome });
  const ctaResolvedHref = resolveHref(t.header.ctaHref, basePath, linkOpts);
  const drawerLangHtml = renderLangSwitch({ t, langSwitchHref, className: 'lang-switch--drawer' });

  const navRowsHtml = mm.navItems
    .map((item) => {
      const isCurrent = (item.slug === 'home' && isHome) || (activeNav && activeNav === item.slug);
      const href =
        item.slug === 'home'
          ? brandHref
          : resolveHref(item.href, basePath, linkOpts);
      const metaHtml = item.meta
        ? `<span class="m-drawer-row__meta">${escapeHtml(item.meta)}</span>`
        : '';

      return `<li>
          <a class="m-drawer-row${isCurrent ? ' is-active' : ''}" href="${escapeHtml(href)}"${isCurrent ? ' aria-current="page"' : ''} data-mobile-menu-link>
            <span class="m-drawer-row__label">${escapeHtml(item.label)}</span>
            <span class="m-drawer-row__right">
              ${metaHtml}
              ${icon('chevronRight', { size: 16, strokeWidth: 1.5, className: 'm-drawer-chevron' })}
            </span>
          </a>
        </li>`;
    })
    .join('\n        ');

  const floorRowsHtml = mm.floorRows
    .map((fr) => {
      const floorKey = fr.code.toLowerCase();
      const isCurrent = Boolean(fr.isCardiology && activeNav === 'bolumler');
      const href = resolveHref(fr.href, basePath, linkOpts);

      return `<li>
          <a class="m-drawer-floor${isCurrent ? ' is-active' : ''}" href="${escapeHtml(href)}"${isCurrent ? ' aria-current="page"' : ''} data-mobile-menu-link>
            <span class="m-drawer-floor__bar floor-${floorKey}" aria-hidden="true"></span>
            ${floorBadge(fr.code)}
            <span class="m-drawer-floor__text">
              <span class="m-drawer-floor__name">${escapeHtml(fr.label)}</span>
              <span class="m-drawer-floor__summary">${escapeHtml(fr.summary)}</span>
            </span>
            ${icon('chevronRight', { size: 16, strokeWidth: 1.5, className: 'm-drawer-chevron' })}
          </a>
        </li>`;
    })
    .join('\n        ');

  return `<div
  class="mobile-drawer"
  id="mobile-menu-drawer"
  role="dialog"
  aria-modal="true"
  aria-label="${escapeHtml(mm.dialogLabel)}"
  hidden>
  <div class="mobile-drawer__panel">
    <div class="mobile-drawer__head">
      <a class="brand" href="${escapeHtml(brandHref)}" data-mobile-menu-link>
        ${logoMark({ size: 36, inverted: false })}
        <span class="brand-name brand-name--drawer">${escapeHtml(t.site.name)}</span>
      </a>
      <div class="mobile-drawer__head-tools">
        ${drawerLangHtml}
        <button
          type="button"
          class="m-icon-btn"
          id="mobile-menu-close"
          data-mobile-menu-close
          aria-label="${escapeHtml(mm.closeLabel)}">
          ${icon('close', { size: 20, strokeWidth: 1.6 })}
        </button>
      </div>
    </div>

    <nav class="mobile-drawer__nav" aria-label="${escapeHtml(t.header.mobileNavLabel)}">
      <p class="m-section-label">${escapeHtml(mm.sectionMenu)}</p>
      <ul class="m-drawer-list">
        ${navRowsHtml}
      </ul>

      <p class="m-section-label m-section-label--floors">${escapeHtml(mm.sectionFloors)}</p>
      <ul class="m-drawer-list">
        ${floorRowsHtml}
      </ul>
    </nav>

    <div class="mobile-drawer__footer">
      <p class="m-drawer-hours">${escapeHtml(mm.hoursSummary)}</p>
      <div class="m-drawer-actions">
        ${button({
          variant: 'secondary',
          label: t.site.phone,
          href: t.site.phoneHref,
          icon: 'phone',
          iconSize: 16,
          className: 'btn--drawer',
          attrs: { 'data-mobile-menu-link': true },
        })}
        ${button({
          variant: 'primary',
          label: t.header.ctaLabel,
          href: ctaResolvedHref,
          className: 'btn--drawer',
          attrs: { 'data-mobile-menu-link': true },
        })}
      </div>
      <p class="m-drawer-emergency">${escapeHtml(mm.emergencyShort)}</p>
    </div>
  </div>
</div>`;
}

function siteHeader({ t, basePath = '', activeNav = null, isHome = false, langSwitchHref = '', mobileBar = 'default' }) {
  const linkOpts = { isHome, homeHref: t.site.homeHref };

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
      const href = resolveHref(item.href, basePath, linkOpts);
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
          const href = resolveHref(it.href, basePath, linkOpts);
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

  const brandHref = resolveBrandHref(t.site.homeHref, basePath, { isHome });
  const ctaResolvedHref = resolveHref(t.header.ctaHref, basePath, linkOpts);
  const allLinkResolvedHref = resolveHref(t.header.dropdown.allLinkHref, basePath, linkOpts);
  const desktopLangHtml = renderLangSwitch({ t, langSwitchHref });
  const mobileBarLangHtml = renderLangSwitch({ t, langSwitchHref, className: 'lang-switch--mobile' });
  const mobileTopBarHtml = renderMobileTopBar({ t, basePath, mobileBar, isHome });
  const headerClass = mobileBar !== 'default' ? `site-header site-header--mobile-${mobileBar}` : 'site-header';

  return `<header class="${headerClass}" id="top">
  ${mobileTopBarHtml}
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
      ${desktopLangHtml}
      ${button({
        variant: 'primary',
        label: t.header.ctaLabel,
        href: ctaResolvedHref,
        className: 'btn--header',
      })}
    </div>

    <div class="mobile-header-tools">
      ${mobileBarLangHtml}
      ${button({
        variant: 'primary',
        label: t.header.ctaLabel,
        href: ctaResolvedHref,
        className: 'btn--tablet-cta',
      })}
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

  <!-- Bölümler açılır menüsü (web-comp-02_menu_acik) -->
  <div class="mega-menu-shell" id="bolumler-dropdown" role="region" aria-label="${escapeHtml(t.header.dropdown.ariaLabel)}" hidden>
    <div class="container">
      <div class="mega-panel">
        <div class="mega-grid">
          ${dropdownColsHtml}
        </div>
        <div class="mega-foot">
          <a class="mega-foot__link" href="${escapeHtml(allLinkResolvedHref)}" data-dropdown-close>${escapeHtml(t.header.dropdown.allLinkLabel)}</a>
          <span class="mega-foot__note">${escapeHtml(t.header.dropdown.elevatorNote)}</span>
        </div>
      </div>
    </div>
  </div>

  <!-- Mobil tam ekran menü (mobil-ekran2) -->
  ${renderMobileDrawer({ t, basePath, activeNav, isHome, langSwitchHref })}
</header>`;
}

siteHeader.renderLangSwitch = renderLangSwitch;

module.exports = siteHeader;
