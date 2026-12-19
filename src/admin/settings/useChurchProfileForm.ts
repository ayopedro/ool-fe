import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { applyServerErrors, formErrorMessage } from '../../common/auth/formErrors';
import { useLoad } from '../../common/hooks/useLoad';
import { getChurchProfile, saveChurchProfile } from '../../common/settings/churchProfile';
import {
  churchProfileSchema,
  formToProfile,
  PROFILE_FIELDS,
  profileToForm,
  type ChurchProfileForm,
} from './churchProfileForm';

/** Loading, editing and saving the church profile. */
export function useChurchProfileForm(enabled: boolean) {
  const loaded = useLoad(
    ['admin', 'church-profile'],
    getChurchProfile,
    'Could not load the church profile.',
    { enabled },
  );
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<ChurchProfileForm>({ resolver: zodResolver(churchProfileSchema) });
  const { reset, setError } = form;

  // Fill the form once; a later refetch mustn't wipe what's being typed.
  const filled = useRef(false);
  useEffect(() => {
    if (!loaded.data || filled.current) return;
    filled.current = true;
    reset(profileToForm(loaded.data));
  }, [loaded.data, reset]);

  const submit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      const saved = await saveChurchProfile(formToProfile(values));
      reset(profileToForm(saved));
      toast.success('Church profile saved. Emails use it within five minutes.');
    } catch (failure) {
      applyServerErrors(failure, PROFILE_FIELDS, setError);
      setFormError(formErrorMessage(failure, 'Could not save the church profile.', PROFILE_FIELDS));
    }
  });

  return { form, loaded, formError, submit };
}
