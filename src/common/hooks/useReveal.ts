import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Fades and lifts any `[data-reveal]` element inside the ref'd container into place as it scrolls
// into view, matching the CSS `.reveal`: a short rise that settles, never a long float.
const SETTLE = 'expo.out';
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
          gsap.from(el, {
            y: 16,
            opacity: 0,
            duration: 0.6,
            ease: SETTLE,
            immediateRender: false,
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
