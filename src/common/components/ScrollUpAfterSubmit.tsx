import { useEffect } from 'react';

/** Room for the sticky header, so what we scroll to isn't hidden under it. */
const HEADER_ROOM = '6rem';
/** How long to wait for a submitted form's reply before giving up. */
const WAIT_MS = 20_000;

function scrollTo(element: Element) {
  const target = element as HTMLElement;
  const previous = target.style.scrollMarginTop;
  target.style.scrollMarginTop = HEADER_ROOM;
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' });
  target.style.scrollMarginTop = previous;
}

/** Whether the start of an element is off screen, above it or too near the bottom to notice. */
function startHidden(element: Element) {
  const top = element.getBoundingClientRect().top;
  return top < 0 || top > window.innerHeight * 0.75;
}

/** What took a removed form's place: the first element added where it was, or else that spot. */
function replacement(records: MutationRecord[], form: HTMLFormElement): Element | null {
  const removal = records.find((record) =>
    [...record.removedNodes].some((node) => node === form || node.contains(form)),
  );
  if (!removal || !(removal.target instanceof Element) || !removal.target.isConnected) return null;
  const added = records
    .filter((record) => record.target === removal.target)
    .flatMap((record) => [...record.addedNodes])
    .find((node): node is Element => node instanceof Element && node.isConnected);
  return added ?? removal.target;
}

function outOfView(element: Element) {
  const box = element.getBoundingClientRect();
  return box.top < 0 || box.bottom > window.innerHeight;
}

/**
 * After a form on a page is sent, brings its answer into view. Most forms swap themselves for a
 * "thank you" message, which lands above the screen when the person is down at the send button:
 * once the form goes, this scrolls to what took its place. If the form stays and shows an error
 * off screen instead, it scrolls to the error. Forms in dialogs are left alone, as closing one
 * shouldn't move the page.
 */
export function ScrollUpAfterSubmit() {
  useEffect(() => {
    function onSubmit(event: Event) {
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;
      if (form.closest('dialog, [role="dialog"], [aria-modal="true"]')) return;
      // Any message already showing isn't news; only one that appears after sending is.
      const earlier = new Set(form.querySelectorAll('[role="alert"]'));
      const observer = new MutationObserver((records) => {
        if (form.isConnected) {
          const alert = [...form.querySelectorAll('[role="alert"]')].find(
            (item) => !earlier.has(item),
          );
          if (alert) {
            stop();
            if (outOfView(alert)) scrollTo(alert);
          }
          return;
        }
        stop();
        // Gone with its whole page (say, after moving on to another one): nothing to show.
        const answer = replacement(records, form);
        if (answer && startHidden(answer)) scrollTo(answer);
      });
      const timer = window.setTimeout(stop, WAIT_MS);
      function stop() {
        observer.disconnect();
        window.clearTimeout(timer);
      }
      observer.observe(document.body, { childList: true, subtree: true });
    }
    document.addEventListener('submit', onSubmit, true);
    return () => document.removeEventListener('submit', onSubmit, true);
  }, []);
  return null;
}
