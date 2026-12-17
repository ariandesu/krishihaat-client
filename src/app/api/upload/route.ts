import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';

export const maxDuration = 60;

// Vercel accepts request bodies up to 4.5 MB.
const MAX_BYTES = 4 * 1024 * 1024;
const SIGNATURES = [[0xff, 0xd8, 0xff], [0x89, 0x50, 0x4e, 0x47], [0x52, 0x49, 0x46, 0x46]];
const fail = (status: number, message: string) => NextResponse.json({ message }, { status });

// ImgBB sometimes answers "Internal upload error" (111) for a few seconds and then accepts the same photo.
const TEMPORARY = 111;
const GIVE_UP_AFTER_MS = 35_000;
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

type Answer = { data?: { url?: string }; error?: { message?: string; code?: number } } | null;

/** Returns the photo's address, or null when ImgBB will not take it. */
async function sendToImgbb(bytes: Uint8Array<ArrayBuffer>, key: string): Promise<string | null> {
  const started = Date.now();
  for (let attempt = 1; ; attempt += 1) {
    const body = new FormData();
    body.append('key', key);
    body.append('image', new Blob([bytes]), 'photo');
    const response = await fetch('https://api.imgbb.com/1/upload', { method: 'POST', body, signal: AbortSignal.timeout(20_000) });
    const answer = (await response.json().catch(() => null)) as Answer;
    if (response.ok && answer?.data?.url) return answer.data.url;

    const wait = Math.min(attempt * 500, 3000);
    const mayRetry = answer?.error?.code === TEMPORARY || response.status >= 500;
    if (!mayRetry || Date.now() - started + wait > GIVE_UP_AFTER_MS) {
      console.error(`ImgBB refused the photo after ${attempt} attempts:`, response.status, answer?.error?.message ?? 'no explanation');
      return null;
    }
    await pause(wait);
  }
}

/** Sends a signed-in member's photo to ImgBB. The key stays on this server. */
export async function POST(request: Request) {
  const key = process.env.IMGBB_API_KEY;
  if (!(await getSession())) return fail(401, 'Please log in to upload a photo');
  if (!key) return fail(503, 'Photo upload is not set up yet. You can paste a link instead.');

  const file = (await request.formData().catch(() => null))?.get('file');
  if (!(file instanceof File)) return fail(400, 'Choose a photo');
  if (file.size > MAX_BYTES) return fail(413, 'Choose a photo smaller than 4 MB');
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!SIGNATURES.some((signature) => signature.every((byte, index) => bytes[index] === byte))) return fail(400, 'Choose a JPG, PNG or WebP photo');

  try {
    const url = await sendToImgbb(bytes, key);
    if (url) return NextResponse.json({ url });
  } catch (error) {
    console.error('ImgBB could not be reached:', error instanceof Error ? error.name : 'unknown error');
  }
  return fail(502, 'The photo could not be uploaded. You can paste a link to it instead.');
}
