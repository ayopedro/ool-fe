import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { applyServerErrors, formErrorMessage } from '../../common/auth/formErrors';
import { useContent } from '../../common/content/ContentContext';
import { createDepartment, departmentSchema, slugify, type DepartmentValues } from './create';
import { empty, fields } from './departmentForm';

/** Creating a department. Its web address follows the name until someone edits it. */
export function useDepartmentCreate(onCreated: () => void) {
  const { retryDirectory } = useContent();
  const form = useForm<DepartmentValues>({
    resolver: zodResolver(departmentSchema),
    defaultValues: empty,
  });
  const { register, setValue, setError: setFieldError } = form;
  const { errors, dirtyFields } = form.formState;
  const values = useWatch({ control: form.control });
  const [busy, setBusy] = useState(false);
  const [slugEdited, setSlugEdited] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const nameField = register('name');
  const slugField = register('slug');

  async function submit(department: DepartmentValues) {
    if (busy) return;
    setBusy(true);
    try {
      await createDepartment(department);
      toast.success('Department created and shown in the public directory.');
      retryDirectory('departments');
      onCreated();
    } catch (failure) {
      applyServerErrors(failure, fields, setFieldError);
      toast.error(formErrorMessage(failure, 'Could not create the department.', fields));
    } finally {
      setBusy(false);
    }
  }

  return {
    form,
    values,
    busy,
    imageFailed,
    nameField: {
      ...nameField,
      onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
        void nameField.onChange(event);
        if (!slugEdited)
          setValue('slug', slugify(event.target.value), {
            shouldValidate: Boolean(dirtyFields.slug || errors.slug),
          });
      },
    },
    slugField: {
      ...slugField,
      onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
        setSlugEdited(true);
        void slugField.onChange(event);
      },
    },
    setImage: (url: string) => {
      setImageFailed(false);
      setValue('image', url, { shouldDirty: true, shouldValidate: true });
    },
    submit: form.handleSubmit(submit),
  };
}

export type DepartmentCreateState = ReturnType<typeof useDepartmentCreate>;
