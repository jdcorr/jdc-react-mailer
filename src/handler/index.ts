import type { NextRequest } from 'next/server';
import type { MailerHandlerConfig } from './types';
import { createTransport, sendMail, defaultTemplate } from './mailer';
import { parseBody, validatePayload } from './validate';

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]?.trim() ?? 'unknown';
  const realIp = request.headers.get('x-real-ip');
  if (realIp) return realIp;
  return 'unknown';
}

export function createMailerHandler(config: MailerHandlerConfig) {
  const transport = createTransport(config.smtp);
  const template = config.emailTemplate ?? defaultTemplate;

  const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
  const rateLimit = config.rateLimit ?? 0;
  const windowMs = 60_000;

  function checkRateLimit(ip: string): boolean {
    if (rateLimit <= 0) return true;
    const now = Date.now();
    const entry = rateLimitMap.get(ip);
    if (!entry) {
      rateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
      return true;
    }
    if (now > entry.resetAt) {
      rateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
      return true;
    }
    entry.count += 1;
    return entry.count <= rateLimit;
  }

  async function POST(request: NextRequest) {
    const origin = request.headers.get('origin') ?? '';
    const allowedOrigins = config.allowedOrigins;
    if (allowedOrigins && allowedOrigins.length > 0 && origin && !allowedOrigins.includes(origin)) {
      return new Response(
        JSON.stringify({ success: false, message: 'Forbidden' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const ip = getClientIp(request);
    if (!checkRateLimit(ip)) {
      return new Response(
        JSON.stringify({ success: false, message: 'Too many requests' }),
        { status: 429, headers: { 'Content-Type': 'application/json' } }
      );
    }

    let body: string;
    try {
      body = await request.text();
    } catch {
      return new Response(
        JSON.stringify({ success: false, message: 'Bad request' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const raw = parseBody(body);
    const validated = validatePayload(raw);
    if (!validated.ok) {
      return new Response(
        JSON.stringify({ success: false, message: validated.message }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    try {
      const html = template(validated.payload);
      await sendMail(transport, { from: config.from, to: config.to }, validated.payload, html);
      return new Response(
        JSON.stringify({ success: true }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to send email';
      return new Response(
        JSON.stringify({ success: false, message }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }
  }

  return { POST };
}

export type { MailerHandlerConfig, ContactPayload, SmtpConfig } from './types';
