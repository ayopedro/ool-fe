import type { ReactNode } from 'react';
import { telHref, useChurchPhone } from '../church';
import type { PhoneLine } from '../church';

/** A "call" link to one of the church's configurable lines. Shows the number unless given other text. */
export function ChurchPhoneLink({
  line = 'church',
  className,
  children,
}: {
  line?: PhoneLine;
  className?: string;
  children?: ReactNode;
}) {
  const phone = useChurchPhone(line);
  return (
    <a className={className} href={telHref(phone)}>
      {children ?? phone}
    </a>
  );
}
