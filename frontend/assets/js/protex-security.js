/**
 * ============================================================================
 * PROTEX GROUP — NETWORK-AWARE ANTI-COPY SHIELD & WATERMARK CLIENT ENGINE
 * ============================================================================
 * Automatically checks the user's network trust status against the server
 * (`GET /api/security/network-context`):
 *  - OUTSIDE Office (`PROTEX_5G`):
 *      1. Routes protected images through `/api/media?src=...` so the server
 *         bakes the `PROTEX GROUP • OFFICIAL PROPERTY` watermark directly into
 *         the binary image file (works identically on Express & Vercel).
 *      2. Activates the non-intrusive Client-Side Anti-Copy Shield (blocks
 *         right-click, drag-save, long-press save on mobile, and image copy).
 *  - INSIDE Office (`PROTEX_5G` trusted IP/Subnet or verified Office cookie):
 *      - Disables the shield and serves original unwatermarked full-res images.
 *
 * QA / Developer tip:
 *   Append `?previewExternal=1` to any page URL to preview the external
 *   watermarked + anti-copy mode even while developing on localhost / PROTEX_5G.
 * ============================================================================
 */
(function () {
  'use strict';

  const EXEMPT_PREFIXES = ['assets/images/background/', 'assets/images/configurator/', 'assets/logo/'];
  const PROTECTED_EXT_RE = /\.(jpg|jpeg|png|webp)(\?.*)?$/i;

  const state = {
    initialized: false,
    trustedOffice: false,
    networkName: 'PROTEX_5G',
    watermarkEnabled: true,
    reason: 'pending',
    previewExternal: /[?&](previewExternal|wm)=1\b/i.test(window.location.search),
  };

  function getApiBase() {
    if (window.PTX_API_BASE) {
      return String(window.PTX_API_BASE).replace(/\/+$/, '');
    }
    const loc = window.location;
    if (loc.port && loc.port !== '3000' && loc.protocol === 'http:') {
      return `http://${loc.hostname}:3000`;
    }
    return '';
  }

  function injectShieldStyles() {
    if (document.getElementById('ptx-security-shield-css')) return;
    const style = document.createElement('style');
    style.id = 'ptx-security-shield-css';
    style.textContent = `
      html.ptx-shield-active img:not(.ptx-no-shield),
      html.ptx-shield-active picture img:not(.ptx-no-shield) {
        -webkit-user-drag: none !important;
        user-drag: none !important;
        -webkit-user-select: none !important;
        user-select: none !important;
        -webkit-touch-callout: none !important;
      }
      .ptx-shield-toast {
        position: fixed;
        left: 50%;
        bottom: 26px;
        transform: translateX(-50%) translateY(16px);
        z-index: 99999;
        padding: 10px 18px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.9);
        color: #FFFFFF;
        font-family: 'IBM Plex Sans Thai', 'Plus Jakarta Sans', sans-serif;
        font-size: 0.82rem;
        font-weight: 600;
        letter-spacing: 0.01em;
        box-shadow: 0 10px 30px rgba(15, 23, 42, 0.25);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.22s ease, transform 0.22s ease;
        white-space: nowrap;
        max-width: calc(100vw - 32px);
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ptx-shield-toast.is-visible {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }
    `;
    document.head.appendChild(style);
  }

  let toastTimer = null;
  function showShieldNotice(msg) {
    let el = document.getElementById('ptxShieldToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'ptxShieldToast';
      el.className = 'ptx-shield-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('is-visible');
    }, 2400);
  }

  function normalizeProtectedPath(rawSrc) {
    if (!rawSrc || typeof rawSrc !== 'string') return null;
    const trimmed = rawSrc.trim();
    if (!trimmed || trimmed.startsWith('data:') || trimmed.startsWith('blob:') || trimmed.includes('/api/media')) {
      return null;
    }

    let pathname = trimmed;
    try {
      const u = new URL(trimmed, window.location.origin);
      if (u.origin !== window.location.origin) return null;
      pathname = u.pathname;
    } catch (_) {
      return null;
    }

    const rel = pathname.replace(/^\/+/, '');
    if (!rel.startsWith('assets/images/')) return null;
    if (!PROTECTED_EXT_RE.test(rel)) return null;
    if (EXEMPT_PREFIXES.some((prefix) => rel.toLowerCase().startsWith(prefix))) return null;
    return rel;
  }

  function protectImageElement(img) {
    if (!img || img.tagName !== 'IMG') return;
    if (img.classList.contains('ptx-no-shield')) return;

    img.setAttribute('draggable', 'false');
    if (!state.watermarkEnabled || state.trustedOffice) return;

    const currentSrc = img.getAttribute('src') || '';
    const rel = normalizeProtectedPath(currentSrc);
    if (!rel) return;

    const apiBase = getApiBase();
    const qs = new URLSearchParams({ src: rel });
    if (state.previewExternal) qs.set('previewExternal', '1');
    const nextUrl = `${apiBase}/api/media?${qs.toString()}`;

    if (img.getAttribute('src') !== nextUrl) {
      img.dataset.ptxOriginalSrc = currentSrc;
      img.setAttribute('src', nextUrl);
    }
  }

  function protectImagesIn(root) {
    if (!root) return;
    if (root.tagName === 'IMG') {
      protectImageElement(root);
      return;
    }
    if (typeof root.querySelectorAll === 'function') {
      root.querySelectorAll('img').forEach(protectImageElement);
    }
  }

  let shieldListenersAttached = false;
  let observer = null;

  function isProtectedTarget(target) {
    if (!target) return false;
    if (target.tagName === 'IMG' && !target.classList.contains('ptx-no-shield')) return true;
    if (target.closest && target.closest('.promo-bento-card, .plant-stage, .sp-card__media, .acc-card__media, .career-card__media, .popup-slide')) {
      return true;
    }
    return false;
  }

  function activateExternalShield() {
    injectShieldStyles();
    document.documentElement.classList.add('ptx-shield-active');

    if (!shieldListenersAttached) {
      shieldListenersAttached = true;

      document.addEventListener(
        'contextmenu',
        (e) => {
          if (state.trustedOffice) return;
          if (isProtectedTarget(e.target)) {
            e.preventDefault();
            showShieldNotice('รูปภาพลิขสิทธิ์ของ PROTEX GROUP — ไม่อนุญาตให้บันทึกหรือคัดลอก');
          }
        },
        true
      );

      document.addEventListener(
        'dragstart',
        (e) => {
          if (state.trustedOffice) return;
          if (isProtectedTarget(e.target)) {
            e.preventDefault();
          }
        },
        true
      );

      document.addEventListener(
        'copy',
        (e) => {
          if (state.trustedOffice) return;
          if (isProtectedTarget(e.target)) {
            e.preventDefault();
            showShieldNotice('รูปภาพลิขสิทธิ์ของ PROTEX GROUP');
          }
        },
        true
      );
    }

    protectImagesIn(document);

    if (!observer && typeof MutationObserver !== 'undefined') {
      observer = new MutationObserver((mutations) => {
        if (state.trustedOffice) return;
        for (const m of mutations) {
          if (m.type === 'childList') {
            m.addedNodes.forEach((node) => {
              if (node && node.nodeType === 1) protectImagesIn(node);
            });
          } else if (m.type === 'attributes' && m.attributeName === 'src' && m.target && m.target.tagName === 'IMG') {
            protectImageElement(m.target);
          }
        }
      });
      observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['src'],
      });
    }
  }

  function deactivateShield() {
    document.documentElement.classList.remove('ptx-shield-active');
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    document.querySelectorAll('img[data-ptx-original-src]').forEach((img) => {
      img.setAttribute('src', img.dataset.ptxOriginalSrc);
      delete img.dataset.ptxOriginalSrc;
      img.removeAttribute('draggable');
    });
  }

  async function initNetworkSecurity() {
    const apiBase = getApiBase();
    const qs = state.previewExternal ? '?previewExternal=1' : '';
    try {
      const res = await fetch(`${apiBase}/api/security/network-context${qs}`, {
        credentials: 'include',
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        state.trustedOffice = Boolean(data.trustedOffice);
        state.networkName = data.networkName || 'PROTEX_5G';
        state.watermarkEnabled = data.watermarkEnabled !== false;
        state.reason = data.reason || 'server';
      } else {
        state.trustedOffice = false;
        state.reason = 'fallback-external';
      }
    } catch (_) {
      // Fail-closed: if security context cannot be verified, treat as external visitor
      state.trustedOffice = false;
      state.reason = 'offline-external';
    }

    state.initialized = true;
    if (state.trustedOffice) {
      deactivateShield();
    } else {
      activateExternalShield();
    }
  }

  async function verifyOfficeNetwork(accessKey) {
    const apiBase = getApiBase();
    const res = await fetch(`${apiBase}/api/security/office-verify`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accessKey: String(accessKey || '').trim() }),
    });
    const out = await res.json().catch(() => ({}));
    if (res.ok && out.ok) {
      state.trustedOffice = true;
      state.reason = 'office-token';
      deactivateShield();
    }
    return out;
  }

  async function revokeOfficeNetwork() {
    const apiBase = getApiBase();
    await fetch(`${apiBase}/api/security/office-revoke`, {
      method: 'POST',
      credentials: 'include',
    }).catch(() => {});
    state.trustedOffice = false;
    state.reason = 'revoked';
    activateExternalShield();
  }

  window.ProtexSecurity = {
    getContext: () => ({ ...state }),
    isTrustedOffice: () => state.trustedOffice,
    verifyOfficeNetwork,
    revokeOfficeNetwork,
    protectImagesIn,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNetworkSecurity);
  } else {
    initNetworkSecurity();
  }
})();
