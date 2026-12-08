import { createContext, useContext } from 'react';

export type Confirmation = { message: string; confirmLabel?: string };
export type Confirm = (options: Confirmation) => Promise<boolean>;

export const ConfirmationContext = createContext<Confirm | null>(null);

export function useConfirmation() {
  const confirm = useContext(ConfirmationContext);
  if (!confirm) throw new Error('useConfirmation must be used within ConfirmationProvider');
  return confirm;
}
