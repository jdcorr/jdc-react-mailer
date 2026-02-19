import type { ContactPayload } from './types';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseBody(body: string): unknown {
  try {
    return JSON.parse(body) as unknown;
  } catch {
    return null;
  }
}

export function validatePayload(
  raw: unknown
): { ok: true; payload: ContactPayload } | { ok: false; message: string } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, message: 'Invalid payload' };
  }
  const o = raw as Record<string, unknown>;
  const email = typeof o.email === 'string' ? o.email.trim() : '';
  const message = typeof o.message === 'string' ? o.message.trim() : '';
  const name = typeof o.name === 'string' ? o.name.trim() : undefined;
  const subject = typeof o.subject === 'string' ? o.subject.trim() : undefined;
  const website = typeof o.website === 'string' ? o.website.trim() : '';

  if (!email) return { ok: false, message: 'Email is required' };
  if (!EMAIL_REGEX.test(email)) return { ok: false, message: 'Invalid email address' };
  if (!message) return { ok: false, message: 'Message is required' };
  if (website) return { ok: false, message: 'Invalid submission' };

  return {
    ok: true,
    payload: { email, message, name, subject },
  };
}
