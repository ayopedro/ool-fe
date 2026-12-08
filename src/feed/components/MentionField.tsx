import { useContext, useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent, RefObject, TextareaHTMLAttributes } from 'react';
import { Link } from 'react-router-dom';
import { authenticatedRequest } from '../../auth/session';
import { AuthContext } from '../../auth/useAuth';
import { activeMentionQuery, parseMentions } from '../mentions';
import type { Mention } from '../mentions';
import './MentionField.css';

/** Shows stored text with mentions highlighted as names. */
export function MentionText({ text }: { text: string }) {
  return (
    <>
      {parseMentions(text).map((segment, index) =>
        segment.mention ? (
          <Link
            className="mention"
            key={index}
            to={`/portal/people/${encodeURIComponent(segment.mention.id)}`}
          >
            {segment.text}
          </Link>
        ) : (
          segment.text
        ),
      )}
    </>
  );
}

type MemberPage = { data: { id: string; name: string }[] };

/**
 * A textarea that suggests members as you type `@name`. Picking one inserts `@Full Name` and records
 * the mention; call `encodeMentions` on the text before sending it.
 */
export function MentionTextarea({
  value,
  onValueChange,
  mentions,
  onMentionsChange,
  textareaRef,
  placement = 'below',
  wrapperClassName,
  onKeyDown,
  onBlur,
  ...props
}: Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onChange'> & {
  value: string;
  onValueChange: (value: string, element: HTMLTextAreaElement) => void;
  mentions: Mention[];
  onMentionsChange: (mentions: Mention[]) => void;
  textareaRef?: RefObject<HTMLTextAreaElement | null>;
  /** Open the suggestions above the box (for composers pinned to the bottom of the screen). */
  placement?: 'below' | 'above';
  wrapperClassName?: string;
}) {
  const own = useRef<HTMLTextAreaElement>(null);
  // People can't mention themselves.
  const selfId = useContext(AuthContext)?.user?.profile?.id;
  const ref = textareaRef ?? own;
  const listId = useId();
  const [trigger, setTrigger] = useState<{
    start: number;
    query: string;
  } | null>(null);
  const [results, setResults] = useState<{
    query: string;
    items: Mention[];
  } | null>(null);
  const [active, setActive] = useState(0);

  const query = trigger?.query;
  useEffect(() => {
    if (query === undefined) return;
    let live = true;
    const timer = setTimeout(
      () => {
        const params = new URLSearchParams({
          page: '1',
          pageSize: '7',
          search: query,
        });
        authenticatedRequest<MemberPage>(`members?${params}`)
          .then((page) => {
            if (live) {
              setResults({
                query,
                items: page.data
                  .filter(({ id }) => id !== selfId)
                  .slice(0, 6)
                  .map(({ id, name }) => ({ id, name })),
              });
              setActive(0);
            }
          })
          .catch(() => {
            if (live) setResults({ query, items: [] });
          });
      },
      query ? 150 : 0,
    );
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [query, selfId]);

  const options = trigger && results?.query === trigger.query ? results.items : [];
  const open = options.length > 0;

  function track(element: HTMLTextAreaElement) {
    setTrigger(
      element.selectionStart === element.selectionEnd
        ? activeMentionQuery(element.value, element.selectionStart)
        : null,
    );
  }

  function pick(member: Mention) {
    const element = ref.current;
    if (!trigger || !element) return;
    const caret = element.selectionStart;
    const before = value.slice(0, trigger.start);
    const after = value.slice(caret).replace(/^ /, '');
    const next = `${before}@${member.name} ${after}`;
    onValueChange(next, element);
    onMentionsChange([...mentions.filter((entry) => entry.id !== member.id), member]);
    setTrigger(null);
    const position = before.length + member.name.length + 2;
    requestAnimationFrame(() => {
      element.focus();
      element.setSelectionRange(position, position);
    });
  }

  function keyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (open) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        setActive(
          (index) =>
            (index + (event.key === 'ArrowDown' ? 1 : options.length - 1)) % options.length,
        );
        return;
      }
      if (event.key === 'Enter' || event.key === 'Tab') {
        event.preventDefault();
        pick(options[Math.min(active, options.length - 1)]);
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setTrigger(null);
        return;
      }
    }
    onKeyDown?.(event);
  }

  return (
    <div
      className={`mention-field mention-field-${placement}${wrapperClassName ? ` ${wrapperClassName}` : ''}`}
    >
      <textarea
        {...props}
        ref={ref}
        value={value}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={
          open ? `${listId}-${Math.min(active, options.length - 1)}` : undefined
        }
        onChange={(event) => {
          onValueChange(event.target.value, event.target);
          track(event.target);
        }}
        onSelect={(event) => track(event.currentTarget)}
        onKeyDown={keyDown}
        onBlur={(event) => {
          setTrigger(null);
          onBlur?.(event);
        }}
      />
      {open && (
        <ul className="mention-list" id={listId} role="listbox" aria-label="Mention someone">
          {options.map((member, index) => (
            <li
              key={member.id}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              onMouseDown={(event) => {
                event.preventDefault();
                pick(member);
              }}
              onMouseEnter={() => setActive(index)}
            >
              <span className="mention-avatar" aria-hidden="true">
                {member.name.charAt(0).toUpperCase()}
              </span>
              {member.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
