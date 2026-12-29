'use client';
import { useState } from 'react';
import { headersForAI } from '../lib/client';
import { Reel, reelSchema, reelFields } from '../lib/unseen';
import { useData } from './context';

export default function UnseenStudio({ date }: { date: string }) {
  const { add } = useData();
  const [direction, setDirection] = useState('Is tennis more mental than physical?');
  const [draft, setDraft] = useState<Reel | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function generate() {
    if (busy || !direction.trim()) return;
    setBusy(true);
    setError('');
    setDraft(null);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: await headersForAI(),
        body: JSON.stringify({ kind: 'reel', input: direction }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed.');
      setDraft(reelSchema.parse(data.result));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Generation failed.');
    } finally {
      setBusy(false);
    }
  }
  const labels = {
    title: 'Title',
    hook: 'Hook',
    script: 'Script',
    caption: 'Caption',
    shots: 'Shot list',
    ref: 'Visual references',
    notes: 'Production prompt and editing notes',
  };
  return (
    <details>
      <summary>Unseen Tennis · AI Studio</summary>
      <div className="stack">
        <label>
          Creative direction
          <textarea
            value={direction}
            maxLength={2000}
            onChange={(e) => setDirection(e.target.value)}
            disabled={busy}
          />
        </label>
        <p>Only your creative direction is sent to AI. Generation uses your existing AI quota.</p>
        <button className="solid" disabled={busy || !direction.trim()} onClick={generate}>
          {busy ? 'Generating…' : 'Generate Reel'}
        </button>
        {error && <p role="alert">{error}</p>}
        {draft && (
          <>
            {reelFields.map((field) => (
              <label key={field}>
                {labels[field]}
                <textarea
                  value={draft[field]}
                  onChange={(e) => setDraft({ ...draft, [field]: e.target.value })}
                />
              </label>
            ))}
            <button
              className="solid"
              disabled={!reelSchema.safeParse(draft).success}
              onClick={() =>
                add('post', {
                  ...reelSchema.parse(draft),
                  date,
                  stage: 'Scripted',
                  topic: 'Personal reflections',
                  format: 'Reel',
                })
              }
            >
              Review in editor
            </button>
            <p>Nothing is saved until you confirm in the content editor.</p>
          </>
        )}
      </div>
    </details>
  );
}
