import { describe, it, expect } from 'vitest';
import { parseBody, validatePayload } from './validate';

describe('parseBody', () => {
  it('parses valid JSON', () => {
    expect(parseBody('{"a":1}')).toEqual({ a: 1 });
    expect(parseBody('{"email":"a@b.co","message":"hi"}')).toEqual({
      email: 'a@b.co',
      message: 'hi',
    });
  });

  it('returns null for invalid JSON', () => {
    expect(parseBody('')).toBeNull();
    expect(parseBody('{')).toBeNull();
    expect(parseBody('not json')).toBeNull();
  });
});

describe('validatePayload', () => {
  it('rejects non-objects', () => {
    expect(validatePayload(null)).toEqual({ ok: false, message: 'Invalid payload' });
    expect(validatePayload(undefined)).toEqual({ ok: false, message: 'Invalid payload' });
    expect(validatePayload('string')).toEqual({ ok: false, message: 'Invalid payload' });
    expect(validatePayload([])).toEqual({ ok: false, message: 'Invalid payload' });
  });

  it('requires email', () => {
    expect(validatePayload({ message: 'hi' })).toEqual({
      ok: false,
      message: 'Email is required',
    });
    expect(validatePayload({ email: '', message: 'hi' })).toEqual({
      ok: false,
      message: 'Email is required',
    });
  });

  it('requires valid email format', () => {
    expect(validatePayload({ email: 'invalid', message: 'hi' })).toEqual({
      ok: false,
      message: 'Invalid email address',
    });
    expect(validatePayload({ email: 'a@', message: 'hi' })).toEqual({
      ok: false,
      message: 'Invalid email address',
    });
  });

  it('requires message', () => {
    expect(validatePayload({ email: 'a@b.co' })).toEqual({
      ok: false,
      message: 'Message is required',
    });
    expect(validatePayload({ email: 'a@b.co', message: '' })).toEqual({
      ok: false,
      message: 'Message is required',
    });
  });

  it('rejects when honeypot (website) is filled', () => {
    expect(
      validatePayload({ email: 'a@b.co', message: 'hi', website: 'http://spam.com' })
    ).toEqual({ ok: false, message: 'Invalid submission' });
  });

  it('accepts valid payload and trims fields', () => {
    expect(validatePayload({ email: ' a@b.co ', message: ' hi ' })).toEqual({
      ok: true,
      payload: { email: 'a@b.co', message: 'hi' },
    });
  });

  it('includes optional name and subject when provided', () => {
    expect(
      validatePayload({
        email: 'a@b.co',
        message: 'msg',
        name: ' Jane ',
        subject: ' Sub ',
      })
    ).toEqual({
      ok: true,
      payload: { email: 'a@b.co', message: 'msg', name: 'Jane', subject: 'Sub' },
    });
  });
});
