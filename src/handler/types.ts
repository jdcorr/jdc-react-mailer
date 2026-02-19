/**
 * SMTP options passed to Nodemailer createTransport().
 */
export interface SmtpConfig {
  host: string;
  port: number;
  secure?: boolean;
  auth: {
    user: string;
    pass: string;
  };
}

/**
 * Configuration for the mailer route handler.
 */
export interface MailerHandlerConfig {
  /** Nodemailer-compatible SMTP config */
  smtp: SmtpConfig;
  /** Recipient email address */
  to: string;
  /** From address (and optional name, e.g. "Site <noreply@site.com>") */
  from: string;
  /** Optional rate limit: max requests per minute per IP */
  rateLimit?: number;
  /** Optional allowed origins for CORS (default: same origin) */
  allowedOrigins?: string[];
  /** Optional custom email body template. Receives payload and returns HTML string */
  emailTemplate?: (payload: ContactPayload) => string;
}

/**
 * Validated payload from the contact form (handler expectation).
 */
export interface ContactPayload {
  name?: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  website?: string;
}
