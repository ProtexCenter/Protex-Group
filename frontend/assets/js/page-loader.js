/**
 * PATRIOT DEVELOPER — SMART PAGE-TRANSITION PRELOADER
 * Shows ONLY when internal navigation takes >= 250ms.
 */
(function () {
  'use strict';

  const LOGO_SRC = 'assets/logo/patriot-developer-logo.png';
  const DELAY_MS = 250;
  const FAILSAFE_MS = 7000;
  const NAV_FLAG = 'ptx_nav_loader_shown';
  const OVERLAY_ID = 'ptxPageLoader';

  let pendingTimer = null;
  let failsafeTimer = null;

  function ensureOverlay() {
    let el = document.getElementById(OVERLAY_ID);
    if (el) return el;
    el = document.createElement('div');
    el.id = OVERLAY_ID;
    el.className = 'ptx-page-loader';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.setAttribute('aria-label', 'กำลังโหลดหน้าเว็บ');
    el.innerHTML = `
      <div class="ptx-page-loader__stage">
        <img src="${LOGO_SRC}" alt="PATRIOT DEVELOPER" class="ptx-page-loader__logo" width="220" height="220" decoding="async">
      </div>
    `;
    (document.body || document.documentElement).appendChild(el);
    return el;
  }

  function showOverlay() {
    const el = ensureOverlay();
    el.classList.remove('is-leaving');
    void el.offsetWidth;
    el.classList.add('is-visible');
    try { sessionStorage.setItem(NAV_FLAG, '1'); } catch (e) {}
    if (failsafeTimer) clearTimeout(failsafeTimer);
    failsafeTimer = setTimeout(hideOverlay, FAILSAFE_MS);
  }

  function hideOverlay() {
    if (pendingTimer) { clearTimeout(pendingTimer); pendingTimer = null; }
    if (failsafeTimer) { clearTimeout(failsafeTimer); failsafeTimer = null; }
    document.documentElement.classList.remove('ptx-nav-loading');
    try { sessionStorage.removeItem(NAV_FLAG); } catch (e) {}
    const el = document.getElementById(OVERLAY_ID);
    if (!el) return;
    if (!el.classList.contains('is-visible')) {
      el.remove();
      return;
    }
    el.classList.add('is-leaving');
    el.classList.remove('is-visible');
    setTimeout(() => {
      if (el && !el.classList.contains('is-visible')) el.remove();
    }, 340);
  }

  // If previous page triggered loader because navigation took >= 250ms, show & fade out once loaded
  try {
    if (sessionStorage.getItem(NAV_FLAG) === '1') {
      if (document.readyState === 'complete') {
        hideOverlay();
      } else {
        showOverlay();
        window.addEventListener('load', hideOverlay, { once: true });
      }
    }
  } catch (e) {}

  // Intercept internal page link clicks and show loader ONLY if still waiting after 250ms
  document.addEventListener('click', (ev) => {
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    const link = ev.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href') || '';
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || link.target === '_blank') return;
    let targetUrl;
    try {
      targetUrl = new URL(link.href, window.location.href);
    } catch (e) { return; }
    if (targetUrl.origin !== window.location.origin) return;
    if (targetUrl.pathname === window.location.pathname && targetUrl.search === window.location.search) return;

    if (pendingTimer) clearTimeout(pendingTimer);
    pendingTimer = setTimeout(showOverlay, DELAY_MS);
  }, true);

  window.addEventListener('pageshow', hideOverlay);
  window.addEventListener('pagehide', () => {
    if (pendingTimer) { clearTimeout(pendingTimer); pendingTimer = null; }
  });
})();
