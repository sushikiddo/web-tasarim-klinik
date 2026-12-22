'use strict';

const { escapeHtml } = require('./html');

const FLOOR_CLASS = {
  Z: 'floor-z',
  K1: 'floor-k1',
  K2: 'floor-k2',
  K3: 'floor-k3',
};

function floorBadge(code, { className = '' } = {}) {
  const colorClass = FLOOR_CLASS[code];
  if (!colorClass) {
    throw new RangeError(`Geçersiz kat kodu: ${code}`);
  }
  const classes = ['floor-badge', colorClass, className].filter(Boolean).join(' ');
  return `<span class="${escapeHtml(classes)}">${escapeHtml(code)}</span>`;
}

module.exports = floorBadge;
