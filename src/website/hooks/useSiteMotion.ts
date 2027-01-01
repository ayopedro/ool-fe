import { useEffect } from 'react';

// Elements that animate in as they scroll into view. Home and Groups already use GSAP via
// [data-reveal]/[data-stagger], so anything inside those is left alone.
const TARGETS = [
  'section > *',
  '.cards > *',
  '.service-grid > *',
  '[class*="grid"] > *',
  '[class*="-list"] > *',
  'article',
].join(', ');
const SKIP =
  '[data-reveal], [data-stagger], [data-stack], .church-page-hero, .site-nav, footer, dialog, [role="status"], [role="alert"]';
const MAX_STAGGER = 4;

function prefersReducedMotion() {
  return (
    typeof window === 'undefined' ||
    !('matchMedia' in window) ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Gives public pages a gentle entrance: the page fades in on navigation and content blocks rise
 * into place as they reach the viewport. Elements are only hidden once the observer is watching
 * them, so content never stays invisible if this does not run.
 */
export function useSiteMotion(root: React.RefObject<HTMLElement | null>, key: string) {
  useEffect(() => {
    const main = root.current;
    if (!main || prefersReducedMotion() || !('IntersectionObserver' in window)) return;

    main.classList.remove('page-enter');
    void main.offsetWidth;
    main.classList.add('page-enter');

    const seen = new WeakSet<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      },
      // Any part in view counts: a share of the element would never be reached by one taller
      // than the screen (a long article), which would then stay invisible.
      { rootMargin: '0px 0px -8% 0px', threshold: 0 },
    );

    function collect() {
      const candidates = Array.from(main!.querySelectorAll<HTMLElement>(TARGETS)).filter(
        (element) => !seen.has(element) && !element.closest(SKIP) && element.offsetParent !== null,
      );
      const set = new Set(candidates);
      // Animate the innermost blocks only, so nested elements do not move twice.
      const leaves = candidates.filter(
        (element) =>
          !candidates.some(
            (other) => other !== element && set.has(other) && element.contains(other),
          ),
      );
      const indexByParent = new Map<Element, number>();
      for (const element of leaves) {
        seen.add(element);
        const parent = element.parentElement ?? main!;
        const index = indexByParent.get(parent) ?? 0;
        indexByParent.set(parent, index + 1);
        element.style.setProperty('--reveal-delay', `${Math.min(index, MAX_STAGGER) * 70}ms`);
        element.classList.add('reveal');
        observer.observe(element);
      }
    }

    collect();
    let frame = 0;
    const mutations = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(collect);
    });
    mutations.observe(main, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(frame);
      mutations.disconnect();
      observer.disconnect();
      main
        .querySelectorAll('.reveal')
        .forEach((element) => element.classList.remove('reveal', 'is-revealed'));
    };
  }, [root, key]);
}
