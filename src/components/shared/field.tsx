import { useId } from 'react';
import { cn } from '@/lib/utils';

type ControlProps = { id: string; className: string; 'aria-invalid': boolean; 'aria-describedby': string | undefined };
type Props = { label: string; error?: string; hint?: string; className?: string; children: (props: ControlProps) => React.ReactNode };

/** Label, control, hint and error, connected for screen readers. Usage: <Field label="Phone" error={e}>{(p) => <input {...p} {...register('phone')} />}</Field> */
export function Field({ label, error, hint, className, children }: Props) {
  const id = useId();
  const note = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className={cn('kh-f', className)}>
      <label htmlFor={id}>{label}</label>
      {children({ id, className: cn('kh-in', error && 'kh-err'), 'aria-invalid': Boolean(error), 'aria-describedby': note })}
      {error ? <span id={note} className="kh-errt">{error}</span> : hint && <span id={note} className="kh-hint">{hint}</span>}
    </div>
  );
}
