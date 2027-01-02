import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import './ClampedText.css';

/**
 * Long text cut to a few lines, with "See more" to read the rest. The button appears only when
 * the text really is longer than that, measured after layout and again when the width changes.
 */
export function ClampedText({
  className,
  lines = 6,
  children,
}: {
  className?: string;
  lines?: number;
  children: ReactNode;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || expanded) return;
    const measure = () => setOverflows(element.scrollHeight > element.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [expanded, children]);

  return (
    <>
      <p
        ref={ref}
        className={`${className ?? ''}${expanded ? '' : ' clamped-text'}`}
        style={expanded ? undefined : { WebkitLineClamp: lines, lineClamp: lines }}
      >
        {children}
      </p>
      {(overflows || expanded) && (
        <button
          className="clamped-text-toggle"
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((current) => !current)}
        >
          {expanded ? 'See less' : 'See more'}
        </button>
      )}
    </>
  );
}
