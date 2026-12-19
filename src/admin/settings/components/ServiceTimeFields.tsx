import type { UseFormReturn } from 'react-hook-form';
import { FormError } from '../../../common/components/FormError';
import type { ChurchProfileForm } from '../churchProfileForm';
import { ListItemTools } from './ListItemTools';

type Props = {
  form: UseFormReturn<ChurchProfileForm>;
  index: number;
  count: number;
  onMove: (by: number) => void;
  onRemove: () => void;
};

/** One regular service: its name, day, times and whether it's livestreamed. */
export function ServiceTimeFields({ form, index, count, onMove, onRemove }: Props) {
  const { register } = form;
  const errors = form.formState.errors.services?.[index];
  const id = (field: string) => `church-service-${index}-${field}-error`;
  return (
    <fieldset className="church-settings-account">
      <legend>{form.getValues(`services.${index}.name`) || `Service ${index + 1}`}</legend>
      <ListItemTools
        index={index}
        count={count}
        removeLabel="Remove this service"
        onMove={onMove}
        onRemove={onRemove}
      />
      <div className="church-settings-row">
        <label>
          Name
          <input placeholder="Sunday Services" {...register(`services.${index}.name`)} />
          <FormError id={id('name')} message={errors?.name?.message} />
        </label>
        <label>
          Day
          <input placeholder="Sundays" {...register(`services.${index}.day`)} />
          <FormError id={id('day')} message={errors?.day?.message} />
        </label>
      </div>
      <label>
        Times
        <textarea
          rows={2}
          placeholder="9:00am - 10:45am"
          {...register(`services.${index}.times`)}
        />
        <span className="church-settings-hint">One per line. Emails show the start time.</span>
        <FormError id={id('times')} message={errors?.times?.message} />
      </label>
      <label>
        Note
        <input
          placeholder="For example: not on the first Sunday of the month"
          {...register(`services.${index}.note`)}
        />
        <FormError id={id('note')} message={errors?.note?.message} />
      </label>
      <label className="church-settings-check">
        <input type="checkbox" {...register(`services.${index}.online`)} />
        Also livestreamed
      </label>
    </fieldset>
  );
}
