'use strict';

const { escapeHtml } = require('./html');

// lib/kroki.js ile birebir koordinat ve oranlarda şematik konum krokisi (737 x 420)
function locationMap(k) {
  return `<div class="kroki-wrap">
  <svg class="kroki-svg" viewBox="0 0 737 420" role="img" aria-label="${escapeHtml(k.ariaLabel)}">
    <!-- 1. Zemin kâğıdı -->
    <rect x="0.5" y="0.5" width="736" height="419" rx="2" fill="#FAF8F3" stroke="rgba(28, 31, 30, 0.25)" stroke-width="1"/>

    <!-- 2. Yollar -->
    <g>
      <!-- Sol yan sokak -->
      <rect x="76" y="96" width="36" height="202" fill="#F4F1EA"/>
      <line x1="76.5" y1="96" x2="76.5" y2="298" stroke="rgba(28, 31, 30, 0.16)" stroke-width="1"/>
      <line x1="112.5" y1="96" x2="112.5" y2="298" stroke="rgba(28, 31, 30, 0.16)" stroke-width="1"/>

      <!-- Sağ yan sokak -->
      <rect x="624" y="96" width="36" height="202" fill="#F4F1EA"/>
      <line x1="624.5" y1="96" x2="624.5" y2="298" stroke="rgba(28, 31, 30, 0.16)" stroke-width="1"/>
      <line x1="660.5" y1="96" x2="660.5" y2="298" stroke="rgba(28, 31, 30, 0.16)" stroke-width="1"/>

      <!-- Arka sokak -->
      <rect x="1" y="62" width="735" height="34" fill="#F4F1EA"/>
      <line x1="1" y1="62.5" x2="736" y2="62.5" stroke="rgba(28, 31, 30, 0.25)" stroke-width="1"/>
      <line x1="1" y1="96.5" x2="736" y2="96.5" stroke="rgba(28, 31, 30, 0.25)" stroke-width="1"/>
      <text x="124" y="83" class="kroki-mono kroki-mono--muted" letter-spacing="0.54">${escapeHtml(k.backStreet)}</text>

      <!-- Lara Caddesi -->
      <rect x="1" y="298" width="735" height="64" fill="#ECE8DF"/>
      <line x1="1" y1="298.5" x2="736" y2="298.5" stroke="rgba(28, 31, 30, 0.48)" stroke-width="1"/>
      <line x1="1" y1="362.5" x2="736" y2="362.5" stroke="rgba(28, 31, 30, 0.48)" stroke-width="1"/>
      <line x1="16" y1="330.5" x2="721" y2="330.5" stroke="rgba(28, 31, 30, 0.28)" stroke-width="1" stroke-dasharray="12 8"/>
      <text x="368" y="350" text-anchor="middle" class="kroki-mono kroki-mono--ink" letter-spacing="0.84">${escapeHtml(k.mainStreet)}</text>
    </g>

    <!-- 3. Çevre parseller -->
    <g>
      <rect x="130" y="114" width="104" height="134" rx="2" fill="#ECE8DF" stroke="rgba(28, 31, 30, 0.16)" stroke-width="1"/>
      <rect x="502" y="114" width="104" height="134" rx="2" fill="#ECE8DF" stroke="rgba(28, 31, 30, 0.16)" stroke-width="1"/>
      <rect x="252" y="102" width="232" height="186" rx="2" fill="none" stroke="rgba(28, 31, 30, 0.16)" stroke-width="1" stroke-dasharray="4 4"/>
      <text x="16" y="33" class="kroki-mono kroki-mono--muted" letter-spacing="0.48">${escapeHtml(k.neighborhood)}</text>
    </g>

    <!-- 4. Otopark alanı ve giriş oku -->
    <g>
      <rect x="268" y="106" width="200" height="44" rx="2" fill="#F4F1EA" stroke="rgba(28, 31, 30, 0.25)" stroke-width="1" stroke-dasharray="4 3"/>
      <line x1="320.5" y1="112" x2="320.5" y2="144" stroke="rgba(28, 31, 30, 0.16)" stroke-width="1"/>
      <line x1="336.5" y1="112" x2="336.5" y2="144" stroke="rgba(28, 31, 30, 0.16)" stroke-width="1"/>
      <line x1="352.5" y1="112" x2="352.5" y2="144" stroke="rgba(28, 31, 30, 0.16)" stroke-width="1"/>

      <rect x="278" y="117" width="22" height="22" rx="2" fill="#FAF8F3" stroke="#1C1F1E" stroke-width="1.2"/>
      <text x="289" y="132" text-anchor="middle" class="kroki-mono kroki-mono--ink">P</text>

      <line x1="368" y1="48" x2="368" y2="122" stroke="#1C1F1E" stroke-width="1.8"/>
      <polyline points="363,116 368,123 373,116" fill="none" stroke="#1C1F1E" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="miter"/>

      <text x="368" y="37" text-anchor="middle" class="kroki-mono kroki-mono--ink" letter-spacing="0.36">${escapeHtml(k.parkingEntry)}</text>
      <text x="462" y="132" text-anchor="end" class="kroki-sans kroki-sans--muted">${escapeHtml(k.parkingFree)}</text>
    </g>

    <!-- 5. Klinik binası -->
    <g>
      <rect x="268" y="158" width="200" height="96" rx="2" fill="#1C1F1E"/>
      <rect x="300.5" y="189.5" width="8" height="33" fill="#FAF8F3"/>
      <rect x="288" y="202" width="33" height="8" fill="#FAF8F3"/>
      <text x="335" y="198" class="kroki-display">${escapeHtml(k.buildingName)}</text>
      <text x="335" y="220" class="kroki-mono kroki-mono--on-dark">${escapeHtml(k.buildingNo)}</text>
    </g>

    <!-- 6. Ana giriş -->
    <g>
      <line x1="368" y1="294" x2="368" y2="260" stroke="#1C1F1E" stroke-width="2"/>
      <polyline points="363,267 368,259 373,267" fill="none" stroke="#1C1F1E" stroke-width="2" stroke-linecap="square" stroke-linejoin="miter"/>
      <text x="380" y="282" class="kroki-mono kroki-mono--ink" letter-spacing="0.36">${escapeHtml(k.mainEntry)}</text>
    </g>

    <!-- 7. Otobüs durağı -->
    <g>
      <rect x="130" y="268" width="22" height="22" rx="2" fill="#1C1F1E"/>
      <text x="141" y="283" text-anchor="middle" class="kroki-mono kroki-mono--paper">${escapeHtml(k.busStopLetter)}</text>
      <line x1="141" y1="290" x2="141" y2="298" stroke="#1C1F1E" stroke-width="1.2"/>
      <text x="160" y="283" class="kroki-sans kroki-sans--ink">${escapeHtml(k.busStopLabel)}</text>
    </g>

    <!-- 8. Kuzey oku -->
    <g>
      <text x="698" y="24" text-anchor="middle" class="kroki-mono kroki-mono--ink">${escapeHtml(k.northLetter)}</text>
      <line x1="698" y1="52" x2="698" y2="28" stroke="#1C1F1E" stroke-width="1.5"/>
      <polyline points="693,35 698,28 703,35" fill="none" stroke="#1C1F1E" stroke-width="1.5" stroke-linecap="square" stroke-linejoin="miter"/>
    </g>

    <!-- 9. Alt bilgi ve ölçek notu -->
    <g>
      <text x="16" y="395" class="kroki-sans kroki-sans--muted">${escapeHtml(k.bottomAddress)}</text>
      <text x="721" y="395" text-anchor="end" class="kroki-mono kroki-mono--muted">${escapeHtml(k.scaleNote)}</text>
    </g>
  </svg>
</div>`;
}

module.exports = locationMap;
