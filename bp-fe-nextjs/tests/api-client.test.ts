import { afterEach, describe, expect, it } from 'vitest';
import { AxiosError, AxiosHeaders } from 'axios';

import { extractErrorMessage, extractFieldErrors } from '@/lib/api-client';

afterEach(() => {
  // no-op
});

function makeAxiosError(payload: unknown, status = 400): AxiosError {
  const headers = new AxiosHeaders();
  const error = new AxiosError(
    'Request failed',
    'ERR_BAD_REQUEST',
    { headers } as never,
    null,
    {
      data: payload,
      status,
      statusText: 'Bad Request',
      headers,
      config: { headers } as never,
    },
  );
  return error;
}

describe('extractErrorMessage', () => {
  it('mengambil message dari axios error', () => {
    const err = makeAxiosError({ success: false, message: 'Email sudah terdaftar' }, 409);
    expect(extractErrorMessage(err)).toBe('Email sudah terdaftar');
  });

  it('fallback ke pesan default jika bukan axios error', () => {
    expect(extractErrorMessage(new Error('boom'))).toBe('boom');
    expect(extractErrorMessage('weird', 'default')).toBe('default');
  });
});

describe('extractFieldErrors', () => {
  it('mengembalikan array errors dari payload', () => {
    const err = makeAxiosError({
      success: false,
      message: 'Validasi gagal',
      errors: [{ field: 'email', message: 'Email tidak valid' }],
    });
    expect(extractFieldErrors(err)).toEqual([
      { field: 'email', message: 'Email tidak valid' },
    ]);
  });

  it('mengembalikan null untuk error non-axios', () => {
    expect(extractFieldErrors(new Error('boom'))).toBeNull();
  });
});
