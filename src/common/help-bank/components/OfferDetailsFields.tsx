import { offerCategories } from '../labels';
import type { OfferFormState } from '../useOfferForm';

/** Title, category, description, area, and the price and availability of a room. */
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
      {room && (
        <div className="help-form-grid">
          <label>
            Price
            <input
              value={values.roomPrice ?? ''}
              onChange={(event) => set('roomPrice', event.target.value)}
              maxLength={60}
              placeholder="e.g. £450 per month, bills included"
            />
          </label>
          <label>
            Availability
            <input
              value={values.roomAvailability ?? ''}
              onChange={(event) => set('roomAvailability', event.target.value)}
              maxLength={120}
              placeholder="e.g. From 1 January"
            />
          </label>
        </div>
      )}
    </>
  );
}
