import { useRef, useState, type ChangeEvent } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ImagePlus, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  adminTeamMemberSchema,
  teamMemberInputSchema,
  uploadResultSchema,
  type AdminTeamMember,
} from '@nigmaworks/shared';
import type { z } from 'zod';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { bundledPhotos } from '@/content/site';
import { adminRequest, errorMessage } from './api';
import { adminKeys, useAdminMutation, useAdminTeam } from './hooks';
import { MoveButtons } from './MoveButtons';
import { moveId } from './reorder';
import {
  Checkbox,
  ConfirmDialog,
  ErrorNote,
  Loading,
  Modal,
  PageHeader,
  TextArea,
  TextField,
  useNotify,
} from './ui';
import { ADMIN_TITLE } from './ui';
import { usePageTitle } from '@/hooks/usePageTitle';

type FormIn = z.input<typeof teamMemberInputSchema>;
type FormOut = z.output<typeof teamMemberInputSchema>;

const MAX_BYTES = 3 * 1024 * 1024;

/** What the public site shows: an uploaded photo, else the one bundled with the site. */
const photoFor = (m: Pick<AdminTeamMember, 'id' | 'photoUrl'>) =>
  m.photoUrl ?? bundledPhotos[m.id] ?? undefined;

export function TeamPage() {
  usePageTitle('Team', ADMIN_TITLE);
  const notify = useNotify();
  const { data: team, isPending, error } = useAdminTeam();
  const [editing, setEditing] = useState<AdminTeamMember | 'new' | null>(null);
  const [deleting, setDeleting] = useState<AdminTeamMember | null>(null);

  const reorder = useAdminMutation(
    (ids: string[]) => adminRequest('PUT', '/admin/team/order', { body: { ids } }),
    [adminKeys.team],
  );
  const remove = useAdminMutation(
    (id: string) => adminRequest('DELETE', `/admin/team/${id}`),
    [adminKeys.team],
  );

  return (
    <>
      <PageHeader
        title="Team"
        intro="The people shown in “Meet the team” on the website, in this order."
        action={
          <Button onClick={() => setEditing('new')}>
            <Plus aria-hidden="true" className="size-4" /> Add team member
          </Button>
        }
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
        <ul className="mt-4 space-y-3">
          {team.map((m, i) => (
            <li
              key={m.id}
              className="flex flex-wrap items-center gap-4 rounded-3xl border border-border bg-surface p-4"
            >
              <Avatar
                name={m.fullName}
                photoUrl={photoFor(m)}
                className="size-16 shrink-0 overflow-hidden rounded-2xl text-sm [&_span]:text-xl"
              />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-heading">
                  {m.fullName}
                  {!m.isPublished && (
                    <span className="ml-2 rounded-full bg-surface-tint px-2 py-0.5 text-xs font-semibold text-muted">
                      Hidden
                    </span>
                  )}
                </p>
                <p className="text-sm text-muted">{m.role}</p>
              </div>
              <div className="flex items-center gap-2">
                <MoveButtons
                  name={m.fullName}
                  isFirst={i === 0}
                  isLast={i === team.length - 1}
                  disabled={reorder.isPending}
                  onMove={(dir) =>
                    reorder.mutate(
                      moveId(
                        team.map((t) => t.id),
                        m.id,
                        dir,
                      ),
                    )
                  }
                />
                <Button
                  variant="outline"
                  aria-label={`Edit ${m.fullName}`}
                  onClick={() => setEditing(m)}
                >
                  <Pencil aria-hidden="true" className="size-4" /> Edit
                </Button>
                <button
                  type="button"
                  onClick={() => setDeleting(m)}
                  className="flex size-11 items-center justify-center rounded-full hover:bg-surface-tint"
                >
                  <Trash2 aria-hidden="true" className="size-4" />
                  <span className="sr-only">Remove {m.fullName}</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={editing !== null}
        title={editing === 'new' ? 'Add team member' : 'Edit team member'}
        onClose={() => setEditing(null)}
      >
        {editing !== null && (
          <MemberForm
            member={editing === 'new' ? null : editing}
            onDone={(name) => {
              setEditing(null);
              notify(`${name} saved`);
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        title="Remove this team member?"
        body={
          <>
            <strong className="text-heading">{deleting?.fullName}</strong> will be removed from the
            website. To take them off the site for now, edit them and untick “Show on the website”.
          </>
        }
        confirmLabel="Remove"
        pending={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() =>
          deleting &&
          remove.mutate(deleting.id, {
            onSuccess: () => {
              notify(`${deleting.fullName} removed`);
              setDeleting(null);
            },
          })
        }
      />
    </>
  );
}

function MemberForm({
  member,
  onDone,
}: {
  member: AdminTeamMember | null;
  onDone: (name: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<FormIn, unknown, FormOut>({
    resolver: zodResolver(teamMemberInputSchema),
    defaultValues: {
      fullName: member?.fullName ?? '',
      role: member?.role ?? '',
      bio: member?.bio ?? '',
      photoUrl: member?.photoUrl ?? '',
      linkedinUrl: member?.linkedinUrl ?? '',
      isPublished: member?.isPublished ?? true,
    },
  });
  const photoUrl = useWatch({ control, name: 'photoUrl' });
  const fullName = useWatch({ control, name: 'fullName' });

  const save = useAdminMutation(
    (data: FormOut) =>
      member
        ? adminRequest('PATCH', `/admin/team/${member.id}`, {
            body: data,
            schema: adminTeamMemberSchema,
          })
        : adminRequest('POST', '/admin/team', { body: data, schema: adminTeamMemberSchema }),
    [adminKeys.team],
  );
  const upload = useAdminMutation((file: File) => {
    const form = new FormData();
    form.append('file', file);
    return adminRequest('POST', '/admin/uploads', { body: form, schema: uploadResultSchema });
  }, []);

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    setUploadError(null);
    if (!file) return;
    if (file.size > MAX_BYTES)
      return setUploadError('That file is too big. Use an image under 3 MB.');
    upload.mutate(file, {
      onSuccess: ({ url }) => setValue('photoUrl', url, { shouldDirty: true }),
      onError: (err) => setUploadError(errorMessage(err)),
    });
  };

  const preview = photoUrl || (member ? bundledPhotos[member.id] : undefined);

  return (
    <form
      noValidate
      onSubmit={handleSubmit((data) => save.mutate(data, { onSuccess: (m) => onDone(m.fullName) }))}
      className="space-y-5"
    >
      <fieldset>
        <legend className="font-medium text-heading">Photo</legend>
        <p className="text-sm text-muted">
          Square photos work best. JPG, PNG or WebP, up to 3 MB. This is how it will be cropped on
          the site.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <Avatar
            name={fullName || 'New member'}
            photoUrl={preview}
            className="size-28 shrink-0 overflow-hidden rounded-2xl"
          />
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              id="member-photo"
              onChange={onFile}
            />
            <Button
              type="button"
              variant="outline"
              disabled={upload.isPending}
              onClick={() => fileRef.current?.click()}
            >
              <ImagePlus aria-hidden="true" className="size-4" />
              {upload.isPending ? 'Uploading…' : photoUrl ? 'Change photo' : 'Upload photo'}
            </Button>
            {photoUrl && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setValue('photoUrl', '', { shouldDirty: true })}
              >
                <X aria-hidden="true" className="size-4" /> Remove photo
              </Button>
            )}
          </div>
        </div>
        {!photoUrl && member && bundledPhotos[member.id] && (
          <p className="mt-2 text-sm text-muted">Showing the photo that came with the website.</p>
        )}
        <div className="mt-2">
          <ErrorNote message={uploadError} />
        </div>
      </fieldset>

      <TextField
        id="member-name"
        label="Full name"
        autoComplete="off"
        error={errors.fullName?.message}
        {...register('fullName')}
      />
      <TextField id="member-role" label="Role" error={errors.role?.message} {...register('role')} />
      <TextArea
        id="member-bio"
        label="Short bio"
        optional
        hint="One or two sentences. Up to 600 characters."
        error={errors.bio?.message}
        {...register('bio')}
      />
      <TextField
        id="member-linkedin"
        label="LinkedIn profile"
        optional
        type="url"
        placeholder="https://www.linkedin.com/in/…"
        error={errors.linkedinUrl?.message}
        {...register('linkedinUrl')}
      />
      <Checkbox
        id="member-published"
        label="Show on the website"
        hint="Untick to hide this person without deleting them."
        {...register('isPublished')}
      />
      <ErrorNote message={save.error ? errorMessage(save.error) : null} />
      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" disabled={save.isPending || upload.isPending}>
          {save.isPending ? 'Saving…' : 'Save'}
        </Button>
      </div>
    </form>
  );
}
