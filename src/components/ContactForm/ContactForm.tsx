import React from 'react';
import { useContactForm, DEFAULT_LABELS, HONEPOT_NAME } from '../../hooks/useContactForm';
import type { ContactFormProps, FormFieldName, ThemeOverrides } from './types';
/* Consumer imports: import 'jdc-react-mailer/style.css' */

const DEFAULT_FIELDS: FormFieldName[] = ['name', 'email', 'subject', 'message'];

const THEME_KEYS: Record<keyof ThemeOverrides, string> = {
  primary: '--jdcm-primary',
  primaryHover: '--jdcm-primary-hover',
  bg: '--jdcm-bg',
  surface: '--jdcm-surface',
  border: '--jdcm-border',
  text: '--jdcm-text',
  muted: '--jdcm-muted',
  error: '--jdcm-error',
  success: '--jdcm-success',
  radius: '--jdcm-radius',
  spacing: '--jdcm-spacing',
  fontFamily: '--jdcm-font',
};

function themeToStyle(theme: ThemeOverrides): React.CSSProperties {
  const style: React.CSSProperties = {};
  for (const [key, value] of Object.entries(theme)) {
    const cssVar = THEME_KEYS[key as keyof ThemeOverrides];
    if (cssVar && value != null) style[cssVar as keyof React.CSSProperties] = value;
  }
  return style;
}

export function ContactForm({
  endpoint,
  fields = DEFAULT_FIELDS,
  labels = {},
  placeholders = {},
  theme,
  successMessage = "Thanks! I'll be in touch.",
  onSuccess,
  onError,
  className,
  submitLabel = 'Send message',
}: ContactFormProps) {
  const {
    values,
    errors,
    submitState,
    errorMessage,
    setValue,
    setErrorMessage,
    submit,
  } = useContactForm({ endpoint, fields, onSuccess, onError });

  const rootClassName = ['jdcm-root', className].filter(Boolean).join(' ');
  const rootStyle = theme ? themeToStyle(theme) : undefined;

  return (
    <div
      className={rootClassName}
      style={rootStyle}
      {...(theme ? { 'data-theme-set': 'true' } : {})}
      role="region"
      aria-label="Contact form"
    >
      {submitState === 'success' && (
        <p className="jdcm-success-msg" role="status">
          {successMessage}
        </p>
      )}

      {submitState === 'error' && errorMessage && (
        <div className="jdcm-error-banner" role="alert">
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            aria-label="Dismiss error"
          >
            Dismiss
          </button>
        </div>
      )}

      {submitState !== 'success' && (
        <form className="jdcm-form" onSubmit={submit} noValidate>
          {/* Honeypot */}
          <div className="jdcm-field jdcm-hp" aria-hidden="true">
            <label htmlFor="jdcm-website">Website</label>
            <input
              id="jdcm-website"
              type="text"
              name={HONEPOT_NAME}
              tabIndex={-1}
              autoComplete="off"
              value={values.website ?? ''}
              onChange={(e) => setValue(HONEPOT_NAME, e.target.value)}
            />
          </div>

          {fields.includes('name') && (
            <div className="jdcm-field">
              <label htmlFor="jdcm-name">
                {labels.name ?? DEFAULT_LABELS.name}
              </label>
              <input
                id="jdcm-name"
                type="text"
                name="name"
                autoComplete="name"
                placeholder={placeholders.name}
                value={values.name ?? ''}
                onChange={(e) => setValue('name', e.target.value)}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'jdcm-name-err' : undefined}
              />
              {errors.name && (
                <span id="jdcm-name-err" className="jdcm-error-msg">
                  {errors.name}
                </span>
              )}
            </div>
          )}

          {fields.includes('email') && (
            <div className="jdcm-field">
              <label htmlFor="jdcm-email">
                {labels.email ?? DEFAULT_LABELS.email}
              </label>
              <input
                id="jdcm-email"
                type="email"
                name="email"
                required
                autoComplete="email"
                placeholder={placeholders.email}
                value={values.email ?? ''}
                onChange={(e) => setValue('email', e.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'jdcm-email-err' : undefined}
              />
              {errors.email && (
                <span id="jdcm-email-err" className="jdcm-error-msg">
                  {errors.email}
                </span>
              )}
            </div>
          )}

          {fields.includes('phone') && (
            <div className="jdcm-field">
              <label htmlFor="jdcm-phone">
                {labels.phone ?? DEFAULT_LABELS.phone}
              </label>
              <input
                id="jdcm-phone"
                type="tel"
                name="phone"
                autoComplete="tel"
                placeholder={placeholders.phone}
                value={values.phone ?? ''}
                onChange={(e) => setValue('phone', e.target.value)}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? 'jdcm-phone-err' : undefined}
              />
              {errors.phone && (
                <span id="jdcm-phone-err" className="jdcm-error-msg">
                  {errors.phone}
                </span>
              )}
            </div>
          )}

          {fields.includes('subject') && (
            <div className="jdcm-field">
              <label htmlFor="jdcm-subject">
                {labels.subject ?? DEFAULT_LABELS.subject}
              </label>
              <input
                id="jdcm-subject"
                type="text"
                name="subject"
                autoComplete="off"
                placeholder={placeholders.subject}
                value={values.subject ?? ''}
                onChange={(e) => setValue('subject', e.target.value)}
                aria-invalid={Boolean(errors.subject)}
                aria-describedby={errors.subject ? 'jdcm-subject-err' : undefined}
              />
              {errors.subject && (
                <span id="jdcm-subject-err" className="jdcm-error-msg">
                  {errors.subject}
                </span>
              )}
            </div>
          )}

          {fields.includes('message') && (
            <div className="jdcm-field">
              <label htmlFor="jdcm-message">
                {labels.message ?? DEFAULT_LABELS.message}
              </label>
              <textarea
                id="jdcm-message"
                name="message"
                required
                placeholder={placeholders.message}
                value={values.message ?? ''}
                onChange={(e) => setValue('message', e.target.value)}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'jdcm-message-err' : undefined}
              />
              {errors.message && (
                <span id="jdcm-message-err" className="jdcm-error-msg">
                  {errors.message}
                </span>
              )}
            </div>
          )}

          <button
            type="submit"
            className="jdcm-submit"
            disabled={submitState === 'loading'}
            aria-busy={submitState === 'loading'}
          >
            {submitState === 'loading' && (
              <span className="jdcm-spinner" aria-hidden="true" />
            )}
            {submitState === 'loading' ? 'Sending…' : submitLabel}
          </button>
        </form>
      )}
    </div>
  );
}
