'use client';

import NumberFlow from '@number-flow/react';

/** A BDT amount whose digits roll when it changes. */
export function RollingTaka({ value }: { value: number }) {
  return <NumberFlow value={value} locales="en-IN" prefix="৳" format={{ maximumFractionDigits: 2 }} />;
}
