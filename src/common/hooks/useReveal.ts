import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Fades and lifts any `[data-reveal]` element inside the ref'd container into place as it scrolls
// into view, matching the CSS `.reveal`: a short rise that settles, never a long float.
// `data-reveal="left"` or `"right"` slides it in from that side instead, and `data-reveal-delay`
// (seconds) holds it back a moment, e.g. text following its picture.
const SETTLE = 'expo.out';
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
          const side = el.dataset.reveal;
          const delay = Number(el.dataset.revealDelay) || 0;
          gsap.from(el, {
            x: side === 'left' ? -32 : side === 'right' ? 32 : 0,
            y: side === 'left' || side === 'right' ? 0 : 16,
            opacity: 0,
            duration: 0.6,
            delay,
            ease: SETTLE,
            // Held back: start hidden, or it shows, then vanishes, then rises.
            immediateRender: delay > 0,
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          });
        });
        gsap.utils.toArray<HTMLElement>('[data-stagger]').forEach((wrap) => {
          gsap.from(wrap.children, {
            y: 16,
            opacity: 0,
            duration: 0.6,
            stagger: 0.06,
            ease: SETTLE,
            immediateRender: false,
            scrollTrigger: { trigger: wrap, start: 'top 85%', once: true },
          });
        });
      });
    }, ref);
    return () => ctx.revert();
  }, []);
  return ref;
}
