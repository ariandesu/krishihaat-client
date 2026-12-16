import { z } from 'zod';
import { DISTRICTS } from './constants';
import type { Batch } from './types';

// The API checks all of this again. These rules only give faster answers.

/** Accepts spaces and dashes, because people type phone numbers that way. */
export const phoneSchema = z
  .string()
  .transform((value) => value.replace(/[\s-]/g, ''))
  .pipe(z.string().regex(/^(?:\+?88)?01[3-9]\d{8}$/, 'Enter a Bangladeshi mobile number, such as 01712345678'));

const districtSchema = z.enum(DISTRICTS, 'Choose a district');
const emailSchema = z.string().trim().pipe(z.email('Enter a valid email address'));

export const loginSchema = z.object({ email: emailSchema, password: z.string().min(1, 'Enter your password') });

export const registerSchema = z
  .object({
    accountType: z.enum(['user', 'operator']),
    farmName: z.string().trim().max(80, 'That name is too long'),
    name: z.string().trim().min(2, 'Enter your name').max(80, 'That name is too long'),
    email: emailSchema,
    phone: phoneSchema,
    district: districtSchema,
    password: z
      .string()
      .min(6, 'Use at least 6 characters')
      .max(128, 'That password is too long')
      .regex(/[A-Z]/, 'Add at least one uppercase letter')
      .regex(/[a-z]/, 'Add at least one lowercase letter'),
  })
  .refine((value) => value.accountType !== 'operator' || value.farmName, { path: ['farmName'], message: 'Enter your farm or group name' });

export const orderSchema = ({ minOrderKg, availableKg }: Pick<Batch, 'minOrderKg' | 'availableKg'>) =>
  z.object({
    quantityKg: z
      .number('Enter the quantity in kg')
      .int('Enter a whole number of kilos')
      .min(minOrderKg, `The smallest order is ${minOrderKg} kg`)
      .max(availableKg, `Only ${availableKg} kg is left`),
    buyerPhone: phoneSchema,
    deliveryDistrict: districtSchema,
    deliveryAddress: z.string().trim().min(1, 'Enter your delivery address').max(300, 'That address is too long'),
  });
