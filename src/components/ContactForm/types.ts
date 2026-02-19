/**
 * Field names supported by the contact form.
 * Honeypot is always included for spam protection but not configurable in `fields`.
 */
export type FormFieldName = 'name' | 'email' | 'phone' | 'subject' | 'message';

/**
 * Order and inclusion of visible fields.
 */
export type FormFieldsConfig = readonly FormFieldName[];

/**
 * Submit state for the form.
 */
export type SubmitState = 'idle' | 'loading' | 'success' | 'error';

/**
 * Theme overrides applied as CSS custom properties on the form root.
 */
export interface ThemeOverrides {
  primary?: string;
  primaryHover?: string;
  bg?: string;
  surface?: string;
  border?: string;
  text?: string;
  muted?: string;
  error?: string;
  success?: string;
  radius?: string;
  spacing?: string;
  fontFamily?: string;
}

/**
 * Payload sent to the API endpoint (matches handler expectation).
 */
export interface ContactFormPayload {
  name?: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  /** Honeypot; must be empty for valid submission */
  website?: string;
}

/**
 * Props for the ContactForm component.
 */
export interface ContactFormProps {
  /** POST endpoint URL (e.g. /api/contact). Required. */
  endpoint: string;
  /** Field order and inclusion. Default: ['name', 'email', 'subject', 'message'] */
  fields?: FormFieldsConfig;
  /** Override labels per field */
  labels?: Partial<Record<FormFieldName, string>>;
  /** Override placeholders per field */
  placeholders?: Partial<Record<FormFieldName, string>>;
  /** Inline theme overrides (CSS variables) */
  theme?: ThemeOverrides;
  /** Message shown after successful submit */
  successMessage?: string;
  /** Callback when submit succeeds */
  onSuccess?: (data: ContactFormPayload) => void;
  /** Callback when submit fails */
  onError?: (error: Error) => void;
  /** Optional class name for the form root */
  className?: string;
  /** Submit button label */
  submitLabel?: string;
}
