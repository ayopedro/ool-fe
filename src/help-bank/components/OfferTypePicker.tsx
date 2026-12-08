import { createElement } from 'react';
import type { OfferFields } from '../api/types';
import { types } from '../offerForm';

type Props = { value: OfferFields['type']; onChange: (type: OfferFields['type']) => void };

/** Item, service or room. */
export function OfferTypePicker({ value, onChange }: Props) {
  return (
    <fieldset className="help-type-picker">
      <legend>What are you offering?</legend>
      {types.map((option) => (
        <label key={option.value} className="help-type-option">
          <input
            type="radio"
            name="offer-type"
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          <span aria-hidden="true">{createElement(option.icon, { size: 22 })}</span>
          <strong>{option.label}</strong>
          <small>{option.hint}</small>
        </label>
      ))}
    </fieldset>
  );
}
