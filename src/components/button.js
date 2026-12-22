'use strict';

const { escapeHtml, resolveHref, renderAttrs } = require('./html');
const { icon: renderIcon } = require('./icons');

function button({
  variant = 'primary',
  label,
  href = null,
  basePath = '',
  type = 'button',
  icon = null,
  iconSize = 15,
  disabled = false,
  className = '',
  attrs = {},
}) {
  const variantClass = variant === 'secondary' ? 'btn--secondary' : 'btn--primary';
  const classes = ['btn', variantClass, className].filter(Boolean).join(' ');
  const iconHtml = icon ? renderIcon(icon, { size: iconSize }) : '';
  const content = `${iconHtml}<span>${escapeHtml(label)}</span>`;

  if (href && !disabled) {
    const finalHref = resolveHref(href, basePath);
    return `<a class="${escapeHtml(classes)}" href="${escapeHtml(finalHref)}"${renderAttrs(attrs)}>${content}</a>`;
  }

  return `<button class="${escapeHtml(classes)}" type="${escapeHtml(type)}"${disabled ? ' disabled' : ''}${renderAttrs(attrs)}>${content}</button>`;
}

module.exports = button;
