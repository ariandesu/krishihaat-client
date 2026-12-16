import { Check } from 'lucide-react';

const STEPS = ['Order', 'Payment', 'Verification', 'Confirmed'] as const;

/** "current" counts from 1. Everything before it is done. */
export function CheckoutSteps({ current }: { current: 1 | 2 | 3 | 4 }) {
  return (
    <ol className="kh-stp" aria-label="Checkout progress">
      {STEPS.map((label, index) => {
        const step = index + 1;
        return (
          <li key={label} className={step < current ? 'kh-ok' : step === current ? 'kh-now' : ''} aria-current={step === current ? 'step' : undefined}>
            <span>{step < current ? <Check className="kh-i" aria-hidden="true" /> : step}</span>{label}
          </li>
        );
      })}
    </ol>
  );
}
