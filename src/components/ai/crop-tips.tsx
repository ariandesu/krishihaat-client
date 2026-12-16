'use client';

import { Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Contour } from '@/components/shared/contour';
import { api } from '@/lib/api';
import { useAccount } from '@/lib/auth-client';
import { errorMessage } from '@/lib/errors';

type Tips = { storage: string[]; recipes: { title: string; steps: string[] }[] };

/** Storage advice and recipes, written on request by the AI. */
export function CropTips({ batchId, cropName }: { batchId: string; cropName: string }) {
  const { user, isPending } = useAccount();
  const [tips, setTips] = useState<Tips | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  const load = async () => {
    setBusy(true);
    setProblem('');
    try {
      setTips(await api<Tips>('/ai/crop-tips', { method: 'POST', body: { batchId } }));
    } catch (error) {
      setProblem(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="kh-dusk rounded-[26px]! p-7" aria-busy={busy}>
      <Contour centre={85} />
      <div className="kh-row kh-between kh-wrapx gap-4!">
        <div className="kh-col kh-g4">
          <h2 className="kh-h3">Keeping and cooking {cropName}</h2>
          <p className="text-[#c5dacd]">{tips ? 'Written by AI. Use your own judgement with food safety.' : 'Get storage advice and simple recipes for this crop.'}</p>
        </div>
        {!isPending && !tips && (user?.role === 'user' ? (
          <button type="button" className="kh-btn kh-inv" disabled={busy} onClick={load}><Sparkles className="kh-i" aria-hidden="true" />{busy ? 'Writing tips…' : 'Get AI tips'}</button>
        ) : !user && <Link className="kh-btn kh-inv" href={`/login?next=${encodeURIComponent(`/batches/${batchId}`)}`}>Log in for AI tips</Link>)}
      </div>
      {problem && <p className="kh-note kh-r mt-4" role="alert">{problem}</p>}
      {tips && (
        <div className="kh-col kh-g24 mt-6">
          <div className="kh-col kh-g8">
            <h3 className="kh-h4">Storage</h3>
            <ul className="list-disc space-y-1 pl-5 text-[#dceee1]">{tips.storage.map((tip) => <li key={tip}>{tip}</li>)}</ul>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {tips.recipes.map((recipe) => (
              <article key={recipe.title} className="kh-gcard kh-col kh-g8 p-5">
                <h3 className="kh-h4">{recipe.title}</h3>
                <ol className="list-decimal space-y-1 pl-5 text-[#dceee1]">{recipe.steps.map((step) => <li key={step}>{step}</li>)}</ol>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
