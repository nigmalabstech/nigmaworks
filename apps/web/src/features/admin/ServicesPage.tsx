import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Plus, Sparkles, Trash2 } from 'lucide-react';
import {
  adminServiceSchema,
  serviceInputSchema,
  type AdminService,
  type Service,
} from '@nigmaworks/shared';
import type { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { ICONS } from '@/components/ui/icons';
import { adminRequest, errorMessage } from './api';
import { adminKeys, useAdminMutation, useAdminServices } from './hooks';
import { MoveButtons } from './MoveButtons';
import { moveId } from './reorder';
import {
  Checkbox,
  ConfirmDialog,
  ErrorNote,
  Loading,
  Modal,
  PageHeader,
  SelectField,
  TextArea,
  TextField,
  inputClass,
  useNotify,
} from './ui';
import { ADMIN_TITLE } from './ui';
import { usePageTitle } from '@/hooks/usePageTitle';

type FormIn = z.input<typeof serviceInputSchema>;
type FormOut = z.output<typeof serviceInputSchema>;

const SECTIONS: { category: Service['category']; title: string; where: string }[] = [
  { category: 'AI', title: 'AI services', where: 'Large cards in the “AI Services” section' },
  {
    category: 'DEVELOPMENT',
    title: 'Development',
    where: 'Tiles in the “Web, Mobile & Desktop” section',
  },
];

const ICON_LABELS: Record<string, string> = {
  clapperboard: 'Clapperboard (video)',
  brain: 'Brain (AI)',
  globe: 'Globe (web)',
  smartphone: 'Phone (mobile)',
  monitor: 'Monitor (desktop)',
};

export function ServicesPage() {
  usePageTitle('Services', ADMIN_TITLE);
  const notify = useNotify();
  const { data: services, isPending, error } = useAdminServices();
  const [editing, setEditing] = useState<AdminService | Service['category'] | null>(null);
  const [deleting, setDeleting] = useState<AdminService | null>(null);

  const reorder = useAdminMutation(
    (ids: string[]) => adminRequest('PUT', '/admin/services/order', { body: { ids } }),
    [adminKeys.services],
  );
  const remove = useAdminMutation(
    (id: string) => adminRequest('DELETE', `/admin/services/${id}`),
    [adminKeys.services],
  );

  return (
    <>
      <PageHeader
        title="Services"
        intro="What the website says you offer. Cards with their own artwork (the AI video and model training cards) keep it; new ones appear as text cards."
      />
      <div className="mt-6">
        <ErrorNote
          message={
            reorder.error || remove.error ? errorMessage(reorder.error ?? remove.error) : null
          }
        />
      </div>

      {isPending ? (
        <Loading />
      ) : error ? (
        <ErrorNote message={errorMessage(error)} />
      ) : (
        SECTIONS.map((section) => {
          const items = services.filter((s) => s.category === section.category);
          return (
            <section
              key={section.category}
              aria-labelledby={`sec-${section.category}`}
              className="mt-8"
            >
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 id={`sec-${section.category}`} className="text-xl font-bold">
                    {section.title}
                  </h2>
                  <p className="text-sm text-muted">{section.where}</p>
                </div>
                <Button
                  variant="outline"
                  aria-label={`Add to ${section.title}`}
                  onClick={() => setEditing(section.category)}
                >
                  <Plus aria-hidden="true" className="size-4" /> Add
                </Button>
              </div>
              <ul className="mt-4 space-y-3">
                {items.map((s, i) => {
                  const Icon = ICONS[s.icon] ?? Sparkles;
                  return (
                    <li
                      key={s.id}
                      className="flex flex-wrap items-center gap-4 rounded-3xl border border-border bg-surface p-4"
                    >
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-surface-tint text-primary">
                        <Icon aria-hidden="true" className="size-6" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-heading">
                          {s.title}
                          {!s.isPublished && (
                            <span className="ml-2 rounded-full bg-surface-tint px-2 py-0.5 text-xs font-semibold text-muted">
                              Hidden
                            </span>
                          )}
                        </p>
                        <p className="line-clamp-1 text-sm text-muted">{s.summary}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <MoveButtons
                          name={s.title}
                          isFirst={i === 0}
                          isLast={i === items.length - 1}
                          disabled={reorder.isPending}
                          onMove={(dir) =>
                            reorder.mutate(
                              moveId(
                                items.map((x) => x.id),
                                s.id,
                                dir,
                              ),
                            )
                          }
                        />
                        <Button
                          variant="outline"
                          aria-label={`Edit ${s.title}`}
                          onClick={() => setEditing(s)}
                        >
                          <Pencil aria-hidden="true" className="size-4" /> Edit
                        </Button>
                        <button
                          type="button"
                          onClick={() => setDeleting(s)}
                          className="flex size-11 items-center justify-center rounded-full hover:bg-surface-tint"
                        >
                          <Trash2 aria-hidden="true" className="size-4" />
                          <span className="sr-only">Delete {s.title}</span>
                        </button>
                      </div>
                    </li>
                  );
                })}
                {items.length === 0 && (
                  <li className="rounded-3xl border border-dashed border-border p-6 text-center text-sm text-muted">
                    Nothing here yet. The website hides an empty section’s cards.
                  </li>
                )}
              </ul>
            </section>
          );
        })
      )}

      <Modal
        open={editing !== null}
        title={typeof editing === 'object' && editing ? 'Edit service' : 'Add service'}
        onClose={() => setEditing(null)}
      >
        {editing !== null && (
          <ServiceForm
            service={typeof editing === 'object' ? editing : null}
            category={typeof editing === 'string' ? editing : editing.category}
            onDone={(title) => {
              setEditing(null);
              notify(`${title} saved`);
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title="Delete this service?"
        body={
          <>
            <strong className="text-heading">{deleting?.title}</strong> will be removed from the
            website for good. To take it off the site for now, edit it and untick “Show on the
            website”.
          </>
        }
        confirmLabel="Delete service"
        pending={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() =>
          deleting &&
          remove.mutate(deleting.id, {
            onSuccess: () => {
              notify(`${deleting.title} deleted`);
              setDeleting(null);
            },
          })
        }
      />
    </>
  );
}

function ServiceForm({
  service,
  category,
  onDone,
}: {
  service: AdminService | null;
  category: Service['category'];
  onDone: (title: string) => void;
}) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<FormIn, unknown, FormOut>({
    resolver: zodResolver(serviceInputSchema),
    defaultValues: {
      category: service?.category ?? category,
      title: service?.title ?? '',
      audience: service?.audience ?? '',
      summary: service?.summary ?? '',
      tags: service?.tags ?? [],
      icon: service?.icon ?? (category === 'AI' ? 'brain' : 'globe'),
      isPublished: service?.isPublished ?? true,
    },
  });
  const icon = useWatch({ control, name: 'icon' });
  const PreviewIcon = ICONS[icon] ?? Sparkles;

  const save = useAdminMutation(
    (data: FormOut) =>
      service
        ? adminRequest('PATCH', `/admin/services/${service.id}`, {
            body: data,
            schema: adminServiceSchema,
          })
        : adminRequest('POST', '/admin/services', { body: data, schema: adminServiceSchema }),
    [adminKeys.services],
  );

  return (
    <form
      noValidate
      onSubmit={handleSubmit((data) => save.mutate(data, { onSuccess: (s) => onDone(s.title) }))}
      className="space-y-5"
    >
      <SelectField
        id="svc-category"
        label="Section"
        error={errors.category?.message}
        {...register('category')}
      >
        <option value="AI">AI services</option>
        <option value="DEVELOPMENT">Web, Mobile &amp; Desktop</option>
      </SelectField>
      <TextField
        id="svc-title"
        label="Title"
        error={errors.title?.message}
        {...register('title')}
      />
      <TextField
        id="svc-audience"
        label="Who it’s for"
        optional
        placeholder="For businesses and individuals"
        error={errors.audience?.message}
        {...register('audience')}
      />
      <TextArea
        id="svc-summary"
        label="Short description"
        hint="One or two sentences. Up to 400 characters."
        error={errors.summary?.message}
        {...register('summary')}
      />
      <Controller
        control={control}
        name="tags"
        render={({ field }) => (
          <div>
            <label htmlFor="svc-tags" className="font-medium text-heading">
              Tags <span className="font-normal text-muted">(optional)</span>
            </label>
            <p id="svc-tags-hint" className="mt-0.5 text-sm text-muted">
              Separate with commas, e.g. Marketing videos, Social content. Up to 8.
            </p>
            <input
              id="svc-tags"
              aria-describedby={`svc-tags-hint${errors.tags ? ' svc-tags-error' : ''}`}
              aria-invalid={errors.tags ? true : undefined}
              className={inputClass}
              defaultValue={(field.value ?? []).join(', ')}
              onBlur={field.onBlur}
              onChange={(e) =>
                field.onChange(
                  e.target.value
                    .split(',')
                    .map((t) => t.trim())
                    .filter(Boolean),
                )
              }
            />
            {errors.tags && (
              <p id="svc-tags-error" className="mt-1.5 text-sm font-medium text-secondary">
                {errors.tags.message ?? 'Each tag can be up to 40 characters.'}
              </p>
            )}
          </div>
        )}
      />
      <div className="flex items-end gap-4">
        <div className="flex-1">
          <SelectField
            id="svc-icon"
            label="Icon"
            error={errors.icon?.message}
            {...register('icon')}
          >
            {Object.keys(ICONS).map((key) => (
              <option key={key} value={key}>
                {ICON_LABELS[key] ?? key}
              </option>
            ))}
          </SelectField>
        </div>
        <span className="mb-0.5 flex size-12 shrink-0 items-center justify-center rounded-2xl bg-surface-tint text-primary">
          <PreviewIcon aria-hidden="true" className="size-6" />
        </span>
      </div>
      <Checkbox
        id="svc-published"
        label="Show on the website"
        hint="Untick to hide this service without deleting it."
        {...register('isPublished')}
      />
      <ErrorNote message={save.error ? errorMessage(save.error) : null} />
      <div className="flex justify-end pt-2">
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? 'Saving…' : 'Save'}
        </Button>
      </div>
    </form>
  );
}
