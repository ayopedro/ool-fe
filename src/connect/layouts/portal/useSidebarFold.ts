import { useCallback, useState, useSyncExternalStore } from 'react';

const KEY = 'ool-portal-sidebar';
/** Screens this narrow or less start with the sidebar folded to its icons. */
const MID_SCREEN = '(min-width: 801px) and (max-width: 1199px)';

function subscribe(onChange: () => void) {
  const query = window.matchMedia(MID_SCREEN);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function readChoice(): boolean | null {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === 'folded' ? true : saved === 'open' ? false : null;
  } catch {
    return null;
  }
}

/**
 * Whether the portal's sidebar shows only its icons. Tablets start folded and larger screens open,
 * until someone folds or opens it themselves; their choice is remembered on this device.
 */
export function useSidebarFold() {
  const midScreen = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(MID_SCREEN).matches,
    () => false,
  );
  const [choice, setChoice] = useState(readChoice);
  const folded = choice ?? midScreen;
  const toggle = useCallback(() => {
    const next = !folded;
    setChoice(next);
    try {
      localStorage.setItem(KEY, next ? 'folded' : 'open');
    } catch {
      // Private browsing may refuse storage; the choice still lasts for this visit.
    }
  }, [folded]);
  return { folded, toggle };
}
