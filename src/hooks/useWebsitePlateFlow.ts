import { useEffect } from 'react';
import { PageRoute } from '../types';

/**
 * Applies smooth, fast, reliable plate-by-plate scroll reveal transitions to inner cards
 * without ever hiding parent <section> containers or leaving elements invisible.
 */
export function useWebsitePlateFlow(currentRoute: PageRoute) {
  useEffect(() => {
    if (currentRoute === 'advice-chat') return;
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const observedSet = new WeakSet<Element>();
    const mainEl = document.querySelector('main');
    if (!mainEl) return;

    const io = new IntersectionObserver(
      (entries) => {
        let batchIdx = 0;
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          const delayMs = Math.min(batchIdx * 55, 165);
          batchIdx += 1;
          el.style.transitionDelay = `${delayMs}ms`;
          el.classList.add('is-visible');
          io.unobserve(el);

          setTimeout(() => {
            el.style.transitionDelay = '';
          }, 560 + delayMs);
        });
      },
      {
        threshold: 0,
        rootMargin: '110px 0px 110px 0px',
      }
    );

    const registerPlates = () => {
      const vh = window.innerHeight || 800;
      const cards = mainEl.querySelectorAll<HTMLElement>('.mod-card, .glass-card, article');

      cards.forEach((el) => {
        if (observedSet.has(el)) return;
        if (
          el.hasAttribute('data-no-flow') ||
          el.hasAttribute('data-flow-managed') ||
          el.closest('[data-no-flow="true"]') ||
          el.closest('[data-flow-managed="true"]') ||
          el.closest('.fixed') ||
          el.closest('[role="dialog"]')
        ) {
          return;
        }

        observedSet.add(el);
        const rect = el.getBoundingClientRect();

        if (rect.top <= vh + 90) {
          // Already near or in viewport: keep immediately visible
          el.classList.add('lc-flow-plate', 'is-visible');
        } else {
          el.classList.add('lc-flow-plate');
          io.observe(el);
        }
      });
    };

    const rafInit = requestAnimationFrame(registerPlates);

    let mutRaf = 0;
    const mo = new MutationObserver(() => {
      if (mutRaf) cancelAnimationFrame(mutRaf);
      mutRaf = requestAnimationFrame(registerPlates);
    });
    mo.observe(mainEl, { childList: true, subtree: true });

    const handleSafetyScroll = () => {
      const vh = window.innerHeight || 800;
      document.querySelectorAll<HTMLElement>('.lc-flow-plate:not(.is-visible)').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= vh + 110) {
          el.classList.add('is-visible');
          io.unobserve(el);
        }
      });
    };

    window.addEventListener('scroll', handleSafetyScroll, { passive: true });
    const sweepTimer = setTimeout(handleSafetyScroll, 450);

    return () => {
      cancelAnimationFrame(rafInit);
      if (mutRaf) cancelAnimationFrame(mutRaf);
      clearTimeout(sweepTimer);
      io.disconnect();
      mo.disconnect();
      window.removeEventListener('scroll', handleSafetyScroll);
    };
  }, [currentRoute]);
}
