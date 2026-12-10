import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { siteSettingsSchema, type SiteSettings } from '@nigmaworks/shared';
import { Button } from '@/components/ui/Button';
import { formatPhone } from '@/lib/content';
import { adminRequest, errorMessage } from './api';
import { adminKeys, useAdminMutation, useAdminSettings } from './hooks';
import { ErrorNote, Loading, PageHeader, TextField, useNotify } from './ui';
import { ADMIN_TITLE } from './ui';
import { usePageTitle } from '@/hooks/usePageTitle';

export function SettingsPage() {
  usePageTitle('Settings', ADMIN_TITLE);
  const notify = useNotify();
  const { data, isPending, error } = useAdminSettings();
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty },
  } = useForm<SiteSettings>({ resolver: zodResolver(siteSettingsSchema) });

  const phone = useWatch({ control, name: 'phone' }) ?? '';

  useEffect(() => {
    if (data) reset(data);
  }, [data, reset]);

  const save = useAdminMutation(
    (values: SiteSettings) =>
      adminRequest('PUT', '/admin/settings', { body: values, schema: siteSettingsSchema }),
    [adminKeys.settings],
  );

  if (isPending) return <Loading />;
  if (error) return <ErrorNote message={errorMessage(error)} />;

  return (
    <>
      <PageHeader
        title="Settings"
        intro="Links and contact details used across the website. Changes show on the site straight away."
      />
      <form
        noValidate
        onSubmit={handleSubmit((values) =>
          save.mutate(values, {
            onSuccess: (saved) => {
              reset(saved);
              notify('Settings saved');
            },
          }),
        )}
        className="mt-8 max-w-xl space-y-6 rounded-3xl border border-border bg-surface p-6 sm:p-8"
      >
        <TextField
          id="set-fitstyle"
          label="Fitstyle website"
          optional
          type="url"
          placeholder="https://"
          hint="Once set, a “Visit Fitstyle” button appears on the Fitstyle case study. Leave empty to show “launching soon”."
          error={errors.fitstyleUrl ? 'Enter a full link, starting with https://' : undefined}
          {...register('fitstyleUrl')}
        />
        <TextField
          id="set-email"
          label="Contact email"
          type="email"
          hint="Shown on the site for visitors to write to. Form messages go to the address set on the server."
          error={errors.contactEmail?.message}
          {...register('contactEmail')}
        />
        <TextField
          id="set-phone"
          label="Phone number"
          type="tel"
          hint={`International format, e.g. +2349169092924. Shown as ${formatPhone(phone) || '…'}.`}
          error={errors.phone?.message}
          {...register('phone')}
        />
        <TextField
          id="set-whatsapp"
          label="WhatsApp number"
          type="tel"
          hint="Country code and number, digits only, e.g. 2349169092924."
          error={errors.whatsapp?.message}
          {...register('whatsapp')}
        />
        <ErrorNote message={save.error ? errorMessage(save.error) : null} />
        <Button type="submit" disabled={save.isPending || !isDirty}>
          {save.isPending ? 'Saving…' : 'Save settings'}
        </Button>
      </form>
    </>
  );
}
