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

    dropdownTrigger.addEventListener('keydown', (ev) => {
      if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        setDropdownOpen(true);
        const firstLink = dropdownPanel.querySelector('a[href]');
        if (firstLink) firstLink.focus();
      }
    });

    dropdownPanel.querySelectorAll('[data-dropdown-close]').forEach((link) => {
      link.addEventListener('click', () => {
        setDropdownOpen(false);
      });
    });

    dropdownPanel.addEventListener('focusout', (ev) => {
      if (dropdownPanel.hidden) return;
      const next = ev.relatedTarget;
      if (next && (dropdownPanel.contains(next) || dropdownTrigger.contains(next))) return;
      setDropdownOpen(false);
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

    const allFilterBtn = filterButtons.find((btn) => btn.dataset.floor === 'all') || filterButtons[0];

    document.querySelectorAll('[data-filter-reset]').forEach((resetBtn) => {
      resetBtn.addEventListener('click', () => {
        applyFloorFilter('all');
        if (allFilterBtn) allFilterBtn.focus();
      });
    });

    floorPanels.forEach((panel) => {
      panel.addEventListener('keydown', (ev) => {
        if (ev.key === 'Escape' && !panel.hidden) {
          applyFloorFilter('all');
          if (allFilterBtn) allFilterBtn.focus();
        }
      });
    });

    applyFloorFilter('all');
  }

  // 3. Tam ekran mobil hamburger menü (mobil-ekran2: X, Esc, odak tuzağı)
  const mobileDrawer = document.getElementById('mobile-menu-drawer');
  const mobileCloseBtn = document.getElementById('mobile-menu-close');
  const mobileOpenBtns = Array.from(document.querySelectorAll('[data-mobile-menu-open]'));
  const FOCUSABLE_SELECTOR =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  let lastDrawerTrigger = null;

  function getDrawerFocusables() {
    if (!mobileDrawer) return [];
    return Array.from(mobileDrawer.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
      (el) => !el.hidden && el.offsetParent !== null
    );
  }

  function setBackgroundInert(inert) {
    const targets = [
      document.querySelector('main'),
      document.querySelector('footer'),
      document.querySelector('.mobile-tab-bar'),
    ];
    targets.forEach((el) => {
      if (!el) return;
      if (inert) {
        el.setAttribute('inert', '');
      } else {
        el.removeAttribute('inert');
      }
    });
  }

  function openMobileDrawer(trigger) {
    if (!mobileDrawer) return;
    lastDrawerTrigger = trigger || null;
    mobileDrawer.hidden = false;
    document.body.classList.add('is-menu-open');
    setBackgroundInert(true);
    mobileOpenBtns.forEach((btn) => btn.setAttribute('aria-expanded', 'true'));
    if (mobileCloseBtn) {
      mobileCloseBtn.focus();
    } else {
      const focusables = getDrawerFocusables();
      if (focusables.length > 0) focusables[0].focus();
    }
  }

  function closeMobileDrawer({ restoreFocus = true } = {}) {
    if (!mobileDrawer || mobileDrawer.hidden) return;
    mobileDrawer.hidden = true;
    document.body.classList.remove('is-menu-open');
    setBackgroundInert(false);
    mobileOpenBtns.forEach((btn) => btn.setAttribute('aria-expanded', 'false'));
    if (restoreFocus && lastDrawerTrigger && typeof lastDrawerTrigger.focus === 'function') {
      lastDrawerTrigger.focus();
    }
  }

  if (mobileDrawer && mobileOpenBtns.length > 0) {
    mobileOpenBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        openMobileDrawer(btn);
      });
    });

    if (mobileCloseBtn) {
      mobileCloseBtn.addEventListener('click', () => {
        closeMobileDrawer({ restoreFocus: true });
      });
    }

    mobileDrawer.querySelectorAll('[data-mobile-menu-link]').forEach((link) => {
      link.addEventListener('click', () => {
        closeMobileDrawer({ restoreFocus: false });
      });
    });

    document.addEventListener('keydown', (ev) => {
      if (mobileDrawer.hidden) return;
      if (ev.key === 'Escape') {
        ev.preventDefault();
        closeMobileDrawer({ restoreFocus: true });
        return;
      }
      if (ev.key === 'Tab') {
        const focusables = getDrawerFocusables();
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (ev.shiftKey) {
          if (document.activeElement === first || !mobileDrawer.contains(document.activeElement)) {
            ev.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !mobileDrawer.contains(document.activeElement)) {
          ev.preventDefault();
          first.focus();
        }
      }
    });

    window.addEventListener(
      'resize',
      () => {
        if (window.innerWidth >= 960 && !mobileDrawer.hidden) {
          closeMobileDrawer({ restoreFocus: false });
        }
      },
      { passive: true }
    );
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

  // Kat rehberi: basılan kat modelde öne çıkar, ikinci basışta yerine döner (hareket bina3d.js'te)
  const heroLeaders = svg;
  const floorButtons = Array.from(document.querySelectorAll('.floor-rail-btn'));
  floorButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const wasPressed = btn.getAttribute('aria-pressed') === 'true';
      floorButtons.forEach((other) => other.setAttribute('aria-pressed', 'false'));
      if (wasPressed) {
        delete heroLeaders.dataset.secili;
      } else {
        btn.setAttribute('aria-pressed', 'true');
        heroLeaders.dataset.secili = btn.closest('[data-floor]').dataset.floor;
      }
      heroLeaders.dispatchEvent(new Event('kat-secildi'));
    });
  });

  // Rota haritası görününce yol asansörden odaya doğru çizilir. Görselin kendisi değişmez:
  // üstüne yolsuz parça konur ve maskesi yol boyunca açılır.
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const routeMaps = document.querySelectorAll('.route-map[data-rota-bos]');
  if (!reduceMotion && routeMaps.length && typeof IntersectionObserver !== 'undefined') {
    const drawIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          drawIo.unobserve(entry.target);
          const cover = entry.target.querySelector('.route-cover');
          if (!cover) return;
          cover.addEventListener('transitionend', () => cover.remove(), { once: true });
          cover.classList.add('is-drawing');
        });
      },
      { threshold: 0.6 }
    );
    // Parça, harita ekrana girmeden hazır olmalı; yetişmezse yol çizili kalır
    const loadIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const map = entry.target;
          loadIo.unobserve(map);
          const base = map.querySelector('img');
          const patch = new Image();
          patch.src = map.dataset.rotaBos;
          base.loading = 'eager';
          Promise.all([base.decode(), patch.decode()]).then(() => {
            if (map.getBoundingClientRect().top < window.innerHeight * 0.9) return;
            base.insertAdjacentHTML(
              'afterend',
              `<svg class="route-cover" viewBox="0 0 1600 1000" aria-hidden="true">
                <mask id="rota-maske" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="1000">
                  <rect width="1600" height="1000" fill="#fff"/>
                  <path d="M423 240V275L382 345L911 548L838 690" pathLength="1" fill="none" stroke="#000" stroke-width="84" stroke-linejoin="round"/>
                </mask>
                <image href="${map.dataset.rotaBos}" x="340" y="220" width="620" height="500" mask="url(#rota-maske)"/>
              </svg>`
            );
            drawIo.observe(map);
          }).catch(() => {});
        });
      },
      { rootMargin: '900px 0px' }
    );
    routeMaps.forEach((map) => loadIo.observe(map));
  }

  // 5. 3B bina modülünü sayfa yüklendikten sonra ve yalnız gerektiğinde yükle (file:// protokolünde PNG/WebP kalır)
  const selfScript = document.currentScript;
  const bina3dSrc = selfScript && selfScript.dataset.bina3d;
  if (bina3dSrc && modelBox && window.location.protocol !== 'file:') {
    let loaded3d = false;
    let loadRequested = false;
    let pageLoaded = document.readyState === 'complete';
    let modelVisible = false;
    let userInteracted = false;
    const saveData = Boolean(navigator.connection && navigator.connection.saveData);

    function inject3dModule() {
      if (loaded3d) return;
      loaded3d = true;
      const modScript = document.createElement('script');
      modScript.type = 'module';
      modScript.src = bina3dSrc;
      document.body.appendChild(modScript);
    }

    function request3dLoad({ immediate = false } = {}) {
      if (loaded3d) return;
      loadRequested = true;
      if (!pageLoaded) return;
      if (immediate) {
        inject3dModule();
        return;
      }
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(inject3dModule, { timeout: 800 });
      } else {
        window.setTimeout(inject3dModule, 120);
      }
    }

    function maybeLoadWhenVisible() {
      if (loaded3d || saveData) return;
      if (pageLoaded && userInteracted && modelVisible) {
        request3dLoad({ immediate: false });
      }
    }

    const heroVisual = modelBox.closest('.hero-visual') || modelBox;
    ['pointerdown', 'touchstart', 'focus'].forEach((evt) => {
      modelBox.addEventListener(evt, () => request3dLoad({ immediate: true }), { once: true, passive: true });
    });
    modelBox.addEventListener(
      'keydown',
      (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
          request3dLoad({ immediate: true });
        }
      },
      { once: true }
    );
    if (!saveData) {
      heroVisual.addEventListener('pointerenter', () => request3dLoad({ immediate: true }), { once: true, passive: true });
    }

    function onFirstUserGesture() {
      userInteracted = true;
      maybeLoadWhenVisible();
    }
    ['pointermove', 'scroll', 'keydown', 'touchstart'].forEach((evt) => {
      window.addEventListener(evt, onFirstUserGesture, { once: true, passive: true });
    });

    if (typeof IntersectionObserver !== 'undefined') {
      const io = new IntersectionObserver(
        (entries) => {
          modelVisible = entries.some((entry) => entry.isIntersecting);
          if (modelVisible) {
            maybeLoadWhenVisible();
          }
        },
        { rootMargin: '120px 0px' }
      );
      io.observe(modelBox);
    } else {
      modelVisible = true;
    }

    if (heroLeaders) {
      heroLeaders.addEventListener('kat-secildi', () => request3dLoad({ immediate: true }));
    }

    if (!pageLoaded) {
      window.addEventListener(
        'load',
        () => {
          pageLoaded = true;
          if (loadRequested) {
            request3dLoad({ immediate: true });
          } else {
            maybeLoadWhenVisible();
          }
        },
        { once: true }
      );
    }
  }

  // 6. Klinik formları (Kardiyoloji randevu + İletişim yazışma): doğrulama ve örnek onay
  const clinicForms = Array.from(document.querySelectorAll('[data-clinic-form]'));

  function setFieldError(form, field, message) {
    if (!field) return;
    const errEl = form.querySelector(`[data-error-for="${field.id}"]`);
    const hasError = Boolean(message);
    field.classList.toggle('is-invalid', hasError);
    if (hasError) {
      field.setAttribute('aria-invalid', 'true');
    } else {
      field.removeAttribute('aria-invalid');
    }
    if (errEl) {
      errEl.textContent = message || '';
      errEl.hidden = !hasError;
    }
  }

  function validateField(form, field) {
    if (!field) return true;
    const name = field.name;
    const val = field.type === 'checkbox' ? field.checked : field.value.trim();

    if (name === 'name') {
      const ok = typeof val === 'string' && val.length >= 3;
      setFieldError(form, field, ok ? '' : form.dataset.msgName || '');
      return ok;
    }

    if (name === 'phone') {
      const digits = typeof val === 'string' ? val.replace(/\D/g, '') : '';
      const ok = digits.length >= 10 && digits.length <= 15;
      setFieldError(form, field, ok ? '' : form.dataset.msgPhone || '');
      return ok;
    }

    if (name === 'topic') {
      const ok = typeof val === 'string' && val.length > 0;
      setFieldError(form, field, ok ? '' : form.dataset.msgTopic || '');
      return ok;
    }

    if (name === 'message') {
      const ok = typeof val === 'string' && val.length >= 10;
      setFieldError(form, field, ok ? '' : form.dataset.msgMessage || '');
      return ok;
    }

    if (name === 'kvkk') {
      const ok = Boolean(val);
      setFieldError(form, field, ok ? '' : form.dataset.msgKvkk || '');
      return ok;
    }

    return true;
  }

  clinicForms.forEach((form) => {
    const statusBox = form.querySelector('[data-form-status]');
    const statusTitle = form.querySelector('[data-form-status-title]');
    const statusBody = form.querySelector('[data-form-status-body]');
    const fields = Array.from(form.querySelectorAll('input, select, textarea'));

    fields.forEach((field) => {
      if (field.tagName === 'SELECT') {
        const syncPlaceholder = () => {
          field.classList.toggle('is-placeholder', field.value === '');
        };
        field.addEventListener('change', syncPlaceholder);
        syncPlaceholder();
      }

      const evt = field.type === 'checkbox' || field.tagName === 'SELECT' ? 'change' : 'input';
      field.addEventListener(evt, () => {
        if (field.classList.contains('is-invalid')) {
          validateField(form, field);
        }
        if (statusBox && !statusBox.hidden) {
          statusBox.hidden = true;
        }
      });
    });

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();

      let firstInvalid = null;
      fields.forEach((field) => {
        if (!field.required) return;
        const ok = validateField(form, field);
        if (!ok && !firstInvalid) {
          firstInvalid = field;
        }
      });

      if (firstInvalid) {
        if (statusBox) statusBox.hidden = true;
        firstInvalid.focus();
        return;
      }

      const data = new FormData(form);
      const template = form.dataset.successTemplate || '';
      const message = template.replace(/\{(\w+)\}/g, (_, key) => String(data.get(key) || '').trim());

      if (statusBox && statusTitle && statusBody) {
        statusTitle.textContent = form.dataset.successTitle || '';
        statusBody.textContent = message;
        statusBox.hidden = false;
      }

      // Aynı bilgi iki kez gönderilmesin: düğme, form değişene kadar pasif
      const submit = form.querySelector('[type="submit"]');
      if (submit) {
        submit.disabled = true;
        form.addEventListener('input', () => { submit.disabled = false; }, { once: true });
      }
    });
  });
})();
