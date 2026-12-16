import { CircleAlert } from 'lucide-react';

/** Shown in place of a live section when the API cannot be reached. */
export function LiveNotice() {
  return (
    <div className="kh-note items-center" role="status">
      <CircleAlert className="kh-i" aria-hidden="true" />
      <p>Live harvest information is unavailable right now. Please try again later.</p>
    </div>
  );
}
