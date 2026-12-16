'use client';

import { ImageUp, LoaderCircle } from 'lucide-react';
import { useId, useState } from 'react';
import { toast } from 'sonner';
import { errorMessage, readResponse } from '@/lib/errors';
import { FarmImage } from './farm-image';

const showable = (value: string) => /^\/photos\/[\w-]+\.jpg$/.test(value) || (URL.canParse(value) && new URL(value).protocol === 'https:');

/** Uploads a photo, or accepts a link to one. */
export function PhotoField({ label, value, onChange, error }: { label: string; value: string; onChange: (url: string) => void; error?: string }) {
  const id = useId();
  const [busy, setBusy] = useState(false);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const body = new FormData();
      body.append('file', file);
      onChange((await readResponse<{ url: string }>(await fetch('/api/upload', { method: 'POST', body }))).url);
    } catch (problem) {
      toast.error(errorMessage(problem));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="kh-f">
      <span className="kh-lab" id={`${id}-label`}>{label}</span>
      <label htmlFor={`${id}-file`} className="relative flex min-h-36 cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden rounded-[20px] border-[1.5px] border-dashed border-input bg-background text-center font-medium focus-within:outline-3 focus-within:outline-ring">
        {showable(value) && <FarmImage src={value} alt="" className="opacity-35" />}
        <span className="relative flex flex-col items-center gap-1">
          {busy ? <LoaderCircle className="kh-i animate-spin" aria-hidden="true" /> : <ImageUp className="kh-i" aria-hidden="true" />}
          {busy ? 'Uploading…' : value ? 'Replace photo' : 'Upload a photo'}
          <span className="kh-hint">JPG, PNG or WebP, up to 4 MB</span>
        </span>
        <input id={`${id}-file`} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={(event) => { void upload(event.target.files?.[0]); event.target.value = ''; }} />
      </label>
      <input className={`kh-in ${error ? 'kh-err' : ''}`} aria-label={`${label} link`} aria-invalid={Boolean(error)} placeholder="Or paste an https link" value={value} onChange={(event) => onChange(event.target.value)} />
      {error && <span className="kh-errt" role="alert">{error}</span>}
    </div>
  );
}
