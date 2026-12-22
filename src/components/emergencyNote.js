'use strict';

const { escapeHtml } = require('./html');

// Tek kırmızı uyarı notu (#B3261E yalnız 112 notunda — web.js drawEmergencyNote)
function emergencyNote(text, { className = '' } = {}) {
  const classes = ['emergency-note', className].filter(Boolean).join(' ');
  return `<p class="${escapeHtml(classes)}">${escapeHtml(text)}</p>`;
}

module.exports = emergencyNote;
