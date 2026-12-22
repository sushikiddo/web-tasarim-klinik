'use strict';

(function () {
  // 1. Üst bar Bölümler açılır menüsü (web-comp-02_menu_acik)
  const dropdownTrigger = document.getElementById('bolumler-trigger');
  const dropdownPanel = document.getElementById('bolumler-dropdown');

  function setDropdownOpen(open) {
    if (!dropdownTrigger || !dropdownPanel) return;
    dropdownTrigger.setAttribute('aria-expanded', open ? 'true' : 'false');
    dropdownPanel.hidden = !open;
  }

  if (dropdownTrigger && dropdownPanel) {
    dropdownTrigger.addEventListener('click', () => {
      const isOpen = dropdownTrigger.getAttribute('aria-expanded') === 'true';
      setDropdownOpen(!isOpen);
    });

    dropdownPanel.querySelectorAll('[data-dropdown-close]').forEach((link) => {
      link.addEventListener('click', () => {
        setDropdownOpen(false);
      });
    });

    document.addEventListener('click', (ev) => {
      if (dropdownPanel.hidden) return;
      if (dropdownTrigger.contains(ev.target) || dropdownPanel.contains(ev.target)) return;
      setDropdownOpen(false);
    });

    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && !dropdownPanel.hidden) {
        setDropdownOpen(false);
        dropdownTrigger.focus();
      }
    });
  }

  // 2. Bugün açık bölümler kat filtresi + seçili kat planı paneli (web-comp-04_kat_2_secili)
  const filterButtons = Array.from(document.querySelectorAll('.floor-filter .filter-btn'));
  const tableRows = Array.from(document.querySelectorAll('#dept-table tbody tr'));
  const floorPanels = Array.from(document.querySelectorAll('[data-floor-panel]'));
  const filterStatus = document.getElementById('filter-status');

  function applyFloorFilter(selectedFloor) {
    filterButtons.forEach((btn) => {
      const active = btn.dataset.floor === selectedFloor;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.classList.toggle('is-active', active);
    });

    let lastVisible = null;
    tableRows.forEach((row) => {
      const visible = selectedFloor === 'all' || row.dataset.floor === selectedFloor;
      row.hidden = !visible;
      row.classList.remove('is-last-visible');
      if (visible) {
        lastVisible = row;
      }
    });

    if (lastVisible) {
      lastVisible.classList.add('is-last-visible');
    }

    let statusText = '';
    floorPanels.forEach((panel) => {
      const match = selectedFloor !== 'all' && panel.dataset.floorPanel === selectedFloor;
      panel.hidden = !match;
      if (match) {
        statusText = panel.dataset.status || '';
      }
    });

    if (filterStatus) {
      filterStatus.textContent = statusText;
      filterStatus.hidden = !statusText;
    }
  }

  if (filterButtons.length > 0 && tableRows.length > 0) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        applyFloorFilter(btn.dataset.floor || 'all');
      });
    });

    document.querySelectorAll('[data-filter-reset]').forEach((resetBtn) => {
      resetBtn.addEventListener('click', () => {
        applyFloorFilter('all');
      });
    });

    applyFloorFilter('all');
  }

  // 3. Mobil menü linkine tıklanınca <details> açılır listesini kapat
  const mobileMenu = document.querySelector('.mobile-menu');
  if (mobileMenu) {
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.open = false;
      });
    });
  }

  // 4. PNG modunda leader çizgilerini bina-kesit.json noktalarına hizala
  const PNG_POINTS = {
    K3: [1207.3 / 1600, 366.4 / 1400],
    K2: [1207.3 / 1600, 632.8 / 1400],
    K1: [1207.3 / 1600, 899.2 / 1400],
    Z: [1207.3 / 1600, 1165.6 / 1400],
  };

  const stage = document.getElementById('hero-stage');
  const modelBox = document.getElementById('bina-model-box');
  const svg = document.getElementById('hero-leaders');

  function syncPngLeaders() {
    if (!stage || !modelBox || !svg) return;
    if (modelBox.classList.contains('is-3d-ready')) return;
    if (window.getComputedStyle(svg).display === 'none') return;

    const stageRect = stage.getBoundingClientRect();
    const boxRect = modelBox.getBoundingClientRect();
    if (stageRect.width <= 0 || stageRect.height <= 0 || boxRect.width <= 0) return;

    svg.setAttribute('viewBox', `0 0 ${stageRect.width.toFixed(1)} ${stageRect.height.toFixed(1)}`);

    Object.entries(PNG_POINTS).forEach(([code, [nx, ny]]) => {
      const group = svg.querySelector(`[data-leader="${code}"]`);
      const badge = stage.querySelector(`.floor-rail-item[data-floor="${code}"] .floor-badge`);
      if (!group || !badge) return;

      const badgeRect = badge.getBoundingClientRect();
      const ptX = boxRect.left - stageRect.left + nx * boxRect.width;
      const ptY = boxRect.top - stageRect.top + ny * boxRect.height;
      const lineStartX = badgeRect.left - stageRect.left - 10;
      const badgeCenterY = badgeRect.top - stageRect.top + badgeRect.height * 0.5;
      const elbowX = Math.max(ptX + 18, lineStartX - 24);

      const poly = group.querySelector('polyline');
      const dot = group.querySelector('circle');
      if (poly) {
        poly.setAttribute(
          'points',
          `${lineStartX.toFixed(1)},${badgeCenterY.toFixed(1)} ${elbowX.toFixed(1)},${badgeCenterY.toFixed(1)} ${ptX.toFixed(1)},${ptY.toFixed(1)}`
        );
      }
      if (dot) {
        dot.setAttribute('cx', ptX.toFixed(1));
        dot.setAttribute('cy', ptY.toFixed(1));
      }
    });
  }

  window.addEventListener('resize', syncPngLeaders, { passive: true });
  window.addEventListener('load', syncPngLeaders, { once: true });
  syncPngLeaders();

  // 5. HTTP üzerinden açıldığında 3B bina modülünü yükle (file:// protokolünde PNG kalır)
  const selfScript = document.currentScript;
  const bina3dSrc = selfScript && selfScript.dataset.bina3d;
  if (bina3dSrc && modelBox && window.location.protocol !== 'file:') {
    const modScript = document.createElement('script');
    modScript.type = 'module';
    modScript.src = bina3dSrc;
    document.body.appendChild(modScript);
  }
})();
