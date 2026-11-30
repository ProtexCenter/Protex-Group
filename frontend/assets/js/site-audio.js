/**
 * ============================================================================
 * PROTEX GROUP — WELCOME / INTRO SITE MUSIC CONTROLLER (Play Once Per Session)
 * - Track: Protex Web 3D Seller Work (assets/audio/protex-welcome-theme.mp3 / .m4a)
 * - Plays automatically on entering the website
 * - Strictly NO LOOP (audio.loop = false): plays once until ended, then stops
 * - Session-locked via sessionStorage ('protex_site_music_done' / 'protex_site_music_played')
 * - Resumes seamlessly across internal page navigations without restarting from 0:00
 * - Plays again ONLY when the user closes the tab / exits and opens a new session
 * - Includes Minimal Ultra-Clear iOS 27 Liquid Glass Audio Pill (bottom-left)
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
        left: 20px;
        bottom: 20px;
        z-index: 9985;
        display: inline-flex;
        align-items: center;
        gap: 10px;
        padding: 7px 12px 7px 11px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.82);
        -webkit-backdrop-filter: blur(22px) saturate(180%);
        backdrop-filter: blur(22px) saturate(180%);
        border: 1px solid rgba(255, 255, 255, 0.92);
        box-shadow: 0 10px 28px rgba(15, 23, 42, 0.1),
                    0 0 0 1px rgba(217, 4, 41, 0.14),
                    inset 0 1px 0 rgba(255, 255, 255, 0.95);
        font-family: inherit;
        font-size: 0.78rem;
        font-weight: 600;
        color: #0F172A;
        user-select: none;
        transition: opacity 0.35s cubic-bezier(0.16, 1, 0.3, 1),
                    transform 0.35s cubic-bezier(0.16, 1, 0.3, 1),
                    box-shadow 0.25s ease;
        opacity: 0;
        transform: translateY(12px) scale(0.96);
        pointer-events: auto;
      }
      .ptx-audio-pill.is-visible {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
      .ptx-audio-pill.is-hiding {
        opacity: 0;
        transform: translateY(10px) scale(0.94);
        pointer-events: none;
      }
      .ptx-audio-pill__eq {
        display: inline-flex;
        align-items: flex-end;
        gap: 2.5px;
        width: 14px;
        height: 14px;
        flex-shrink: 0;
      }
      .ptx-audio-pill__bar {
        width: 3px;
        background: linear-gradient(180deg, #FF2E54 0%, #D90429 100%);
        border-radius: 2px;
        height: 4px;
        animation: ptxAudioBarDance 0.85s ease-in-out infinite;
      }
      .ptx-audio-pill__bar:nth-child(1) { animation-delay: 0s; height: 8px; }
      .ptx-audio-pill__bar:nth-child(2) { animation-delay: 0.22s; height: 13px; }
      .ptx-audio-pill__bar:nth-child(3) { animation-delay: 0.44s; height: 6px; }
      .ptx-audio-pill.is-waiting .ptx-audio-pill__bar {
        animation-play-state: paused;
        height: 5px;
      }
      @keyframes ptxAudioBarDance {
        0%, 100% { transform: scaleY(0.45); }
        50% { transform: scaleY(1); }
      }
      .ptx-audio-pill__label {
        white-space: nowrap;
        letter-spacing: 0.01em;
        color: #1E293B;
        cursor: pointer;
      }
      .ptx-audio-pill__stop {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 22px;
        height: 22px;
        border-radius: 50%;
        border: none;
        background: rgba(217, 4, 41, 0.1);
        color: #D90429;
        cursor: pointer;
        padding: 0;
        transition: background-color 0.2s ease, transform 0.2s ease;
      }
      .ptx-audio-pill__stop:hover {
        background: #D90429;
        color: #FFFFFF;
        transform: scale(1.08);
      }
      .ptx-audio-pill__stop svg {
        width: 11px;
        height: 11px;
      }
      @media (max-width: 640px) {
        .ptx-audio-pill {
          left: 12px;
          bottom: 14px;
          padding: 6px 10px 6px 9px;
          font-size: 0.73rem;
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

    // Create Minimal Glass Audio Pill
    const pill = document.createElement('div');
    pill.className = 'ptx-audio-pill';
    pill.id = 'ptxAudioPill';
    pill.setAttribute('role', 'region');
    pill.setAttribute('aria-label', 'เครื่องเล่นเพลงต้อนรับ PROTEX GROUP');
    pill.innerHTML = `
      <span class="ptx-audio-pill__eq" aria-hidden="true">
        <span class="ptx-audio-pill__bar"></span>
        <span class="ptx-audio-pill__bar"></span>
        <span class="ptx-audio-pill__bar"></span>
      </span>
      <span class="ptx-audio-pill__label" id="ptxAudioPillLabel">PROTEX GROUP · เพลงต้อนรับ</span>
      <button type="button" class="ptx-audio-pill__stop" id="ptxAudioStopBtn" title="ปิดเพลงต้อนรับ" aria-label="ปิดเพลงต้อนรับ">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
          <path d="M18 6 6 18M6 6l12 12"/>
        </svg>
      </button>
    `;
    document.body.appendChild(pill);

    const labelEl = pill.querySelector('#ptxAudioPillLabel');
    const stopBtn = pill.querySelector('#ptxAudioStopBtn');

    let isStoppedOrEnded = false;
    let unlockListenersAttached = false;

    function hideAndRemovePill() {
      pill.classList.remove('is-visible');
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

    // Manual Stop button
    stopBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      finalizeSessionMusic();
    });

    // Clicking the label when waiting for autoplay unlock starts playback immediately
    labelEl.addEventListener('click', () => {
      if (audio.paused && !isStoppedOrEnded) {
        attemptPlay();
      }
    });

    const UNLOCK_EVENTS = ['pointerdown', 'touchstart', 'mousedown', 'keydown', 'click'];

    function onUserInteractionUnlock(e) {
      if (isStoppedOrEnded || isMusicDoneInSession()) {
        removeUnlockListeners();
        return;
      }
      // If user clicked the stop button directly, don't start playing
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
            if (labelEl) labelEl.textContent = 'PROTEX GROUP · เพลงต้อนรับ';
          })
          .catch(() => {
            // Browser Autoplay Policy blocked immediate unmuted playback:
            // Show subtle pill prompt & unlock on the very first touch/click anywhere
            pill.classList.add('is-waiting', 'is-visible');
            if (labelEl) labelEl.textContent = 'PROTEX GROUP · แตะเพื่อฟังเพลง';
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
