import { useEffect, useId, useRef, useState } from 'react';
import { Info } from 'lucide-react';
import type { BibleVersion } from '../api/bible';

/**
 * The version's name, with its copyright notice one tap away: a toggletip rather than a hover
 * tooltip, so it opens on phones too. Closes on Escape or a tap elsewhere.
 */
export function BibleCopyright({
  version,
  className = '',
  inline = false,
}: {
  version: BibleVersion;
  className?: string;
  inline?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const box = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !box.current?.contains(event.target)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  const Tag = inline ? 'span' : 'p';
  return (
    <Tag className={`bible-copyright ${className}`.trim()}>
      <abbr title={version.title}>{version.abbreviation}</abbr>
      <span className="bible-licence" ref={box}>
        <button
          className="bible-licence-button"
          type="button"
          aria-expanded={open}
          aria-controls={id}
          title="Copyright and licence"
          onClick={() => setOpen(!open)}
        >
          <Info size={14} aria-hidden="true" />
          <span className="sr-only">Copyright and licence for {version.title}</span>
        </button>
        <span id={id} className="bible-licence-text" role="note" hidden={!open}>
          {version.copyright}
        </span>
      </span>
    </Tag>
  );
}
