import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import type { SmtpConfig, ContactPayload } from './types';

function defaultEmailTemplate(payload: ContactPayload): string {
  const lines: string[] = [
    '<h2>New contact form submission</h2>',
    '<table style="border-collapse: collapse; font-family: sans-serif;">',
  ];
  if (payload.name) {
    lines.push(`<tr><td style="padding: 6px 12px 6px 0; font-weight: bold;">Name</td><td style="padding: 6px 0;">${escapeHtml(payload.name)}</td></tr>`);
  }
  lines.push(`<tr><td style="padding: 6px 12px 6px 0; font-weight: bold;">Email</td><td style="padding: 6px 0;">${escapeHtml(payload.email)}</td></tr>`);
  if (payload.phone) {
    lines.push(`<tr><td style="padding: 6px 12px 6px 0; font-weight: bold;">Phone</td><td style="padding: 6px 0;">${escapeHtml(payload.phone)}</td></tr>`);
  }
  if (payload.subject) {
    lines.push(`<tr><td style="padding: 6px 12px 6px 0; font-weight: bold;">Subject</td><td style="padding: 6px 0;">${escapeHtml(payload.subject)}</td></tr>`);
  }
  lines.push(`<tr><td style="padding: 6px 12px 6px 0; font-weight: bold; vertical-align: top;">Message</td><td style="padding: 6px 0;">${escapeHtml(payload.message).replace(/\n/g, '<br>')}</td></tr>`);
  lines.push('</table>');
  return lines.join('\n');
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function createTransport(smtp: SmtpConfig): Transporter {
  return nodemailer.createTransport(smtp);
}

export function sendMail(
  transport: Transporter,
  config: { from: string; to: string },
  payload: ContactPayload,
  htmlBody: string
): Promise<void> {
  const subject = payload.subject || 'Contact form submission';
  return transport.sendMail({
    from: config.from,
    to: config.to,
    replyTo: payload.email,
    subject,
    html: htmlBody,
    text: `Name: ${payload.name ?? '—'}\nEmail: ${payload.email}\nPhone: ${payload.phone ?? '—'}\nSubject: ${payload.subject ?? '—'}\n\nMessage:\n${payload.message}`,
  }) as Promise<void>;
}

export function defaultTemplate(payload: ContactPayload): string {
  return defaultEmailTemplate(payload);
}
