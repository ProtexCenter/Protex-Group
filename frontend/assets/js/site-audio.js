/**
 * ============================================================================
 * PROTEX GROUP — WELCOME / INTRO SITE MUSIC CONTROLLER (Play Once Per Session)
 * - Track: Protex Web 3D Seller Work (assets/audio/protex-welcome-theme.mp3 / .m4a)
 * - Plays automatically on entering the website
 * - Strictly NO LOOP (audio.loop = false): plays once until ended, then stops
 * - Session-locked via sessionStorage ('protex_site_music_done' / 'protex_site_music_played')
 * - Resumes seamlessly across internal page navigations without restarting from 0:00
 * - Plays again ONLY when the user closes the tab / exits and opens a new session
 * - UI: Circular Brand/Audio Glass Logo (46x46) that smoothly expands on hover/tap
 *   to reveal Animated Audio Wave Bars and a Pause/Stop button (NO 'X' cross button)
 * ============================================================================
 */
(function () {
  'use strict';

  if (window.__PTX_SITE_AUDIO_ACTIVE__) return;
  window.__PTX_SITE_AUDIO_ACTIVE__ = true;

  // Do not run on Admin Dashboard
  if (
    document.documentElement.dataset.page === 'admin' ||
    document.body?.classList.contains('page--admin') ||
    /admin\.html$/i.test(window.location.pathname)
  ) {
    return;
  }

  const STORAGE_DONE_KEY = 'protex_site_music_done';
  const STORAGE_PLAYED_KEY = 'protex_site_music_played';
  const STORAGE_OFFSET_KEY = 'protex_site_music_offset';

  function isMusicDoneInSession() {
    try {
      return (
        sessionStorage.getItem(STORAGE_DONE_KEY) === 'true' ||
        sessionStorage.getItem(STORAGE_PLAYED_KEY) === 'true'
      );
    } catch (e) {
      return false;
    }
  }

  function markMusicDoneInSession() {
    try {
      sessionStorage.setItem(STORAGE_DONE_KEY, 'true');
      sessionStorage.setItem(STORAGE_PLAYED_KEY, 'true');
      sessionStorage.removeItem(STORAGE_OFFSET_KEY);
    } catch (e) {}
  }

  function getSavedOffset() {
    try {
      const raw = sessionStorage.getItem(STORAGE_OFFSET_KEY);
      const val = parseFloat(raw || '0');
      return Number.isFinite(val) && val > 0 ? val : 0;
    } catch (e) {
      return 0;
    }
  }

  function saveCurrentOffset(sec) {
    try {
      if (isMusicDoneInSession()) return;
      if (Number.isFinite(sec) && sec > 0) {
        sessionStorage.setItem(STORAGE_OFFSET_KEY, String(sec));
      }
    } catch (e) {}
  }

  // Exit immediately if already completed in this browser tab session
  if (isMusicDoneInSession()) {
    return;
  }

  function injectAudioPillStyles() {
    if (document.getElementById('ptxSiteAudioStyles')) return;
    const style = document.createElement('style');
    style.id = 'ptxSiteAudioStyles';
    style.textContent = `
      .ptx-audio-pill {
        position: fixed;
        left: clamp(12px, 2vw, 20px);
        bottom: max(clamp(14px, 2vw, 20px), env(safe-area-inset-bottom, 14px));
        z-index: 940;
        display: inline-flex;
        align-items: center;
        height: 46px;
        max-width: 46px;
        padding: 0;
        border-radius: 9999px;
        overflow: hidden;
        background: rgba(255, 255, 255, 0.85);
        -webkit-backdrop-filter: blur(24px) saturate(185%);
        backdrop-filter: blur(24px) saturate(185%);
        border: 1px solid rgba(255, 255, 255, 0.94);
        box-shadow: 0 10px 28px rgba(15, 23, 42, 0.11),
                    0 0 0 1px rgba(217, 4, 41, 0.18),
                    inset 0 1px 0 rgba(255, 255, 255, 0.98);
        font-family: inherit;
        color: #0F172A;
        user-select: none;
        transition: max-width 0.38s cubic-bezier(0.22, 1, 0.36, 1),
                    padding 0.38s cubic-bezier(0.22, 1, 0.36, 1),
                    opacity 0.35s cubic-bezier(0.16, 1, 0.3, 1),
                    transform 0.35s cubic-bezier(0.16, 1, 0.3, 1),
                    box-shadow 0.28s ease;
        opacity: 0;
        transform: translateY(12px) scale(0.94);
        pointer-events: auto;
        cursor: pointer;
      }

      .ptx-audio-pill.is-visible {
        opacity: 1;
        transform: translateY(0) scale(1);
      }

      .ptx-audio-pill.is-hiding {
        opacity: 0;
        transform: translateY(10px) scale(0.92);
        pointer-events: none;
      }

      /* Smooth Expand on Hover / Focus / Mobile Tap */
      .ptx-audio-pill:hover,
      .ptx-audio-pill:focus-within,
      .ptx-audio-pill.is-expanded {
        max-width: 220px;
        padding-right: 10px;
        box-shadow: 0 14px 34px rgba(217, 4, 41, 0.16),
                    0 0 0 1.5px rgba(217, 4, 41, 0.28),
                    inset 0 1px 0 rgba(255, 255, 255, 1);
      }

      /* Circular Brand / Audio Logo Emblem (Always visible 46x46) */
      .ptx-audio-pill__logo {
        position: relative;
        width: 44px;
        height: 44px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
      }

      .ptx-audio-pill__emblem {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, rgba(217, 4, 41, 0.13) 0%, rgba(255, 46, 84, 0.05) 100%);
        border: 1px solid rgba(217, 4, 41, 0.26);
        color: #D90429;
        box-shadow: 0 2px 8px rgba(217, 4, 41, 0.15);
        transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1),
                    background 0.3s ease,
                    box-shadow 0.3s ease;
      }

      .ptx-audio-pill:not(.is-waiting) .ptx-audio-pill__emblem {
        animation: ptxAudioLogoPulse 2.4s ease-in-out infinite;
      }

      @keyframes ptxAudioLogoPulse {
        0%, 100% {
          box-shadow: 0 0 0 0 rgba(217, 4, 41, 0.22), 0 2px 8px rgba(217, 4, 41, 0.15);
        }
        50% {
          box-shadow: 0 0 0 5px rgba(217, 4, 41, 0), 0 4px 12px rgba(217, 4, 41, 0.25);
        }
      }

      .ptx-audio-pill__emblem svg {
        width: 17px;
        height: 17px;
      }

      /* Expandable Drawer containing Audio Wave & Pause Button */
      .ptx-audio-pill__drawer {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        padding-left: 4px;
        opacity: 0;
        transform: translateX(-8px);
        white-space: nowrap;
        pointer-events: none;
        transition: opacity 0.28s cubic-bezier(0.22, 1, 0.36, 1) 0.04s,
                    transform 0.32s cubic-bezier(0.22, 1, 0.36, 1) 0.04s;
      }

      .ptx-audio-pill:hover .ptx-audio-pill__drawer,
      .ptx-audio-pill:focus-within .ptx-audio-pill__drawer,
      .ptx-audio-pill.is-expanded .ptx-audio-pill__drawer {
        opacity: 1;
        transform: translateX(0);
        pointer-events: auto;
      }

      /* Animated Audio Wave Bars */
      .ptx-audio-pill__wave {
        display: inline-flex;
        align-items: center;
        gap: 2.5px;
        height: 18px;
        padding: 0 2px;
        flex-shrink: 0;
      }

      .ptx-audio-pill__bar {
        width: 2.5px;
        background: linear-gradient(180deg, #FF2E54 0%, #D90429 100%);
        border-radius: 99px;
        height: 14px;
        transform-origin: center;
        animation: ptxAudioWaveBounce 0.85s ease-in-out infinite;
      }

      .ptx-audio-pill__bar:nth-child(1) { animation-delay: 0.00s; height: 9px; }
      .ptx-audio-pill__bar:nth-child(2) { animation-delay: 0.18s; height: 16px; }
      .ptx-audio-pill__bar:nth-child(3) { animation-delay: 0.36s; height: 12px; }
      .ptx-audio-pill__bar:nth-child(4) { animation-delay: 0.14s; height: 15px; }
      .ptx-audio-pill__bar:nth-child(5) { animation-delay: 0.30s; height: 8px; }

      .ptx-audio-pill.is-waiting .ptx-audio-pill__bar {
        animation-play-state: paused;
        transform: scaleY(0.35);
      }

      @keyframes ptxAudioWaveBounce {
        0%, 100% { transform: scaleY(0.35); }
        50% { transform: scaleY(1); }
      }

      /* Pause / Stop Action Button (Strictly NO 'X' icon) */
      .ptx-audio-pill__action {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        height: 30px;
        padding: 0 11px;
        border-radius: 999px;
        border: 1px solid rgba(217, 4, 41, 0.22);
        background: linear-gradient(135deg, rgba(217, 4, 41, 0.1) 0%, rgba(217, 4, 41, 0.05) 100%);
        color: #D90429;
        font-family: inherit;
        font-size: 0.76rem;
        font-weight: 700;
        letter-spacing: 0.01em;
        cursor: pointer;
        transition: background 0.22s ease,
                    color 0.22s ease,
                    border-color 0.22s ease,
                    transform 0.2s ease,
                    box-shadow 0.22s ease;
      }

      .ptx-audio-pill__action:hover {
        background: #D90429;
        border-color: #D90429;
        color: #FFFFFF;
        transform: scale(1.03);
        box-shadow: 0 4px 12px rgba(217, 4, 41, 0.28);
      }

      .ptx-audio-pill__action svg {
        width: 11px;
        height: 11px;
        flex-shrink: 0;
      }

      @media (max-width: 640px) {
        .ptx-audio-pill {
          left: 12px;
          bottom: max(14px, env(safe-area-inset-bottom, 14px));
          height: 44px;
          max-width: 44px;
        }
        .ptx-audio-pill__logo {
          width: 42px;
          height: 42px;
        }
        .ptx-audio-pill:hover,
        .ptx-audio-pill:focus-within,
        .ptx-audio-pill.is-expanded {
          max-width: min(204px, calc(100vw - 96px));
          padding-right: 8px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function initWelcomeAudio() {
    if (isMusicDoneInSession()) return;

    injectAudioPillStyles();

    const audio = document.createElement('audio');
    audio.id = 'ptxWelcomeAudio';
    audio.preload = 'auto';
    audio.loop = false; // Strictly NO loop
    audio.volume = 0.78;

    const srcMp3 = document.createElement('source');
    srcMp3.src = 'assets/audio/protex-welcome-theme.mp3';
    srcMp3.type = 'audio/mpeg';

    const srcM4a = document.createElement('source');
    srcM4a.src = 'assets/audio/protex-welcome-theme.m4a';
    srcM4a.type = 'audio/mp4';

    audio.appendChild(srcMp3);
    audio.appendChild(srcM4a);
    document.body.appendChild(audio);

    // Create Circular Logo Audio Pill that smoothly expands on hover (NO 'X' cross button)
    const pill = document.createElement('div');
    pill.className = 'ptx-audio-pill';
    pill.id = 'ptxAudioPill';
    pill.setAttribute('role', 'region');
    pill.setAttribute('aria-label', 'ควบคุมเพลงต้อนรับ PROTEX GROUP');
    pill.innerHTML = `
      <div class="ptx-audio-pill__logo" title="PROTEX GROUP Welcome Music">
        <span class="ptx-audio-pill__emblem" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 18V5l12-2v13"/>
            <circle cx="6" cy="18" r="3"/>
            <circle cx="18" cy="16" r="3"/>
          </svg>
        </span>
      </div>
      <div class="ptx-audio-pill__drawer">
        <div class="ptx-audio-pill__wave" aria-hidden="true">
          <span class="ptx-audio-pill__bar"></span>
          <span class="ptx-audio-pill__bar"></span>
          <span class="ptx-audio-pill__bar"></span>
          <span class="ptx-audio-pill__bar"></span>
          <span class="ptx-audio-pill__bar"></span>
        </div>
        <button type="button" class="ptx-audio-pill__action" id="ptxAudioStopBtn" aria-label="หยุดเพลงต้อนรับ">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <rect x="6" y="5" width="4" height="14" rx="1.2"/>
            <rect x="14" y="5" width="4" height="14" rx="1.2"/>
          </svg>
          <span id="ptxAudioActionText">หยุด</span>
        </button>
      </div>
    `;
    document.body.appendChild(pill);

    const stopBtn = pill.querySelector('#ptxAudioStopBtn');
    const actionText = pill.querySelector('#ptxAudioActionText');

    let isStoppedOrEnded = false;
    let unlockListenersAttached = false;

    function hideAndRemovePill() {
      pill.classList.remove('is-visible', 'is-expanded');
      pill.classList.add('is-hiding');
      setTimeout(() => {
        pill.remove();
      }, 380);
    }

    function finalizeSessionMusic() {
      if (isStoppedOrEnded) return;
      isStoppedOrEnded = true;
      audio.loop = false;
      try {
        audio.pause();
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          audio.currentTime = audio.duration;
        }
      } catch (e) {}
      markMusicDoneInSession();
      removeUnlockListeners();
      hideAndRemovePill();
    }

    // Apply saved offset if continuing across pages within the same session
    const savedOffset = getSavedOffset();
    if (savedOffset > 0) {
      audio.addEventListener(
        'loadedmetadata',
        () => {
          if (audio.duration && savedOffset < audio.duration - 1.5) {
            try {
              audio.currentTime = savedOffset;
            } catch (e) {}
          } else if (audio.duration && savedOffset >= audio.duration - 1.5) {
            finalizeSessionMusic();
          }
        },
        { once: true }
      );
    }

    // Track progress so page navigation continues seamlessly without restarting from 0:00
    audio.addEventListener('timeupdate', () => {
      if (!isStoppedOrEnded && !audio.paused && audio.currentTime > 0) {
        saveCurrentOffset(audio.currentTime);
      }
    });

    window.addEventListener('pagehide', () => {
      if (!isStoppedOrEnded && !audio.paused && audio.currentTime > 0) {
        saveCurrentOffset(audio.currentTime);
      }
    });

    // When song finishes naturally: stop forever for this session (NO LOOP)
    audio.addEventListener('ended', () => {
      finalizeSessionMusic();
    });

    // Pause / Stop button click
    stopBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      finalizeSessionMusic();
    });

    // Mobile / Touch support: tapping the circular logo expands the drawer; tapping outside collapses it
    pill.addEventListener('click', (e) => {
      if (stopBtn.contains(e.target)) return;
      if (audio.paused && !isStoppedOrEnded) {
        attemptPlay();
      }
      pill.classList.toggle('is-expanded');
    });

    document.addEventListener(
      'pointerdown',
      (e) => {
        if (pill.classList.contains('is-expanded') && !pill.contains(e.target)) {
          pill.classList.remove('is-expanded');
        }
      },
      { passive: true }
    );

    const UNLOCK_EVENTS = ['pointerdown', 'touchstart', 'mousedown', 'keydown', 'click'];

    function onUserInteractionUnlock(e) {
      if (isStoppedOrEnded || isMusicDoneInSession()) {
        removeUnlockListeners();
        return;
      }
      if (e && e.target && stopBtn.contains(e.target)) {
        return;
      }
      attemptPlay();
    }

    function attachUnlockListeners() {
      if (unlockListenersAttached) return;
      unlockListenersAttached = true;
      UNLOCK_EVENTS.forEach((evt) => {
        document.addEventListener(evt, onUserInteractionUnlock, { capture: true, passive: true });
      });
    }

    function removeUnlockListeners() {
      if (!unlockListenersAttached) return;
      unlockListenersAttached = false;
      UNLOCK_EVENTS.forEach((evt) => {
        document.removeEventListener(evt, onUserInteractionUnlock, { capture: true });
      });
    }

    function attemptPlay() {
      if (isStoppedOrEnded || isMusicDoneInSession()) return;
      audio.loop = false;

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            if (isStoppedOrEnded) {
              audio.pause();
              return;
            }
            removeUnlockListeners();
            pill.classList.remove('is-waiting');
            pill.classList.add('is-visible');
            if (actionText) actionText.textContent = 'หยุด';
          })
          .catch(() => {
            pill.classList.add('is-waiting', 'is-visible');
            if (actionText) actionText.textContent = 'หยุด';
            attachUnlockListeners();
          });
      }
    }

    attemptPlay();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWelcomeAudio, { once: true });
  } else {
    initWelcomeAudio();
  }
})();
