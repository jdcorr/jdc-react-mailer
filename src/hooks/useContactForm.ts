import { useState, useCallback } from 'react';
import type {
  FormFieldName,
  FormFieldsConfig,
  ContactFormPayload,
  SubmitState,
} from '../components/ContactForm/types';

const DEFAULT_FIELDS: FormFieldsConfig = ['name', 'email', 'subject', 'message'];

const DEFAULT_LABELS: Record<FormFieldName, string> = {
  name: 'Name',
  email: 'Email',
  phone: 'Phone (optional)',
  subject: 'Subject',
  message: 'Message',
};

const HONEPOT_NAME = 'website';

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function isValidPhone(value: string): boolean {
  return /^[0-9()\-\s+.ext]+$/.test(value.trim());
}

function getFieldErrors(
  payload: Partial<ContactFormPayload>,
  fields: FormFieldsConfig
): Partial<Record<FormFieldName, string>> {
  const errors: Partial<Record<FormFieldName, string>> = {};

  if (fields.includes('name') && payload.name !== undefined) {
    const v = String(payload.name).trim();
    if (!v) errors.name = 'Name is required';
  }

  if (fields.includes('email')) {
    const v = String(payload.email ?? '').trim();
    if (!v) errors.email = 'Email is required';
    else if (!isValidEmail(v)) errors.email = 'Please enter a valid email address';
  }

  if (fields.includes('phone') && payload.phone) {
    const v = String(payload.phone).trim();
    if (v && !isValidPhone(v)) errors.phone = 'Please enter a valid phone number';
  }

  if (fields.includes('subject') && payload.subject !== undefined) {
    const v = String(payload.subject).trim();
    if (!v) errors.subject = 'Subject is required';
  }

  if (fields.includes('message')) {
    const v = String(payload.message ?? '').trim();
    if (!v) errors.message = 'Message is required';
  }

  return errors;
}

export interface UseContactFormOptions {
  endpoint: string;
  fields?: FormFieldsConfig;
  onSuccess?: (data: ContactFormPayload) => void;
  onError?: (error: Error) => void;
}

export interface UseContactFormReturn {
  values: Partial<ContactFormPayload>;
  errors: Partial<Record<FormFieldName, string>>;
  submitState: SubmitState;
  errorMessage: string | null;
  setValue: (field: FormFieldName | typeof HONEPOT_NAME, value: string) => void;
  setErrorMessage: (msg: string | null) => void;
  validate: () => boolean;
  submit: (e: React.FormEvent) => Promise<void>;
  reset: () => void;
}

export function useContactForm({
  endpoint,
  fields = DEFAULT_FIELDS,
  onSuccess,
  onError,
}: UseContactFormOptions): UseContactFormReturn {
  const [values, setValues] = useState<Partial<ContactFormPayload>>({});
  const [errors, setErrors] = useState<Partial<Record<FormFieldName, string>>>({});
  const [submitState, setSubmitState] = useState<SubmitState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const setValue = useCallback(
    (field: FormFieldName | typeof HONEPOT_NAME, value: string) => {
      setValues((prev) => ({ ...prev, [field]: value }));
      if (errors[field as FormFieldName]) {
        setErrors((prev) => {
          const next = { ...prev };
          delete next[field as FormFieldName];
          return next;
        });
      }
    },
    [errors]
  );

  const validate = useCallback((): boolean => {
    const payload: Partial<ContactFormPayload> = {
      email: values.email ?? '',
      message: values.message ?? '',
      name: values.name,
      phone: values.phone,
      subject: values.subject,
    };
    const nextErrors = getFieldErrors(payload, fields);
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }, [values, fields]);

  const reset = useCallback(() => {
    setValues({});
    setErrors({});
    setSubmitState('idle');
    setErrorMessage(null);
  }, []);

  const submit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      const payload: Partial<ContactFormPayload> = {
        email: (values.email ?? '').trim(),
        message: (values.message ?? '').trim(),
        name: fields.includes('name') ? (values.name ?? '').trim() : undefined,
        phone: fields.includes('phone') ? (values.phone ?? '').trim() || undefined : undefined,
        subject: fields.includes('subject') ? (values.subject ?? '').trim() : undefined,
        website: (values.website ?? '').trim(),
      };

      if (!validate()) return;

      if (payload.website) {
        setValues({});
        setErrors({});
        setSubmitState('success');
        setErrorMessage(null);
        onSuccess?.(payload as ContactFormPayload);
        return;
      }

      setSubmitState('loading');
      setErrorMessage(null);

      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
          const msg =
            typeof data?.message === 'string'
              ? data.message
              : res.statusText || 'Something went wrong';
          throw new Error(msg);
        }

        setValues({});
        setErrors({});
        setSubmitState('success');
        setErrorMessage(null);
        onSuccess?.(payload as ContactFormPayload);
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Submission failed');
        setSubmitState('error');
        setErrorMessage(error.message);
        onError?.(error);
      }
    },
    [endpoint, fields, values, validate, onSuccess, onError, reset]
  );
  return {
    values,
    errors,
    submitState,
    errorMessage,
    setValue,
    setErrorMessage,
    validate,
    submit,
    reset,
  };
}

export { DEFAULT_LABELS, HONEPOT_NAME };
