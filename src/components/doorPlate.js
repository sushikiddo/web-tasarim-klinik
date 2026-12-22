'use strict';

const { escapeHtml } = require('./html');

const FLOOR_CLASS = {
  Z: 'floor-z',
  K1: 'floor-k1',
  K2: 'floor-k2',
  K3: 'floor-k3',
};

// Hastane yönlendirme diliyle kapı tabelası (kapiTabelasi.js: 85x85 liste, 120x120 detay)
function doorPlate({ floor, room, size = 'list', className = '' }) {
  const colorClass = FLOOR_CLASS[floor];
  if (!colorClass) {
    throw new RangeError(`Geçersiz kat kodu: ${floor}`);
  }
  const sizeClass = size === 'detail' ? 'door-plate--detail' : 'door-plate--list';
  const roomText = String(room).trim();
  const longClass = roomText.length > 3 ? 'is-long' : '';
  const classes = ['door-plate', colorClass, sizeClass, longClass, className]
    .filter(Boolean)
    .join(' ');

  return `<div class="${escapeHtml(classes)}" aria-hidden="true">
  <span class="door-plate__floor">${escapeHtml(floor)}</span>
  <span class="door-plate__divider"></span>
  <span class="door-plate__room">${escapeHtml(roomText)}</span>
</div>`;
}

module.exports = doorPlate;
