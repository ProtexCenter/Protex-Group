/* Lightweight UI Controller for Clean Liquid Glass Template */
(function () {
  'use strict';

  const header = document.getElementById('siteHeader');
  const menuBtn = document.getElementById('menuBtn');
  const mobileSheet = document.getElementById('mobileSheet');

  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  if (menuBtn && mobileSheet) {
    menuBtn.addEventListener('click', () => {
      const open = !mobileSheet.classList.contains('is-open');
      mobileSheet.classList.toggle('is-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
    });

    document.addEventListener('click', (e) => {
      if (!mobileSheet.classList.contains('is-open')) return;
      if (e.target.closest('#mobileSheet') || e.target.closest('#menuBtn')) return;
      mobileSheet.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  }
})();
