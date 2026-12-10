import { Suspense, lazy, useState } from 'react';
import { Copy, Mail, MessageCircle, Phone } from 'lucide-react';
import { Section } from '@/components/ui/Section';
import { phoneDisplay, settings } from '@/content/site';

const ContactForm = lazy(() => import('./ContactForm'));

/** Same footprint as the form, so the page does not jump when it loads. */
function FormSkeleton() {
  return (
    <div
      role="status"
      className="min-h-[640px] animate-pulse rounded-3xl border border-border bg-surface p-8"
    >
      <span className="sr-only">Loading the contact form…</span>
    </div>
  );
}

export function Contact() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(settings.contactEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* clipboard blocked: the mailto link still works */
    }
  };

  return (
    <Section
      id="contact"
      eyebrow="Contact us"
      title="Let's build something together"
      intro="Tell us what you have in mind. We read every message and reply by email."
    >
      <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
        {/* Direct contact options */}
        <aside aria-label="Other ways to reach us" className="space-y-4">
          <div className="rounded-3xl border border-border bg-surface p-6">
            <div className="flex items-start gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-surface-tint text-primary">
                <Mail aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0">
                <h3 className="font-semibold">Email</h3>
                <a href={`mailto:${settings.contactEmail}`} className="break-all">
                  {settings.contactEmail}
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="mt-2 flex min-h-11 items-center gap-2 text-sm font-medium text-muted hover:text-heading"
                >
                  <Copy aria-hidden="true" className="size-4" />
                  {copied ? 'Copied!' : 'Copy address'}
                </button>
                <span className="sr-only" aria-live="polite">
                  {copied ? 'Email address copied to clipboard' : ''}
                </span>
              </div>
            </div>
          </div>
          <div className="rounded-3xl border border-border bg-surface p-6">
            <div className="flex items-start gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-surface-tint text-primary">
                <Phone aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h3 className="font-semibold">Phone</h3>
                <a href={`tel:${settings.phone}`}>{phoneDisplay}</a>
              </div>
            </div>
          </div>
          <div className="rounded-3xl border border-border bg-surface p-6">
            <div className="flex items-start gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-surface-tint text-primary">
                <MessageCircle aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h3 className="font-semibold">WhatsApp</h3>
                <a
                  href={`https://wa.me/${settings.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Chat with us<span className="sr-only"> on WhatsApp (opens in a new tab)</span>
                </a>
              </div>
            </div>
          </div>
        </aside>

        <Suspense fallback={<FormSkeleton />}>
          <ContactForm />
        </Suspense>
      </div>
    </Section>
  );
}
