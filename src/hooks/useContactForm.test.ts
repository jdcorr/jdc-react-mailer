import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useContactForm } from './useContactForm';

describe('useContactForm', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.mocked(fetch).mockReset();
  });

  it('starts with idle state and empty values', () => {
    const { result } = renderHook(() =>
      useContactForm({ endpoint: '/api/contact' })
    );
    expect(result.current.submitState).toBe('idle');
    expect(result.current.values).toEqual({});
    expect(result.current.errors).toEqual({});
  });

  it('setValue updates values', () => {
    const { result } = renderHook(() =>
      useContactForm({ endpoint: '/api/contact' })
    );
    act(() => {
      result.current.setValue('email', 'test@example.com');
    });
    expect(result.current.values.email).toBe('test@example.com');
    act(() => {
      result.current.setValue('message', 'Hello');
    });
    expect(result.current.values.message).toBe('Hello');
  });

  it('validate returns false and sets errors when required fields missing', () => {
    const { result } = renderHook(() =>
      useContactForm({ endpoint: '/api/contact' })
    );
    let valid: boolean | undefined;
    act(() => {
      valid = result.current.validate();
    });
    expect(valid).toBe(false);
    expect(result.current.errors.email).toBeDefined();
    expect(result.current.errors.message).toBeDefined();
  });

  it('validate returns true when required fields present and valid', () => {
    const { result } = renderHook(() =>
      useContactForm({ endpoint: '/api/contact' })
    );
    act(() => {
      result.current.setValue('email', 'a@b.co');
      result.current.setValue('message', 'Hello');
    });
    let valid: boolean | undefined;
    act(() => {
      valid = result.current.validate();
    });
    expect(valid).toBe(true);
    expect(result.current.errors).toEqual({});
  });

  it('validate rejects invalid email', () => {
    const { result } = renderHook(() =>
      useContactForm({ endpoint: '/api/contact' })
    );
    act(() => {
      result.current.setValue('email', 'not-an-email');
      result.current.setValue('message', 'Hello');
    });
    let valid: boolean | undefined;
    act(() => {
      valid = result.current.validate();
    });
    expect(valid).toBe(false);
    expect(result.current.errors.email).toContain('valid');
  });

  it('submit with honeypot filled does not fetch and calls onSuccess', async () => {
    const onSuccess = vi.fn();
    const { result } = renderHook(() =>
      useContactForm({ endpoint: '/api/contact', onSuccess })
    );
    act(() => {
      result.current.setValue('email', 'a@b.co');
      result.current.setValue('message', 'Hi');
      result.current.setValue('website', 'http://bot.com');
    });
    await act(async () => {
      await result.current.submit({
        preventDefault: vi.fn(),
      } as unknown as React.FormEvent);
    });
    expect(fetch).not.toHaveBeenCalled();
    expect(onSuccess).toHaveBeenCalled();
    expect(result.current.submitState).toBe('success');
  });

  it('submit sends POST and on success sets state', async () => {
    const mockFetch = vi.mocked(fetch);
    mockFetch.mockResolvedValueOnce(
      new Response(JSON.stringify({ success: true }), { status: 200 })
    );
    const onSuccess = vi.fn();
    const { result } = renderHook(() =>
      useContactForm({ endpoint: '/api/contact', onSuccess })
    );
    act(() => {
      result.current.setValue('email', 'a@b.co');
      result.current.setValue('message', 'Hi');
    });
    await act(async () => {
      await result.current.submit({
        preventDefault: vi.fn(),
      } as unknown as React.FormEvent);
    });
    expect(mockFetch).toHaveBeenCalledWith(
      '/api/contact',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })
    );
    const call = mockFetch.mock.calls[0];
    expect(call).toBeDefined();
    const sentBody = JSON.parse((call![1] as RequestInit).body as string);
    expect(sentBody.email).toBe('a@b.co');
    expect(sentBody.message).toBe('Hi');
    expect(sentBody.website).toBe('');
    expect(onSuccess).toHaveBeenCalled();
    expect(result.current.submitState).toBe('success');
  });

  it('submit on API error sets error state and calls onError', async () => {
    const mockFetch = vi.mocked(fetch);
    mockFetch.mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 'Server error' }), { status: 500 })
    );
    const onError = vi.fn();
    const { result } = renderHook(() =>
      useContactForm({ endpoint: '/api/contact', onError })
    );
    act(() => {
      result.current.setValue('email', 'a@b.co');
      result.current.setValue('message', 'Hi');
    });
    await act(async () => {
      await result.current.submit({
        preventDefault: vi.fn(),
      } as unknown as React.FormEvent);
    });
    expect(result.current.submitState).toBe('error');
    expect(result.current.errorMessage).toBe('Server error');
    expect(onError).toHaveBeenCalledWith(expect.any(Error));
  });

  it('reset clears values, errors, and state', () => {
    const { result } = renderHook(() =>
      useContactForm({ endpoint: '/api/contact' })
    );
    act(() => {
      result.current.setValue('email', 'a@b.co');
      result.current.setValue('message', 'Hi');
    });
    act(() => {
      result.current.reset();
    });
    expect(result.current.values).toEqual({});
    expect(result.current.errors).toEqual({});
    expect(result.current.submitState).toBe('idle');
    expect(result.current.errorMessage).toBeNull();
  });
});
