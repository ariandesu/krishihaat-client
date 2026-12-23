const number = new Intl.NumberFormat('en-IN');
const longDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Dhaka' });
const dayOnly = new Intl.DateTimeFormat('en-GB', { day: 'numeric', timeZone: 'Asia/Dhaka' });
const monthOnly = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'Asia/Dhaka' });

// Canada writes dates as 2026-12-27, which is what a date input needs.
const isoDay = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Dhaka' });

export const taka = (amount: number) => `৳${number.format(amount)}`;
export const kg = (amount: number) => `${number.format(amount)} kg`;
export const date = (value: string | Date) => longDate.format(new Date(value));
export const dateParts = (value: string | Date) => ({ day: dayOnly.format(new Date(value)), month: monthOnly.format(new Date(value)) });
/** The day in Bangladesh as YYYY-MM-DD. Cutting an ISO string would give the UTC day, which is one earlier. */
export const dateInput = (value: string | Date) => isoDay.format(new Date(value));
