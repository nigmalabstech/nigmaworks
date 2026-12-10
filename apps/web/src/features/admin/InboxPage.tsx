import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import {
  AlertTriangle,
  Archive,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Inbox as InboxIcon,
  Mail,
  MailOpen,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { SERVICE_INTEREST_LABELS, adminMessageSchema, type AdminMessage } from '@nigmaworks/shared';
import { Button, buttonClass } from '@/components/ui/Button';
import { adminRequest, errorMessage } from './api';
import { adminKeys, useAdminMutation, useMessages, type MessageFilter } from './hooks';
import { ConfirmDialog, ErrorNote, Loading, PageHeader, useNotify } from './ui';
import { ADMIN_TITLE } from './ui';
import { usePageTitle } from '@/hooks/usePageTitle';

const FILTERS: { value: MessageFilter; label: string }[] = [
  { value: 'inbox', label: 'Inbox' },
  { value: 'archived', label: 'Archived' },
  { value: 'all', label: 'All' },
];

const PAGE_SIZE = 20;

const dateFormat = new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeStyle: 'short' });
const formatDate = (iso: string) => dateFormat.format(new Date(iso));

function EmailStatus({ msg }: { msg: AdminMessage }) {
  if (!msg.emailError) return null;
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-secondary">
      <AlertTriangle aria-hidden="true" className="size-3.5" /> Not emailed
    </span>
  );
}

export function InboxPage() {
  usePageTitle('Inbox', ADMIN_TITLE);
  const [params, setParams] = useSearchParams();
  const filter = (FILTERS.find((f) => f.value === params.get('filter'))?.value ??
    'inbox') as MessageFilter;
  const page = Math.max(1, Number(params.get('page')) || 1);
  const selectedId = params.get('m');
  const { data, isPending, error } = useMessages(filter, page);

  const setParam = (changes: Record<string, string | null>) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      for (const [k, v] of Object.entries(changes)) {
        if (v === null) next.delete(k);
        else next.set(k, v);
      }
      return next;
    });

  const selected = data?.items.find((m) => m.id === selectedId) ?? null;
  const pages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;

  return (
    <>
      <PageHeader
        title="Inbox"
        intro="Messages sent through the contact form on the website. New ones are emailed to you too."
      />

      <div role="group" aria-label="Show" className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const count =
            f.value === 'inbox'
              ? (data?.counts.NEW ?? 0) + (data?.counts.READ ?? 0)
              : f.value === 'archived'
                ? data?.counts.ARCHIVED
                : undefined;
          return (
            <button
              key={f.value}
              type="button"
              aria-pressed={filter === f.value}
              onClick={() => setParam({ filter: f.value, page: null, m: null })}
              className={`min-h-11 rounded-full border px-4 font-medium ${
                filter === f.value
                  ? 'border-primary bg-primary text-on-primary'
                  : 'border-border bg-surface hover:bg-surface-tint'
              }`}
            >
              {f.label}
              {count !== undefined && <span className="ml-1.5 opacity-80">({count})</span>}
            </button>
          );
        })}
      </div>

      {isPending ? (
        <Loading label="Loading messages…" />
      ) : error ? (
        <div className="mt-6">
          <ErrorNote message={errorMessage(error)} />
        </div>
      ) : data.items.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-border p-12 text-center">
          <InboxIcon aria-hidden="true" className="mx-auto size-10 text-muted" />
          <p className="mt-3 font-semibold text-heading">
            {filter === 'archived' ? 'Nothing archived yet' : 'No messages yet'}
          </p>
          <p className="mt-1 text-sm text-muted">
            New enquiries from the contact form will show up here.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
          <div className={`min-w-0 ${selected ? 'hidden lg:block' : ''}`}>
            <ul className="divide-y divide-border overflow-hidden rounded-3xl border border-border bg-surface">
              {data.items.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => setParam({ m: m.id })}
                    aria-current={m.id === selectedId ? 'true' : undefined}
                    className={`block w-full px-5 py-4 text-left hover:bg-surface-tint/60 ${
                      m.id === selectedId ? 'bg-surface-tint' : ''
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {m.status === 'NEW' && (
                        <span
                          className="size-2.5 shrink-0 rounded-full bg-accent"
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={`truncate ${m.status === 'NEW' ? 'font-bold text-heading' : 'font-medium'}`}
                      >
                        {m.name}
                      </span>
                      {m.status === 'NEW' && <span className="sr-only">(new)</span>}
                      <span className="ml-auto shrink-0 text-xs text-muted">
                        {formatDate(m.createdAt)}
                      </span>
                    </span>
                    <span className="mt-1 block truncate text-sm text-muted">{m.message}</span>
                    <span className="mt-1 flex flex-wrap items-center gap-3">
                      {m.service && (
                        <span className="text-xs font-medium text-primary">
                          {SERVICE_INTEREST_LABELS[m.service]}
                        </span>
                      )}
                      <EmailStatus msg={m} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {pages > 1 && (
              <nav aria-label="Pages" className="mt-4 flex items-center justify-between">
                <Button
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => setParam({ page: String(page - 1), m: null })}
                >
                  <ChevronLeft aria-hidden="true" className="size-4" /> Newer
                </Button>
                <span className="text-sm text-muted">
                  Page {page} of {pages}
                </span>
                <Button
                  variant="outline"
                  disabled={page >= pages}
                  onClick={() => setParam({ page: String(page + 1), m: null })}
                >
                  Older <ChevronRight aria-hidden="true" className="size-4" />
                </Button>
              </nav>
            )}
          </div>

          {selected ? (
            <MessageDetail key={selected.id} msg={selected} onClose={() => setParam({ m: null })} />
          ) : (
            <p className="hidden self-start rounded-3xl border border-dashed border-border p-12 text-center text-muted lg:block">
              Choose a message to read it.
            </p>
          )}
        </div>
      )}
    </>
  );
}

function MessageDetail({ msg, onClose }: { msg: AdminMessage; onClose: () => void }) {
  const notify = useNotify();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const setStatus = useAdminMutation(
    (status: AdminMessage['status']) =>
      adminRequest('PATCH', `/admin/messages/${msg.id}`, {
        body: { status },
        schema: adminMessageSchema,
      }),
    [adminKeys.messages],
  );
  const remove = useAdminMutation(
    () => adminRequest('DELETE', `/admin/messages/${msg.id}`),
    [adminKeys.messages],
  );
  const resend = useAdminMutation(
    () => adminRequest('POST', `/admin/messages/${msg.id}/resend`, { schema: adminMessageSchema }),
    [adminKeys.messages],
  );

  useEffect(() => headingRef.current?.focus(), []);

  // Opening a new message marks it as read.
  const { mutate: markStatus } = setStatus;
  useEffect(() => {
    if (msg.status === 'NEW') markStatus('READ');
  }, [msg.status, markStatus]);

  const change = (status: AdminMessage['status'], done: string) =>
    setStatus.mutate(status, {
      onSuccess: () => {
        notify(done);
        if (status === 'ARCHIVED' || status === 'NEW') onClose();
      },
    });

  const replyHref = `mailto:${msg.email}?subject=${encodeURIComponent(
    'Re: your enquiry to NigmaWorks',
  )}`;
  const failure = setStatus.error ?? remove.error ?? resend.error;

  return (
    <article
      aria-labelledby="message-title"
      className="self-start rounded-3xl border border-border bg-surface p-6 sm:p-8"
    >
      <button
        type="button"
        onClick={onClose}
        className="mb-4 inline-flex min-h-11 items-center gap-2 font-medium text-link lg:hidden"
      >
        <ArrowLeft aria-hidden="true" className="size-4" /> Back to messages
      </button>
      <h2
        id="message-title"
        ref={headingRef}
        tabIndex={-1}
        className="text-2xl font-bold outline-none"
      >
        {msg.name}
      </h2>
      <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
        <dt className="text-muted">Email</dt>
        <dd>
          <a href={`mailto:${msg.email}`} className="break-all">
            {msg.email}
          </a>
        </dd>
        {msg.company && (
          <>
            <dt className="text-muted">Company</dt>
            <dd>{msg.company}</dd>
          </>
        )}
        <dt className="text-muted">Interested in</dt>
        <dd>{msg.service ? SERVICE_INTEREST_LABELS[msg.service] : 'Not specified'}</dd>
        <dt className="text-muted">Received</dt>
        <dd>{formatDate(msg.createdAt)}</dd>
      </dl>

      <p className="mt-6 rounded-2xl bg-surface-tint p-5 whitespace-pre-wrap">{msg.message}</p>

      {msg.emailError && (
        <div className="mt-6 rounded-2xl border-2 border-secondary p-4 text-sm">
          <p className="font-semibold">This message wasn’t emailed to you</p>
          <p className="mt-1 text-muted">{msg.emailError}</p>
          <Button
            variant="outline"
            className="mt-3"
            disabled={resend.isPending}
            onClick={() =>
              resend.mutate(undefined, {
                onSuccess: (updated) =>
                  notify(updated.emailError ? 'Still couldn’t send the email' : 'Email sent'),
              })
            }
          >
            <RefreshCw aria-hidden="true" className="size-4" />
            {resend.isPending ? 'Sending…' : 'Try sending the email again'}
          </Button>
        </div>
      )}

      <div className="mt-6">
        <ErrorNote message={failure ? errorMessage(failure) : null} />
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <a href={replyHref} className={buttonClass('primary')}>
          <Mail aria-hidden="true" className="size-4" /> Reply by email
        </a>
        {msg.status === 'ARCHIVED' ? (
          <Button variant="outline" onClick={() => change('READ', 'Moved back to the inbox')}>
            <InboxIcon aria-hidden="true" className="size-4" /> Move to inbox
          </Button>
        ) : (
          <>
            <Button variant="outline" onClick={() => change('ARCHIVED', 'Message archived')}>
              <Archive aria-hidden="true" className="size-4" /> Archive
            </Button>
            <Button variant="outline" onClick={() => change('NEW', 'Marked as unread')}>
              <MailOpen aria-hidden="true" className="size-4" /> Mark unread
            </Button>
          </>
        )}
        <Button variant="outline" onClick={() => setConfirmDelete(true)}>
          <Trash2 aria-hidden="true" className="size-4" /> Delete
        </Button>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete this message?"
        body={
          <>
            The message from <strong className="text-heading">{msg.name}</strong> will be deleted
            for good. To keep it out of the way instead, archive it.
          </>
        }
        confirmLabel="Delete message"
        pending={remove.isPending}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() =>
          remove.mutate(undefined, {
            onSuccess: () => {
              setConfirmDelete(false);
              notify('Message deleted');
              onClose();
            },
          })
        }
      />
    </article>
  );
}
