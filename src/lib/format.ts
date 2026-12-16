const number = new Intl.NumberFormat('en-IN');
const longDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Dhaka' });
const dayOnly = new Intl.DateTimeFormat('en-GB', { day: 'numeric', timeZone: 'Asia/Dhaka' });
const monthOnly = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'Asia/Dhaka' });

export const taka = (amount: number) => `৳${number.format(amount)}`;
export const kg = (amount: number) => `${number.format(amount)} kg`;
export const date = (value: string | Date) => longDate.format(new Date(value));
export const dateParts = (value: string | Date) => ({ day: dayOnly.format(new Date(value)), month: monthOnly.format(new Date(value)) });
