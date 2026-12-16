'use client';

import { ArrowRight, Send, Wheat } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { FarmImage } from '@/components/shared/farm-image';
import { api } from '@/lib/api';
import { useAccount } from '@/lib/auth-client';
import { errorMessage } from '@/lib/errors';
import { date, kg, taka } from '@/lib/format';
import type { Batch } from '@/lib/types';

type Message = { id: number; role: 'user' | 'assistant'; text: string; batches?: Batch[] };

const SUGGESTIONS = ['What can I get next month?', 'Aromatic rice under ৳150', 'How do I store raw honey?'];
const GREETING = 'Tell me a crop, a budget or a date, and I will look through the batches that are open today.';

export function Assistant() {
  const { user, isPending } = useAccount();
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length) end.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [messages, busy]);

  const ask = async (question: string) => {
    const message = question.trim();
    if (!message || busy) return;
    const history = messages.slice(-10).map(({ role, text }) => ({ role, text: text.slice(0, 1000) }));
    setMessages((list) => [...list, { id: list.length, role: 'user', text: message }]);
    setDraft('');
    setProblem('');
    setBusy(true);
    try {
      const { reply, batches } = await api<{ reply: string; batches: Batch[] }>('/ai/assistant', { method: 'POST', body: { message, history } });
      setMessages((list) => [...list, { id: list.length, role: 'assistant', text: reply, batches }]);
    } catch (error) {
      // Put the question back so it can be sent again.
      setMessages((list) => list.slice(0, -1));
      setDraft(message);
      setProblem(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const canAsk = user?.role === 'user';
  return (
    <>
      <section className="kh-gcard kh-col gap-0! overflow-hidden" aria-label="Conversation">
        <div className="kh-col kh-g24 p-[clamp(18px,3vw,32px)]" aria-live="polite">
          <Answer text={GREETING} />
          {messages.map((message) => (message.role === 'user' ? <p key={message.id} className="kh-say wrap-anywhere">{message.text}</p> : <Answer key={message.id} text={message.text} batches={message.batches} />))}
          {busy && <div className="kh-row"><span className="kh-dots" aria-hidden="true"><i /><i /><i /></span><span className="kh-shim">Checking open batches</span></div>}
          {problem && <p className="kh-note kh-r" role="alert">{problem}</p>}
          <div ref={end} />
        </div>
        {isPending ? <span className="kh-sk mx-3 mb-3 h-18" /> : canAsk ? (
          <form className="kh-row mx-3 mb-3 rounded-[20px] bg-card p-3" onSubmit={(event) => { event.preventDefault(); void ask(draft); }}>
            <input className="kh-in kh-grow border-0!" aria-label="Your question" placeholder="Ask about crops, dates or prices" maxLength={500} value={draft} onChange={(event) => setDraft(event.target.value)} />
            <button className="kh-btn" aria-label="Send" disabled={busy || !draft.trim()}><Send className="kh-i" aria-hidden="true" /></button>
          </form>
        ) : (
          <div className="kh-row kh-between kh-wrapx mx-3 mb-3 rounded-[20px] bg-card p-5 text-foreground">
            <p>{user ? 'The assistant is for buyer accounts.' : 'Log in with a buyer account to ask a question.'}</p>
            {!user && <Link className="kh-btn" href="/login?next=/assistant">Log in</Link>}
          </div>
        )}
      </section>
      {canAsk && messages.length === 0 && (
        <div className="kh-row kh-wrapx kh-g8 justify-center">
          {SUGGESTIONS.map((suggestion) => <button key={suggestion} type="button" className="kh-btn kh-inv kh-s" disabled={busy} onClick={() => void ask(suggestion)}>{suggestion}</button>)}
        </div>
      )}
    </>
  );
}

function Answer({ text, batches = [] }: { text: string; batches?: Batch[] }) {
  return (
    <div className="kh-row items-start! gap-4!">
      <span className="kh-av kh-dsk rounded-[13px]! bg-(--sun)! p-0! text-(--leaf-950)!" aria-hidden="true"><Wheat className="kh-i" /></span>
      <div className="kh-grow kh-col kh-g16">
        <p className="whitespace-pre-line wrap-anywhere">{text}</p>
        {batches.map((batch) => (
          <Link key={batch._id} className="kh-row gap-4.5! rounded-[20px] bg-card p-2.5 text-foreground" href={`/batches/${batch._id}`}>
            <span className="relative size-32 flex-none overflow-hidden rounded-[14px] max-sm:size-22"><FarmImage src={batch.image} alt={batch.cropName} sizes="128px" /></span>
            <span className="kh-grow kh-col kh-g4">
              <span className="kh-h4">{batch.title}</span>
              <span className="kh-sm kh-mut">{batch.farmName}, {kg(batch.availableKg)} left</span>
              <span className="kh-b">{taka(batch.pricePerKg)} /kg, picked {date(batch.harvestDate)}</span>
            </span>
            <ArrowRight className="kh-i mr-3 max-sm:hidden" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </div>
  );
}
