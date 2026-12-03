/**
 * ============================================================================
 * PROTEX GROUP — SMART THRESHOLD PAGE-TRANSITION LOADER (`page-loader.js`)
 * ============================================================================
 * Trigger Rules:
 *  - Shows ONLY when navigating to another internal page takes >= 250ms.
 *  - If navigation completes in < 250ms, the loader NEVER flashes or interrupts.
 *  - Cross-page handoff via `sessionStorage` keeps the transition seamless on
 *    slow connections, fading out gracefully once the destination page loads.
 *  - Hard 7-second safety timeout + `pageshow` (bfcache) cleanup guarantee the
 *    loader can NEVER stay stuck on screen.
 * ============================================================================
 */
(function () {
  'use strict';

  const THRESHOLD_MS = 250;
  const SAFETY_TIMEOUT_MS = 7000;
  const STALE_HANDOFF_MS = 8500;

  const KEY_NAV_TS = 'ptx_nav_loader_ts';
  const KEY_NAV_SHOWN = 'ptx_nav_loader_shown';

  let loaderEl = null;
  let showTimer = null;
  let safetyTimer = null;
  let isVisible = false;

  function clearTimers() {
    if (showTimer) {
      clearTimeout(showTimer);
      showTimer = null;
    }
    if (safetyTimer) {
      clearTimeout(safetyTimer);
      safetyTimer = null;
    }
  }

  function clearHandoffFlags() {
    try {
      sessionStorage.removeItem(KEY_NAV_TS);
      sessionStorage.removeItem(KEY_NAV_SHOWN);
    } catch (_) {}
    document.documentElement.classList.remove('ptx-nav-loading');
  }

  function ensureLoaderElement() {
    if (loaderEl) return loaderEl;
    const el = document.createElement('div');
    el.id = 'ptxPageLoader';
    el.className = 'ptx-page-loader';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.setAttribute('aria-label', 'กำลังโหลดหน้าถัดไป');
    el.innerHTML = `
      <div class="ptx-page-loader__stage">
        <div class="ptx-page-loader__track-row">
          <div class="ptx-page-loader__rail ptx-page-loader__rail--left" aria-hidden="true"></div>
          <div class="ptx-page-loader__logo-wrap">
            <img src="assets/logo/protex-logo.png" alt="PROTEX GROUP" class="ptx-page-loader__logo ptx-no-shield" width="128" height="46" decoding="async">
          </div>
          <div class="ptx-page-loader__rail ptx-page-loader__rail--right" aria-hidden="true"></div>
        </div>
        <p class="ptx-page-loader__brand">PROTEX GROUP</p>
        <p class="ptx-page-loader__status">กำลังเตรียมข้อมูลหน้าถัดไป…</p>
      </div>
    `;
    document.body.appendChild(el);
    loaderEl = el;
    return el;
  }

  function showLoader(immediate = false) {
    const el = ensureLoaderElement();
    isVisible = true;
    el.classList.remove('is-hiding');

    if (immediate) {
      el.style.transition = 'none';
      el.classList.add('is-visible');
      // Force reflow then restore smooth transition for fade-out
      void el.offsetWidth;
      el.style.transition = '';
    } else {
      requestAnimationFrame(() => {
        el.classList.add('is-visible');
      });
    }

    try {
      sessionStorage.setItem(KEY_NAV_SHOWN, '1');
    } catch (_) {}

    // Hard failsafe: never allow the loader to stay stuck
    if (safetyTimer) clearTimeout(safetyTimer);
    safetyTimer = setTimeout(() => {
      hideLoader();
    }, SAFETY_TIMEOUT_MS);
  }

  function hideLoader() {
    clearTimers();
    clearHandoffFlags();
    if (!loaderEl || !isVisible) return;
    isVisible = false;
    loaderEl.classList.add('is-hiding');
    loaderEl.classList.remove('is-visible');
    setTimeout(() => {
      if (loaderEl && !isVisible) {
        loaderEl.classList.remove('is-hiding');
      }
    }, 360);
  }

  function isEligibleInternalLink(anchor, event) {
    if (!anchor) return false;
    if (event.defaultPrevented) return false;
    if (event.button !== 0) return false;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;

    const rawHref = (anchor.getAttribute('href') || '').trim();
    if (!rawHref || rawHref.startsWith('#')) return false;
    if (/^(mailto:|tel:|javascript:|blob:|data:)/i.test(rawHref)) return false;

    const target = (anchor.getAttribute('target') || '').trim().toLowerCase();
    if (target && target !== '_self') return false;
    if (anchor.hasAttribute('download')) return false;

    let url;
    try {
      url = new URL(rawHref, window.location.href);
    } catch (_) {
      return false;
    }

    if (url.origin !== window.location.origin) return false;

    // Ignore same-page navigation (e.g. clicking current page link or hash jump on same page)
    const curPath = window.location.pathname.replace(/\/index\.html$/i, '/');
    const nextPath = url.pathname.replace(/\/index\.html$/i, '/');
    if (curPath === nextPath && url.search === window.location.search) return false;

    // Ignore direct file downloads (PDF, images, audio, zip)
    if (/\.(pdf|png|jpe?g|webp|svg|mp3|wav|mp4|zip|docx?|xlsx?)$/i.test(url.pathname)) return false;

    return true;
  }

  function handleIncomingHandoff() {
    let navTs = 0;
    let wasShown = false;
    try {
      navTs = Number(sessionStorage.getItem(KEY_NAV_TS) || 0);
      wasShown = sessionStorage.getItem(KEY_NAV_SHOWN) === '1';
    } catch (_) {}

    const elapsed = navTs > 0 ? Date.now() - navTs : 0;
    const isFresh = navTs > 0 && elapsed >= 0 && elapsed < STALE_HANDOFF_MS;

    if (!isFresh) {
      clearHandoffFlags();
      return;
    }

    // Show immediately if the previous page already revealed the loader or threshold elapsed during load
    if (wasShown || elapsed >= THRESHOLD_MS) {
      showLoader(true);
      const finish = () => {
        // Brief graceful settle so fade-out feels intentional and smooth
        setTimeout(hideLoader, 160);
      };
      if (document.readyState === 'complete') {
        finish();
      } else {
        window.addEventListener('load', finish, { once: true });
      }
    } else {
      // Arrived faster than 250ms -> cancel cleanly, user never sees loader!
      clearHandoffFlags();
    }
  }

  function bindNavigationListeners() {
    document.addEventListener(
      'click',
      (e) => {
        const anchor = e.target && e.target.closest ? e.target.closest('a[href]') : null;
        if (!isEligibleInternalLink(anchor, e)) return;

        clearTimers();
        try {
          sessionStorage.setItem(KEY_NAV_TS, String(Date.now()));
          sessionStorage.removeItem(KEY_NAV_SHOWN);
        } catch (_) {}

        // Smart 250ms delay threshold: only reveal if next page doesn't unload quickly
        showTimer = setTimeout(() => {
          showLoader(false);
        }, THRESHOLD_MS);
      },
      false
    );

    // Browser Back/Forward bfcache restoration -> always ensure loader is hidden
    window.addEventListener('pageshow', (e) => {
      if (e.persisted) {
        hideLoader();
      }
    });

    // If user stays on page after cancellation (e.g. Escape / stopped load)
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isVisible) {
        hideLoader();
      }
    });
  }

  function boot() {
    handleIncomingHandoff();
    bindNavigationListeners();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }

  // Optional developer/QA helper: window.ProtexPageLoader.preview()
  window.ProtexPageLoader = {
    show: () => showLoader(false),
    hide: hideLoader,
    thresholdMs: THRESHOLD_MS,
  };
})();
