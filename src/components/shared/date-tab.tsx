import { dateParts } from '@/lib/format';
import { cn } from '@/lib/utils';

/** The red harvest-date tab. "large" is for the batch details page. */
export function DateTab({ value, large, muted }: { value: string | Date; large?: boolean; muted?: boolean }) {
  const { day, month } = dateParts(value);
  return (
    <time dateTime={new Date(value).toISOString()} className={cn('kh-date', large && 'kh-l', muted && 'kh-off')}>
      <b>{day}</b>
      <span>{large ? `${month} ${new Date(value).getFullYear()}` : month}</span>
    </time>
  );
}
