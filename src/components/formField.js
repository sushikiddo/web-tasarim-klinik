'use strict';

const { escapeHtml, renderAttrs } = require('./html');
const { icon } = require('./icons');

// Stil rehberi form elemanları (metin 48px, seçim 48px, onay kutusu 44px)
function formField({
  type = 'text',
  id,
  name,
  label,
  placeholder = '',
  value = '',
  required = false,
  options = [],
  checked = false,
  hint = '',
  attrs = {},
}) {
  const fieldName = name || id;

  if (type === 'checkbox') {
    return `<div class="form-field form-field--checkbox">
  <label class="form-check" for="${escapeHtml(id)}">
    <input class="form-check__input" type="checkbox" id="${escapeHtml(id)}" name="${escapeHtml(fieldName)}"${checked ? ' checked' : ''}${required ? ' required' : ''}${renderAttrs(attrs)}>
    <span class="form-check__box" aria-hidden="true">${icon('check', { size: 14, strokeWidth: 1.8 })}</span>
    <span class="form-check__label">${escapeHtml(label)}</span>
  </label>
  <p class="form-error" data-error-for="${escapeHtml(id)}" role="alert" hidden></p>
</div>`;
  }

  if (type === 'select') {
    const optionsHtml = options
      .map((opt) => {
        const optVal = typeof opt === 'string' ? opt : opt.value;
        const optLabel = typeof opt === 'string' ? opt : opt.label;
        const selected = optVal === value ? ' selected' : '';
        return `<option value="${escapeHtml(optVal)}"${selected}>${escapeHtml(optLabel)}</option>`;
      })
      .join('\n      ');

    return `<div class="form-field">
  <label class="form-label" for="${escapeHtml(id)}">${escapeHtml(label)}</label>
  <div class="form-select-wrap">
    <select class="form-control form-control--select" id="${escapeHtml(id)}" name="${escapeHtml(fieldName)}"${required ? ' required' : ''}${renderAttrs(attrs)}>
      ${optionsHtml}
    </select>
    <span class="form-select-icon" aria-hidden="true">${icon('chevronDown', { size: 16 })}</span>
  </div>
  ${hint ? `<p class="form-hint">${escapeHtml(hint)}</p>` : ''}
  <p class="form-error" data-error-for="${escapeHtml(id)}" role="alert" hidden></p>
</div>`;
  }

  if (type === 'textarea') {
    return `<div class="form-field">
  <label class="form-label" for="${escapeHtml(id)}">${escapeHtml(label)}</label>
  <textarea class="form-control form-control--textarea" id="${escapeHtml(id)}" name="${escapeHtml(fieldName)}" placeholder="${escapeHtml(placeholder)}"${required ? ' required' : ''}${renderAttrs(attrs)}>${escapeHtml(value)}</textarea>
  ${hint ? `<p class="form-hint">${escapeHtml(hint)}</p>` : ''}
  <p class="form-error" data-error-for="${escapeHtml(id)}" role="alert" hidden></p>
</div>`;
  }

  return `<div class="form-field">
  <label class="form-label" for="${escapeHtml(id)}">${escapeHtml(label)}</label>
  <input class="form-control" type="${escapeHtml(type)}" id="${escapeHtml(id)}" name="${escapeHtml(fieldName)}" value="${escapeHtml(value)}" placeholder="${escapeHtml(placeholder)}"${required ? ' required' : ''}${renderAttrs(attrs)}>
  ${hint ? `<p class="form-hint">${escapeHtml(hint)}</p>` : ''}
  <p class="form-error" data-error-for="${escapeHtml(id)}" role="alert" hidden></p>
</div>`;
}

module.exports = formField;
