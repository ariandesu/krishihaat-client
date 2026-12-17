import { describe, expect, it } from 'vitest';
import { loginSchema, orderSchema, phoneSchema, registerSchema } from '@/lib/schemas';

const validRegister = {
  accountType: 'user' as const,
  farmName: '',
  name: 'Test Buyer',
  email: 'buyer-test@example.com',
  phone: '01712345678',
  district: 'Dhaka' as const,
  password: 'Harvest1',
};

const validOrder = {
  quantityKg: 10,
  buyerPhone: '01712345678',
  deliveryDistrict: 'Dhaka' as const,
  deliveryAddress: 'House 12, Road 5, Dhanmondi, Dhaka',
};

describe('phoneSchema', () => {
  it.each([
    ['01712345678', '01712345678'],
    ['01312345678', '01312345678'],
    ['01412345678', '01412345678'],
    ['01512345678', '01512345678'],
    ['01612345678', '01612345678'],
    ['01812345678', '01812345678'],
    ['01912345678', '01912345678'],
    ['+8801712345678', '+8801712345678'],
    ['8801712345678', '8801712345678'],
    ['+880 1712-345678', '+8801712345678'],
    ['01712 345 678', '01712345678'],
    ['01712-345678', '01712345678'],
    [' 01712 345678 ', '01712345678'],
  ])('accepts and strips spaces and dashes in %j', (value, expected) => {
    expect(phoneSchema.parse(value)).toBe(expected);
  });

  it.each([
    '',
    '   ',
    '01212345678',
    '01012345678',
    '01112345678',
    '0171234567',
    '017123456789',
    '+88017123456',
    '+88017123456789',
    '8802712345678',
    '+9101712345678',
    '0171234567a',
    'phone-number',
    '+880 1712 3456',
  ])('refuses %j', (value) => {
    const result = phoneSchema.safeParse(value);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toContain('Bangladeshi mobile number');
    }
  });
});

describe('loginSchema', () => {
  it('accepts a valid email and any non-empty password', () => {
    expect(loginSchema.parse({ email: 'buyer@example.com', password: 'x' })).toEqual({
      email: 'buyer@example.com',
      password: 'x',
    });
  });

  it('trims the email', () => {
    expect(loginSchema.parse({ email: '  buyer@example.com  ', password: 'secret' }).email).toBe('buyer@example.com');
  });

  it('refuses an invalid email and an empty password', () => {
    expect(loginSchema.safeParse({ email: 'not-an-email', password: 'secret' }).success).toBe(false);
    const result = loginSchema.safeParse({ email: 'buyer@example.com', password: '' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.message === 'Enter your password')).toBe(true);
    }
  });
});

describe('registerSchema passwords', () => {
  it.each([
    'Harvest1',
    'Abcdef',
    'Abcde1',
    `A${'a'.repeat(127)}`,
    'Zx9!pass',
  ])('accepts password %j', (password) => {
    expect(registerSchema.safeParse({ ...validRegister, password }).success).toBe(true);
  });

  it.each([
    ['Ha1', 'at least 6'],
    ['Harve', 'at least 6'],
    ['harvest1', 'uppercase'],
    ['abcdef', 'uppercase'],
    ['HARVEST1', 'lowercase'],
    ['ABCDEF', 'lowercase'],
    [`A${'a'.repeat(128)}`, 'too long'],
  ])('refuses password %j (%s)', (password, expectedMessage) => {
    const result = registerSchema.safeParse({ ...validRegister, password });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.message.toLowerCase().includes(expectedMessage))).toBe(true);
    }
  });
});

describe('registerSchema account types', () => {
  it('accepts a buyer with no farm name', () => {
    const result = registerSchema.safeParse(validRegister);
    expect(result.success).toBe(true);
  });

  it('accepts a buyer whose farm name is blank spaces', () => {
    expect(registerSchema.safeParse({ ...validRegister, farmName: '   ' }).success).toBe(true);
  });

  it('accepts an operator with a farm name', () => {
    const result = registerSchema.safeParse({
      ...validRegister,
      accountType: 'operator',
      farmName: 'Barind Mango Growers',
    });
    expect(result.success).toBe(true);
  });

  it.each(['', '   '])('refuses an operator without a farm name (%j)', (farmName) => {
    const result = registerSchema.safeParse({ ...validRegister, accountType: 'operator', farmName });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(
        result.error.issues.some(
          (issue) => issue.path.join('.') === 'farmName' && issue.message === 'Enter your farm or group name',
        ),
      ).toBe(true);
    }
  });

  it('refuses an admin account type', () => {
    const result = registerSchema.safeParse({ ...validRegister, accountType: 'admin' });
    expect(result.success).toBe(false);
  });

  it('refuses a one character name and accepts two characters', () => {
    expect(registerSchema.safeParse({ ...validRegister, name: 'A' }).success).toBe(false);
    expect(registerSchema.safeParse({ ...validRegister, name: 'Ab' }).success).toBe(true);
  });

  it('refuses an unknown district', () => {
    expect(registerSchema.safeParse({ ...validRegister, district: 'Nowhere' as never }).success).toBe(false);
  });
});

describe('orderSchema', () => {
  const schema = orderSchema({ minOrderKg: 10, availableKg: 100 });

  it('accepts the smallest and largest allowed quantities', () => {
    expect(schema.safeParse(validOrder).success).toBe(true);
    expect(schema.safeParse({ ...validOrder, quantityKg: 100 }).success).toBe(true);
    expect(schema.safeParse({ ...validOrder, quantityKg: 55 }).success).toBe(true);
  });

  it('refuses a quantity below the minimum, with the minimum in the message', () => {
    const result = schema.safeParse({ ...validOrder, quantityKg: 9 });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.message === 'The smallest order is 10 kg')).toBe(true);
    }
  });

  it('refuses a quantity above what is available, with the available amount in the message', () => {
    const result = schema.safeParse({ ...validOrder, quantityKg: 101 });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.message === 'Only 100 kg is left')).toBe(true);
    }
  });

  it.each([0, -5])('refuses the non-positive quantity %s', (quantityKg) => {
    expect(schema.safeParse({ ...validOrder, quantityKg }).success).toBe(false);
  });

  it.each([10.5, 0.5, 99.9])('refuses the fractional quantity %s whole kilos only', (quantityKg) => {
    const result = schema.safeParse({ ...validOrder, quantityKg });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.message === 'Enter a whole number of kilos')).toBe(true);
    }
  });

  it('refuses a missing quantity', () => {
    const result = schema.safeParse({ ...validOrder, quantityKg: Number.NaN });
    expect(result.success).toBe(false);
  });

  it('uses the limits from the batch it was built for', () => {
    const other = orderSchema({ minOrderKg: 5, availableKg: 20 });
    expect(other.safeParse({ ...validOrder, quantityKg: 5 }).success).toBe(true);
    const tooLittle = other.safeParse({ ...validOrder, quantityKg: 4 });
    expect(tooLittle.success).toBe(false);
    if (!tooLittle.success) {
      expect(tooLittle.error.issues.some((issue) => issue.message === 'The smallest order is 5 kg')).toBe(true);
    }
    const tooMuch = other.safeParse({ ...validOrder, quantityKg: 21 });
    expect(tooMuch.success).toBe(false);
    if (!tooMuch.success) {
      expect(tooMuch.error.issues.some((issue) => issue.message === 'Only 20 kg is left')).toBe(true);
    }
  });

  it('normalises a spaced phone number', () => {
    const result = schema.parse({ ...validOrder, buyerPhone: '01712-345 678' });
    expect(result.buyerPhone).toBe('01712345678');
  });

  it('refuses a bad phone, a bad district and a blank or overlong address', () => {
    expect(schema.safeParse({ ...validOrder, buyerPhone: '01212345678' }).success).toBe(false);
    expect(schema.safeParse({ ...validOrder, deliveryDistrict: 'Nowhere' as never }).success).toBe(false);
    expect(schema.safeParse({ ...validOrder, deliveryAddress: '   ' }).success).toBe(false);
    expect(schema.safeParse({ ...validOrder, deliveryAddress: 'a'.repeat(301) }).success).toBe(false);
    expect(schema.safeParse({ ...validOrder, deliveryAddress: 'a'.repeat(300) }).success).toBe(true);
  });
});
