import { useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import type { FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import {
  SERVICE_INTERESTS,
  SERVICE_INTEREST_LABELS,
  contactMessageInputSchema,
} from '@nigmaworks/shared';
import type { ContactMessageInput } from '@nigmaworks/shared';
import { Button } from '@/components/ui/Button';
import { ApiError, apiPost } from '@/lib/api';
import { useSettings } from '@/lib/content';
import { useContactPrefill } from '@/lib/contactPrefill';

/**
 * The contact form. Loaded lazily by <Contact> so react-hook-form and zod stay out of
 * the initial bundle.
 */

type Status = 'idle' | 'sending' | 'sent' | 'error' | 'rate-limited';

const FIELD_LABELS: Record<string, string> = {
  name: 'Your name',
  email: 'Email address',
  company: 'Company or brand',
  service: 'What can we help with?',
  message: 'Tell us about your project',
};

const MESSAGE_MAX = 5000;
const emptyToUndefined = (v: unknown) => (v === '' ? undefined : v);

export async function submitContact(data: ContactMessageInput): Promise<void> {
  await apiPost('/contact', data);
}

const inputClass =
  'mt-2 block w-full rounded-xl border border-border bg-surface px-4 py-3 text-text placeholder:text-muted/70 focus:border-primary focus:outline-none focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-focus aria-[invalid=true]:border-secondary';

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 text-sm font-medium text-secondary">
      {message}
    </p>
  );
}

export default function ContactForm() {
  const { service } = useContactPrefill();
  const { contactEmail } = useSettings();
  const [status, setStatus] = useState<Status>('idle');
  const [sentTo, setSentTo] = useState('');
  const [summaryErrors, setSummaryErrors] = useState<FieldErrors<ContactMessageInput>>({});
  const summaryRef = useRef<HTMLDivElement>(null);
  const [invalidAttempts, setInvalidAttempts] = useState(0);
  const successRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    control,
    reset,
    formState: { errors },
  } = useForm<ContactMessageInput>({
    resolver: zodResolver(contactMessageInputSchema),
    mode: 'onTouched',
    shouldFocusError: false,
  });

  // "Enquire" buttons elsewhere on the page pre-select the service.
  useEffect(() => {
    if (service) setValue('service', service);
  }, [service, setValue]);

  useEffect(() => {
    if (status === 'sent') successRef.current?.focus();
  }, [status]);

  const messageLength = useWatch({ control, name: 'message' })?.length ?? 0;

  const onValid = async (data: ContactMessageInput) => {
    setSummaryErrors({});
    setStatus('sending');
    try {
      await submitContact(data);
      setSentTo(data.email);
      setStatus('sent');
      reset();
    } catch (err) {
      if (err instanceof ApiError && err.status === 429) {
        setStatus('rate-limited');
        return;
      }
      // The API checks the same rules as this form, so this is rare; show its reasons inline.
      const fieldErrors = err instanceof ApiError && err.status === 400 ? err.fieldErrors : {};
      const known = Object.entries(fieldErrors).filter(([k]) => k in FIELD_LABELS);
      if (known.length > 0) {
        const errs: FieldErrors<ContactMessageInput> = {};
        for (const [field, message] of known) {
          const name = field as keyof ContactMessageInput;
          setError(name, { type: 'server', message });
          errs[name] = { type: 'server', message };
        }
        setStatus('idle');
        onInvalid(errs);
        return;
      }
      setStatus('error');
    }
  };

  const onInvalid = (errs: FieldErrors<ContactMessageInput>) => {
    setSummaryErrors(errs);
    setInvalidAttempts((n) => n + 1);
  };

  // After each failed attempt, move focus to the summary so screen readers announce it.
  useEffect(() => {
    if (invalidAttempts > 0) summaryRef.current?.focus();
  }, [invalidAttempts]);

  const describedBy = (field: keyof ContactMessageInput, extra?: string) =>
    [errors[field] ? `${field}-error` : null, extra].filter(Boolean).join(' ') || undefined;

  const summaryEntries = Object.entries(summaryErrors).filter(([k]) => k in FIELD_LABELS);

  return (
    <div className="rounded-3xl border border-border bg-surface p-6 shadow-sm sm:p-8">
      {status === 'sent' ? (
        <div
          ref={successRef}
          tabIndex={-1}
          role="status"
          className="py-10 text-center outline-none"
        >
          <CheckCircle2 aria-hidden="true" className="mx-auto size-14 text-brand-mint-400" />
          <h3 className="mt-4 text-2xl font-bold">Message sent. Thank you!</h3>
          <p className="mx-auto mt-2 max-w-md text-muted">
            We'll reply to <strong className="text-heading">{sentTo}</strong>. Keep an eye on your
            inbox (and spam folder, just in case).
          </p>
          <Button variant="outline" className="mt-8" onClick={() => setStatus('idle')}>
            Send another message
          </Button>
        </div>
      ) : (
        <form noValidate onSubmit={handleSubmit(onValid, onInvalid)} aria-describedby="form-note">
          <p id="form-note" className="text-sm text-muted">
            Fields marked <span aria-hidden="true">*</span>
            <span className="sr-only">with an asterisk</span> are required.
          </p>

          {summaryEntries.length > 0 && (
            <div
              ref={summaryRef}
              tabIndex={-1}
              role="alert"
              className="mt-6 rounded-2xl border-2 border-secondary p-4 outline-none"
            >
              <h3 className="font-semibold">
                Please fix {summaryEntries.length === 1 ? 'this' : 'these'} to continue:
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {summaryEntries.map(([field, err]) => (
                  <li key={field}>
                    <a
                      href={`#contact-${field}`}
                      onClick={(e) => {
                        e.preventDefault();
                        document.getElementById(`contact-${field}`)?.focus();
                      }}
                    >
                      {FIELD_LABELS[field]}: {err?.message as string}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="font-medium text-heading">
                {FIELD_LABELS.name} <span aria-hidden="true">*</span>
              </label>
              <input
                id="contact-name"
                autoComplete="name"
                aria-required="true"
                aria-invalid={errors.name ? 'true' : 'false'}
                aria-describedby={describedBy('name')}
                className={inputClass}
                {...register('name')}
              />
              <FieldError id="name-error" message={errors.name?.message} />
            </div>
            <div>
              <label htmlFor="contact-email" className="font-medium text-heading">
                {FIELD_LABELS.email} <span aria-hidden="true">*</span>
              </label>
              <input
                id="contact-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                aria-required="true"
                aria-invalid={errors.email ? 'true' : 'false'}
                aria-describedby={describedBy('email')}
                className={inputClass}
                {...register('email')}
              />
              <FieldError id="email-error" message={errors.email?.message} />
            </div>
            <div>
              <label htmlFor="contact-company" className="font-medium text-heading">
                {FIELD_LABELS.company} <span className="font-normal text-muted">(optional)</span>
              </label>
              <input
                id="contact-company"
                autoComplete="organization"
                className={inputClass}
                {...register('company', { setValueAs: emptyToUndefined })}
              />
            </div>
            <div>
              <label htmlFor="contact-service" className="font-medium text-heading">
                {FIELD_LABELS.service} <span className="font-normal text-muted">(optional)</span>
              </label>
              <select
                id="contact-service"
                className={inputClass}
                {...register('service', { setValueAs: emptyToUndefined })}
              >
                <option value="">Choose a service</option>
                {SERVICE_INTERESTS.map((s) => (
                  <option key={s} value={s}>
                    {SERVICE_INTEREST_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="contact-message" className="font-medium text-heading">
                {FIELD_LABELS.message} <span aria-hidden="true">*</span>
              </label>
              <textarea
                id="contact-message"
                rows={6}
                aria-required="true"
                aria-invalid={errors.message ? 'true' : 'false'}
                aria-describedby={describedBy('message', 'message-hint')}
                placeholder="What are you building, who is it for, and when do you need it?"
                className={`${inputClass} resize-y`}
                {...register('message')}
              />
              <div className="flex justify-between gap-4">
                <FieldError id="message-error" message={errors.message?.message} />
                <p
                  id="message-hint"
                  className={`mt-2 ml-auto shrink-0 text-sm ${messageLength > MESSAGE_MAX ? 'text-secondary' : 'text-muted'}`}
                >
                  {messageLength.toLocaleString()} / {MESSAGE_MAX.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Honeypot: hidden from people and assistive tech, bots tend to fill it. */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label htmlFor="contact-website">Website</label>
            <input
              id="contact-website"
              tabIndex={-1}
              autoComplete="off"
              {...register('website', { setValueAs: emptyToUndefined })}
            />
          </div>

          {status === 'error' && (
            <div role="alert" className="mt-8 rounded-2xl border-2 border-secondary p-4">
              <h3 className="font-semibold">We couldn't send your message</h3>
              <p className="mt-1 text-sm">
                Something went wrong on our side. Please try again, or email us directly at{' '}
                <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
              </p>
            </div>
          )}
          {status === 'rate-limited' && (
            <div role="alert" className="mt-8 rounded-2xl border-2 border-secondary p-4">
              <h3 className="font-semibold">You've sent several messages in a short time</h3>
              <p className="mt-1 text-sm">
                To keep spam out, we limit how often the form can be used. Please try again in 15
                minutes, or email us directly at{' '}
                <a href={`mailto:${contactEmail}`}>{contactEmail}</a>. Your message is still in the
                form.
              </p>
            </div>
          )}

          <Button type="submit" className="mt-8 w-full sm:w-auto" disabled={status === 'sending'}>
            {status === 'sending' ? (
              <>
                <Loader2 aria-hidden="true" className="size-4 animate-spin" /> Sending…
              </>
            ) : (
              <>
                Send message <Send aria-hidden="true" className="size-4" />
              </>
            )}
          </Button>
          <p className="sr-only" aria-live="polite">
            {status === 'sending' ? 'Sending your message' : ''}
          </p>
        </form>
      )}
    </div>
  );
}
