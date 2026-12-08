import { Check, UserX } from 'lucide-react';
import { type MemberOption, initials } from './useMemberSearch';

export function MemberSelectOption({
  option,
  id,
  active,
  selected,
  clearLabel,
  onActive,
  onChoose,
}: {
  option: MemberOption | null;
  id: string;
  active: boolean;
  selected: boolean;
  clearLabel?: string;
  onActive: () => void;
  onChoose: () => void;
}) {
  return (
    <li
      id={id}
      role="option"
      aria-selected={selected}
      className={`${active ? 'is-active' : ''}${option ? '' : ' is-clear'}`}
      onPointerEnter={onActive}
      onPointerDown={(event) => event.preventDefault()}
      onClick={onChoose}
    >
      {option ? (
        <>
          <span className="member-select-avatar" aria-hidden="true">
            {initials(option.name)}
          </span>
          <span>{option.name}</span>
        </>
      ) : (
        <>
          <span className="member-select-avatar is-none" aria-hidden="true">
            <UserX size={14} />
          </span>
          <span>{clearLabel}</span>
        </>
      )}
      {selected && <Check size={15} aria-hidden="true" className="member-select-tick" />}
    </li>
  );
}
