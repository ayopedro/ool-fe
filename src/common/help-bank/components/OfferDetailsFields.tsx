import { useState } from 'react';
import { offerCategories } from '../labels';
import { parsePounds } from '../price';
import type { OfferFormState } from '../useOfferForm';

/** An item's price in pounds, kept as typed (so "12." survives) and saved as pence. */
function ItemPriceField({
  pence,
  onChange,
}: {
  pence: number | null;
  onChange: (pence: number | null) => void;
}) {
  const [text, setText] = useState(
    pence === null ? '' : (pence / 100).toFixed(pence % 100 ? 2 : 0),
  );
  return (
    <label>
      Price in pounds
      <input
        value={text}
        inputMode="decimal"
        required
        placeholder="e.g. 20, or 0 if it’s free"
        onChange={(event) => {
          setText(event.target.value);
          onChange(parsePounds(event.target.value));
        }}
      />
      <span className="prayer-hint">Enter 0 to give it away for free.</span>
    </label>
  );
}

/** Title, category, description, area, the price, and when a room is available. */
export function OfferDetailsFields({ form }: { form: OfferFormState }) {
  const { values, set, room } = form;
  return (
    <>
      <div className="help-form-grid">
        <label>
          Title
          <input
            value={values.title}
            onChange={(event) => set('title', event.target.value)}
            maxLength={120}
            required
            placeholder={
              room
                ? 'e.g. Double room near the city centre'
                : values.type === 'SERVICE'
                  ? 'e.g. Help with moving boxes'
                  : 'e.g. Dining table and four chairs'
            }
          />
        </label>
        <label>
          Category
          <select
            value={values.category}
            onChange={(event) => set('category', event.target.value)}
            required
          >
            <option value="">Choose a category</option>
            {offerCategories.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </label>
      </div>
      <label>
        Description
        <textarea
          value={values.description}
          onChange={(event) => set('description', event.target.value)}
          rows={5}
          maxLength={2000}
          required
          placeholder="Condition, size, when you&rsquo;re available, anything helpful to know…"
        />
      </label>
      <label>
        <span>
          General area{' '}
          <span className="prayer-optional">
            {room ? 'Required for accommodation' : 'Optional'}
          </span>
        </span>
        <input
          value={values.location ?? ''}
          onChange={(event) => set('location', event.target.value)}
          maxLength={120}
          placeholder="e.g. Portswood, Southampton"
        />
        <span className="prayer-hint">
          Never your full address. You can share that privately later.
        </span>
      </label>
      <div className="help-form-grid">
        {values.type === 'ITEM' ? (
          <ItemPriceField
            pence={values.itemPricePence}
            onChange={(pence) => set('itemPricePence', pence)}
          />
        ) : (
          <label>
            Price
            <input
              value={values.roomPrice ?? ''}
              onChange={(event) => set('roomPrice', event.target.value)}
              maxLength={60}
              required
              placeholder={
                room ? 'e.g. From £450 a month, bills included' : 'e.g. £15–£25 an hour, or Free'
              }
            />
            <span className="prayer-hint">
              A range or a starting price is fine, so people know what to expect.
            </span>
          </label>
        )}
        {room && (
          <label>
            Availability
            <input
              value={values.roomAvailability ?? ''}
              onChange={(event) => set('roomAvailability', event.target.value)}
              maxLength={120}
              placeholder="e.g. From 1 January"
            />
          </label>
        )}
      </div>
    </>
  );
}
