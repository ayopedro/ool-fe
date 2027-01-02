import { useEffect } from 'react';

let locks = 0;
let savedY = 0;

/** How far the page is scrolled, also while a dialog has it pinned (when `window.scrollY` is 0). */
export function pageScrollY() {
  return locks > 0 ? savedY : window.scrollY;
}

/**
 * Keeps the page behind an open dialog from scrolling. `overflow: hidden` on the page isn't enough
 * on iPhone: Safari still scrolls the page under a touch, and a dialog pinned to the bottom of the
 * screen slides up with it. So the page is pinned in place (`position: fixed` at its scroll
 * position) and put back where it was once the last dialog closes. Dialogs can stack, so it counts.
 */
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    if (locks++ === 0) {
      savedY = window.scrollY;
      Object.assign(document.body.style, {
        position: 'fixed',
        top: `-${savedY}px`,
        left: '0',
        right: '0',
      });
    }
    return () => {
      if (--locks > 0) return;
      Object.assign(document.body.style, { position: '', top: '', left: '', right: '' });
      // Straight back, not a smooth scroll from the top of the page.
      const html = document.documentElement;
      const behaviour = html.style.scrollBehavior;
      html.style.scrollBehavior = 'auto';
      window.scrollTo(0, savedY);
      html.style.scrollBehavior = behaviour;
    };
  }, [active]);
}
