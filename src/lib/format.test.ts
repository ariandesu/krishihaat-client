import { describe, expect, it } from 'vitest';
import { date, dateInput, dateParts, kg, taka } from '@/lib/format';

describe('taka', () => {
  it.each([
    [0, '৳0'],
    [1, '৳1'],
    [10, '৳10'],
    [999, '৳999'],
    [1000, '৳1,000'],
    [1200, '৳1,200'],
    [100000, '৳1,00,000'],
    [1234567, '৳12,34,567'],
    [12345678, '৳1,23,45,678'],
    [-500, '৳-500'],
  ])('formats %s as %s using Bangladeshi grouping', (amount, expected) => {
    expect(taka(amount)).toBe(expected);
  });
});

describe('kg', () => {
  it.each([
    [0, '0 kg'],
    [5, '5 kg'],
    [999, '999 kg'],
    [1000, '1,000 kg'],
    [1200, '1,200 kg'],
    [100000, '1,00,000 kg'],
    [2000000, '20,00,000 kg'],
  ])('formats %s as %s', (amount, expected) => {
    expect(kg(amount)).toBe(expected);
  });
});

describe('date in Asia/Dhaka', () => {
  it.each([
    // Dhaka is UTC+6, so Dhaka midnight is 18:00 UTC on the previous day.
    ['2026-01-15T12:00:00.000Z', '15 Jan 2026'],
    ['2026-01-15T17:59:59.000Z', '15 Jan 2026'],
    ['2026-01-15T18:00:00.000Z', '16 Jan 2026'],
    ['2026-01-15T18:00:01.000Z', '16 Jan 2026'],
    ['2026-01-15T23:59:59.000Z', '16 Jan 2026'],
    ['2026-01-16T17:59:59.000Z', '16 Jan 2026'],
    ['2026-01-16T18:00:00.000Z', '17 Jan 2026'],
    ['2026-01-05T18:00:00.000Z', '6 Jan 2026'],
    ['2026-12-31T17:59:59.000Z', '31 Dec 2026'],
    ['2026-12-31T18:00:00.000Z', '1 Jan 2027'],
    ['2026-01-01T00:00:00+06:00', '1 Jan 2026'],
    ['2026-06-15T12:34:56.000Z', '15 Jun 2026'],
  ])('formats %s as %s', (value, expected) => {
    expect(date(value)).toBe(expected);
  });

  it('accepts a Date object', () => {
    expect(date(new Date('2026-01-15T18:00:00.000Z'))).toBe('16 Jan 2026');
  });

  it.each([
    ['2026-01-05T18:00:00.000Z', { day: '6', month: 'Jan' }],
    ['2026-01-15T17:59:59.000Z', { day: '15', month: 'Jan' }],
    ['2026-01-15T18:00:00.000Z', { day: '16', month: 'Jan' }],
    ['2026-12-31T18:00:00.000Z', { day: '1', month: 'Jan' }],
    ['2026-06-05T00:00:00.000Z', { day: '5', month: 'Jun' }],
  ])('splits %s into day and month in Dhaka', (value, expected) => {
    expect(dateParts(value)).toEqual(expected);
  });

  it('accepts a Date object for dateParts', () => {
    expect(dateParts(new Date('2026-12-31T18:00:00.000Z'))).toEqual({ day: '1', month: 'Jan' });
  });
});

describe('dateInput', () => {
  it('gives the Bangladeshi day, so saving a batch again keeps its harvest date', () => {
    const stored = '2026-12-26T18:00:00.000Z';
    expect(dateInput(stored)).toBe('2026-12-27');
    expect(new Date(`${dateInput(stored)}T00:00:00+06:00`).toISOString()).toBe(stored);
  });
});
