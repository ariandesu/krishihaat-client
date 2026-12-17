import { describe, expect, it } from 'vitest';
import { idFrom, safeNext } from '@/lib/config';

describe('safeNext', () => {
  it.each([
    ['/dashboard/user', '/dashboard/user'],
    ['/', '/'],
    ['/batches', '/batches'],
    ['/batches/abc123', '/batches/abc123'],
    ['/dashboard/user/orders?status=confirmed', '/dashboard/user/orders?status=confirmed'],
    ['/batches?search=mango&district=Rajshahi#top', '/batches?search=mango&district=Rajshahi#top'],
    ['/login?next=/batches', '/login?next=/batches'],
    ['/a/./b', '/a/b'],
    ['/dashboard/../admin', '/admin'],
    ['/a//b', '/a//b'],
    ['/safe?next=//evil.com', '/safe?next=//evil.com'],
    ['/javascript:alert(1)', '/javascript:alert(1)'],
  ])('allows the normal path %s', (value, expected) => {
    expect(safeNext(value)).toBe(expected);
  });

  it.each([
    '//evil.com',
    '//evil.com/path',
    '///evil.com',
    '////evil.com/path',
    'https://evil.com/path',
    'http://evil.com/path',
    'https:evil.com',
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    'data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==',
    'evil.com/path',
    'dashboard/user',
    '',
    ' /dashboard/user',
    '\t//evil.com',
    '\n//evil.com',
    '\r//evil.com',
  ])('refuses %s', (value) => {
    expect(safeNext(value)).toBeNull();
  });

  it.each([
    '/\\evil.com',
    '/\\\\evil.com',
    '/\\/evil.com',
    '/\\/\\/evil.com',
    '\\/evil.com',
    '\\\\evil.com',
  ])('refuses the backslash trick %s', (value) => {
    expect(safeNext(value)).toBeNull();
  });

  it.each([
    '/\t/evil.com',
    '/\n/evil.com',
    '/\r/evil.com',
    '/\t//evil.com',
    '/\n//evil.com',
    '/\r\n//evil.com',
    '/\t\\evil.com',
    '/\\\t/evil.com',
  ])('refuses the tab or newline trick %s', (value) => {
    expect(safeNext(value)).toBeNull();
  });

  it.each(['/.//evil.com', '/..//evil.com'])('refuses the dot-segment trick %s', (value) => {
    expect(safeNext(value)).toBeNull();
  });

  it('refuses non-string values', () => {
    expect(safeNext(null)).toBeNull();
    expect(safeNext(undefined)).toBeNull();
    expect(safeNext(['/dashboard/user'])).toBeNull();
    expect(safeNext([])).toBeNull();
  });

  it('keeps a safe path even when its query mentions another site', () => {
    expect(safeNext('/batches?next=https://evil.com')).toBe('/batches?next=https://evil.com');
  });
});

describe('idFrom', () => {
  it.each([
    '6b235571f28868e75df69bcb',
    '0123456789abcdef01234567',
    'ABCDEF0123456789ABCDEF01',
    'aBcDeF0123456789aBcDeF01',
    'ffffffffffffffffffffffff',
    '000000000000000000000000',
  ])('accepts the 24 character hex id %s', (value) => {
    expect(idFrom(value)).toBe(value);
  });

  it.each([
    '',
    'abc',
    '6b235571f28868e75df69bc', // 23 characters
    '6b235571f28868e75df69bcbd', // 25 characters
    'gggggggggggggggggggggggg',
    '6b235571f28868e75df69bcg',
    '6b235571f28868e75df69bc!',
    ' 6b235571f28868e75df69bcb',
    '6b235571f28868e75df69bcb ',
    '6b235571f28868e7 5df69bcb',
    '0x6b235571f28868e75df69bc',
  ])('refuses %j', (value) => {
    expect(idFrom(value)).toBeNull();
  });

  it('refuses arrays and undefined, even when the array holds a valid id', () => {
    expect(idFrom(undefined)).toBeNull();
    expect(idFrom(['6b235571f28868e75df69bcb'])).toBeNull();
    expect(idFrom([])).toBeNull();
  });

  it('refuses a valid id followed by a newline', () => {
    expect(idFrom(`6b235571f28868e75df69bcb\n`)).toBeNull();
  });
});
