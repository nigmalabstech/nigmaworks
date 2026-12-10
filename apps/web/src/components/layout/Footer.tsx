import { Mail, MessageCircle, Phone } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { navLinks, phoneDisplay, settings } from '@/content/site';

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo title="NigmaWorks" className="h-12 w-auto" />
          <p className="mt-4 font-display text-lg font-semibold tracking-[0.2em] text-heading uppercase">
            You ask. <span className="text-highlight">We build.</span>
          </p>
          <p className="mt-2 max-w-xs text-sm text-muted">
            Software innovation services for brands, content creators and businesses.
          </p>
        </div>

        <nav aria-label="Footer">
          <h2 className="text-sm font-semibold tracking-wide text-heading uppercase">Explore</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {navLinks.map((l) => (
              <li key={l.id}>
                <a href={`/#${l.id}`} className="text-muted no-underline hover:text-heading">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold tracking-wide text-heading uppercase">
            Get in touch
          </h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <a
                href={`mailto:${settings.contactEmail}`}
                className="inline-flex items-center gap-2 break-all"
              >
                <Mail aria-hidden="true" className="size-4 shrink-0" />
                {settings.contactEmail}
              </a>
            </li>
            <li>
              <a href={`tel:${settings.phone}`} className="inline-flex items-center gap-2">
                <Phone aria-hidden="true" className="size-4 shrink-0" />
                {phoneDisplay}
              </a>
            </li>
            <li>
              <a
                href={`https://wa.me/${settings.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2"
              >
                <MessageCircle aria-hidden="true" className="size-4 shrink-0" />
                WhatsApp us
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-6xl px-4 py-6 text-sm text-muted sm:px-6">
          © {new Date().getFullYear()} NigmaWorks. Proudly built in Nigeria.
        </p>
      </div>
    </footer>
  );
}
