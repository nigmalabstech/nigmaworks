import { SERVICE_INTEREST_LABELS, type ContactMessageInput } from '@nigmaworks/shared';

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]!);
}

/** Keeps visitor text on one line (for subjects) and short. */
function oneLine(value: string, max = 80): string {
  const flat = value.replace(/[\r\n\t]+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}

type Message = ContactMessageInput & { id: string; createdAt: Date };

/** Notification to the team. Reply-To is the sender, so "Reply" answers them directly. */
export function notificationEmail(msg: Message) {
  const service = msg.service ? SERVICE_INTEREST_LABELS[msg.service] : 'Not specified';
  const rows: [string, string][] = [
    ['Name', msg.name],
    ['Email', msg.email],
    ['Company', msg.company || '—'],
    ['Interested in', service],
    ['Received', msg.createdAt.toUTCString()],
  ];
  const text = [
    ...rows.map(([k, v]) => `${k}: ${v}`),
    '',
    msg.message,
    '',
    `Message id: ${msg.id}`,
  ].join('\n');
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#232770">
<h2 style="margin:0 0 12px">New enquiry from the website</h2>
<table cellpadding="6" style="border-collapse:collapse">${rows
    .map(
      ([k, v]) =>
        `<tr><td style="color:#555"><strong>${k}</strong></td><td>${escapeHtml(v)}</td></tr>`,
    )
    .join('')}</table>
<p style="white-space:pre-wrap;border-left:4px solid #FFB000;padding:8px 12px;background:#f6f7fd">${escapeHtml(msg.message)}</p>
<p style="color:#777;font-size:12px">Message id: ${escapeHtml(msg.id)}</p></div>`;

  return {
    subject: `New enquiry: ${oneLine(msg.name, 60)} (${service})`,
    text,
    html,
    replyTo: { name: oneLine(msg.name, 100), address: msg.email },
  };
}

/**
 * Short confirmation to the sender. It deliberately does not repeat their message, so the
 * form cannot be used to send arbitrary text to someone else's inbox.
 */
export function autoReplyEmail(name: string) {
  const first = oneLine(name, 60).split(' ')[0] || 'there';
  const text = `Hi ${first},

Thanks for getting in touch with NigmaWorks. We've received your message and someone from the team will reply by email.

If it's urgent, you can also reach us on WhatsApp: https://wa.me/2349169092924

You ask. We build.
The NigmaWorks team`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;color:#232770;line-height:1.5">
<p>Hi ${escapeHtml(first)},</p>
<p>Thanks for getting in touch with NigmaWorks. We've received your message and someone from the team will reply by email.</p>
<p>If it's urgent, you can also reach us on <a href="https://wa.me/2349169092924">WhatsApp</a>.</p>
<p><strong>You ask. We build.</strong><br>The NigmaWorks team</p></div>`;
  return { subject: 'We received your message: NigmaWorks', text, html };
}
