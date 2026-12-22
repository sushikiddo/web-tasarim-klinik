'use strict';

const { escapeHtml } = require('./html');

function sectionHead({ code, title, headingId, rightNote = null }) {
  if (rightNote) {
    return `<div class="section-head section-head--split">
  <div class="section-head__main">
    <span class="section-code" aria-hidden="true">${escapeHtml(code)}</span>
    <h2 id="${escapeHtml(headingId)}">${escapeHtml(title)}</h2>
  </div>
  <span class="section-right-note">${escapeHtml(rightNote)}</span>
</div>`;
  }

  return `<div class="section-head">
  <span class="section-code" aria-hidden="true">${escapeHtml(code)}</span>
  <h2 id="${escapeHtml(headingId)}">${escapeHtml(title)}</h2>
</div>`;
}

module.exports = sectionHead;
