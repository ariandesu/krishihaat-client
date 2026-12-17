import { describe, expect, it } from 'vitest';
import { ApiError, errorMessage, readResponse } from '@/lib/errors';

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

describe('ApiError', () => {
  it('keeps the status, message and fields', () => {
    const error = new ApiError(400, 'Enter a whole number of kilos', { quantityKg: 'Enter a whole number of kilos' });
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('ApiError');
    expect(error.status).toBe(400);
    expect(error.message).toBe('Enter a whole number of kilos');
    expect(error.fields).toEqual({ quantityKg: 'Enter a whole number of kilos' });
  });

  it('defaults fields to an empty object', () => {
    expect(new ApiError(401, 'Please log in to continue').fields).toEqual({});
  });
});

describe('errorMessage', () => {
  it('shows the message from an ApiError', () => {
    expect(errorMessage(new ApiError(403, 'Only operators can do that'))).toBe('Only operators can do that');
  });

  it.each([
    ['a plain Error', new Error('boom')],
    ['a string', 'boom'],
    ['null', null],
    ['undefined', undefined],
    ['a plain object', { message: 'boom' }],
    ['a number', 42],
  ])('hides %s behind the generic message', (_label, value) => {
    expect(errorMessage(value)).toBe('Something went wrong. Please try again.');
  });
});

describe('readResponse', () => {
  it('returns parsed JSON for a successful response', async () => {
    await expect(readResponse(jsonResponse({ total: 3 }))).resolves.toEqual({ total: 3 });
  });

  it('returns undefined for a 204 response', async () => {
    await expect(readResponse(new Response(null, { status: 204 }))).resolves.toBeUndefined();
  });

  it('throws an ApiError with the server message and fields', async () => {
    const promise = readResponse(
      jsonResponse({ message: 'Enter a whole number of kilos', fields: { quantityKg: 'Enter a whole number of kilos' } }, 400),
    );
    await expect(promise).rejects.toMatchObject({
      name: 'ApiError',
      status: 400,
      message: 'Enter a whole number of kilos',
      fields: { quantityKg: 'Enter a whole number of kilos' },
    });
  });

  it('uses the generic message when an error body has no message', async () => {
    const promise = readResponse(jsonResponse({}, 500));
    await expect(promise).rejects.toMatchObject({
      status: 500,
      message: 'Something went wrong. Please try again.',
    });
  });

  it('defaults fields to an empty object when the server sends none', async () => {
    const promise = readResponse(jsonResponse({ message: 'Not found' }, 404));
    await expect(promise).rejects.toMatchObject({ status: 404, fields: {} });
  });

  it('uses the generic message when an error body is not JSON', async () => {
    const promise = readResponse(
      new Response('Bad Gateway', { status: 502, headers: { 'Content-Type': 'text/plain' } }),
    );
    await expect(promise).rejects.toMatchObject({
      status: 502,
      message: 'Something went wrong. Please try again.',
    });
  });
});
