import { useEffect } from 'react';
import { coveredAmount, dealProgress, dealShift, stackOffset } from './cardStack';

const PHONE = '(max-width: 760px)';
const CALM = '(prefers-reduced-motion: reduce)';

/**
 * Moves every set of cards ([data-stack]) on the public site as you scroll.
 *
 * Phones: each card sticks a little below the one before (CSS), and settles
 * back, smaller and dimmer, as the next card slides over it.
 * Larger screens: the set arrives as one stack and is dealt out, each card
 * sliding from behind the first card of its row to its place.
 *
 * Only `--covered`, `translate`, `opacity` and `z-index` are written, so GSAP reveals
 * and hover transforms are left alone. With Reduce Motion, phones keep the
 * stacking (it's layout, not movement) and nothing else moves.
 */
export function useCardStacks(root: React.RefObject<HTMLElement | null>, key: string) {
  useEffect(() => {
    const main = root.current;
    if (!main || !('matchMedia' in window)) return;
    const phone = window.matchMedia(PHONE);
    const calm = window.matchMedia(CALM);
    let frame = 0;

    function reset(card: HTMLElement) {
      card.style.removeProperty('--covered');
      card.style.removeProperty('translate');
      card.style.removeProperty('z-index');
      card.style.removeProperty('opacity');
    }

    function update() {
      frame = 0;
      const sets = main!.querySelectorAll<HTMLElement>('[data-stack]');
      for (const set of sets) {
        const cards = Array.from(set.children) as HTMLElement[];
        cards.forEach((card, index) => card.style.setProperty('--i', String(index)));
        if (calm.matches) {
          cards.forEach(reset);
          continue;
        }
        if (phone.matches) {
          const stickyTop = parseFloat(getComputedStyle(set).getPropertyValue('--stack-top')) || 0;
          cards.forEach((card, index) => {
            card.style.removeProperty('translate');
            card.style.removeProperty('z-index');
            card.style.removeProperty('opacity');
            const next = cards[index + 1];
            if (!next) return card.style.setProperty('--covered', '0');
            const rect = card.getBoundingClientRect();
            const covered = coveredAmount(
              rect,
              next.getBoundingClientRect().top,
              stickyTop + stackOffset(index + 1),
            );
            card.style.setProperty('--covered', covered.toFixed(3));
          });
          continue;
        }
        const dealt = dealProgress(set.getBoundingClientRect().top, window.innerHeight);
        let rowTop = Number.NaN;
        let rowLeft = 0;
        cards.forEach((card, index) => {
          card.style.removeProperty('--covered');
          if (card.offsetTop !== rowTop) {
            rowTop = card.offsetTop;
            rowLeft = card.offsetLeft;
          }
          const shift = dealShift(card.offsetLeft, rowLeft, dealt);
          if (shift === 0) {
            card.style.removeProperty('translate');
            card.style.removeProperty('z-index');
            card.style.removeProperty('opacity');
          } else {
            // Tucked behind the row's first card, fading in as it slides out.
            card.style.translate = `${shift.toFixed(1)}px 0`;
            card.style.zIndex = String(cards.length - index);
            card.style.opacity = dealt.toFixed(3);
          }
        });
      }
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    // Cards can arrive after loading, or change with filters.
    const watcher = new MutationObserver(schedule);
    watcher.observe(main, { childList: true, subtree: true });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    phone.addEventListener('change', schedule);
    calm.addEventListener('change', schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      phone.removeEventListener('change', schedule);
      calm.removeEventListener('change', schedule);
      main.querySelectorAll<HTMLElement>('[data-stack] > *').forEach(reset);
    };
  }, [root, key]);
}
