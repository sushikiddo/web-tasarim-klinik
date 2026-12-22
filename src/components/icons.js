'use strict';

const { escapeHtml } = require('./html');

function logoMark({ size = 36, inverted = false, className = 'logo-mark' } = {}) {
  const bg = inverted ? '#FAF8F3' : '#1C1F1E';
  const cross = inverted ? '#1C1F1E' : '#FAF8F3';
  return `<svg class="${escapeHtml(className)}" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true">
  <rect width="32" height="32" rx="2" fill="${bg}"/>
  <rect x="13.75" y="8" width="4.5" height="16" fill="${cross}"/>
  <rect x="8" y="13.75" width="16" height="4.5" fill="${cross}"/>
</svg>`;
}

const ICON_MARKUP = {
  phone:
    '<path d="M6.8 4H9.8L11.1 8.2L8.9 9.8Q10.6 13.4 14.2 15.1L15.8 12.9L20 14.2V17.2Q20 20 16.8 20Q4 19 4 7.2Q4 4 6.8 4Z"/>',
  rotate3d:
    '<path d="M19.57 14.41A8.5 4.2 0 1 1 19.57 10.59"/><path d="M16.8 11.4L20 13.6L17.5 16.4"/><path d="M12 4.5V8.3"/>',
  calendar:
    '<rect x="3.5" y="5" width="17" height="15.5" rx="1.5"/><path d="M3.5 9.8H20.5M8 3V6.5M16 3V6.5"/>',
  clock:
    '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12L15.2 14"/>',
  mapPin:
    '<path d="M6.48 12.62A6.2 6.2 0 1 1 17.52 12.62L12 21Z"/><circle cx="12" cy="9.8" r="2.2"/>',
  navigation:
    '<path d="M4 11.2L20 4L12.8 20L11 13Z"/>',
  fileText:
    '<rect x="5" y="3.5" width="13.5" height="17" rx="1.5"/><path d="M8.5 9H15M8.5 12.8H15M8.5 16.5H12.5"/>',
  flask:
    '<path d="M9 3.5H15M10 3.5V9.5L5.2 18.6H18.8L14 9.5V3.5M7.4 14.5H16.6"/>',
  pill:
    '<g transform="translate(12 12) rotate(-45)"><rect x="-7.5" y="-3.5" width="15" height="7" rx="3.5"/><path d="M0 -3.5V3.5"/></g>',
  bell:
    '<path d="M6.2 15.5V10.5A5.8 5.8 0 0 1 17.8 10.5V15.5L19.5 17.5H4.5Z"/><path d="M10.5 19.3A1.5 1.5 0 0 0 13.5 19.3"/>',
  home:
    '<path d="M4 10.8L12 4L20 10.8V20H4Z"/><path d="M9.6 20V14H14.4V20"/>',
  user:
    '<circle cx="12" cy="8.2" r="3.6"/><path d="M5.2 19.8Q5.2 14.8 12 14.8Q18.8 14.8 18.8 19.8"/>',
  download:
    '<path d="M12 4.5V14.5M8 10.8L12 14.8L16 10.8M5 18.5H19"/>',
  chevronDown:
    '<path d="M6.5 9.5L12 15L17.5 9.5"/>',
  chevronRight:
    '<path d="M9.5 6.5L15 12L9.5 17.5"/>',
  chevronLeft:
    '<path d="M14.5 6.5L9 12L14.5 17.5"/>',
  menu:
    '<path d="M4 7H20M4 12H20M4 17H20"/>',
  close:
    '<path d="M6 6L18 18M18 6L6 18"/>',
  check:
    '<path d="M5.5 12.5L10 17L18.5 7.5"/>',
};

function icon(name, { size = 16, strokeWidth = 1.5, className = '' } = {}) {
  const inner = ICON_MARKUP[name];
  if (!inner) {
    throw new RangeError(`Bilinmeyen ikon: ${name}`);
  }
  const cls = className ? ` class="${escapeHtml(className)}"` : '';
  return `<svg${cls} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">${inner}</svg>`;
}

module.exports = {
  logoMark,
  icon,
};
