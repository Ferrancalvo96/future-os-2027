'use client';
import { useState, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import { headersForAI } from '../lib/client';
import {
  days,
  Draft,
  draftSchema,
  labels,
  pillars,
  reelSchema,
  schedule,
  weekSchema,
} from '../lib/unseen';
import volume from '../lib/vol01.json';
import { useData, uid } from './context';
import { range } from '../lib/model';
import { download } from '../lib/store';

export default function UnseenStudio({ date }: { date: string }) {
  const { save, list } = useData();
  const [enabled, enable] = useState(false),
    [direction, brief] = useState('The mental side of tennis'),
    [drafts, set] = useState<Draft[]>([]),
    [busy, loading] = useState(false),
    [error, warn] = useState(''),
    [notice, notify] = useState('');
  useEffect(() => {
    fetch('/api/ai')
      .then((r) => r.json())
      .then((x) => enable(x.enabled === true))
      .catch(() => enable(false));
  }, []);
  const week = range(date, 'Week');
  const fmt = (d: string) => format(parseISO(d), 'MMM d');
  function replace() {
    return !drafts.length || confirm('Replace your unsaved draft edits?');
  }
  async function generate(weekly: boolean) {
    if (busy || !direction.trim() || !replace()) return;
    loading(true);
    warn('');
    notify('');
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: await headersForAI(),
        body: JSON.stringify({ kind: weekly ? 'reelWeek' : 'reel', input: direction.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        warn(data.error || 'Generation failed. Try again.');
        return;
      }
      if (weekly) {
        const result = weekSchema.parse(data.result);
        set(
          schedule(
            days.map((day) => result[day]),
            date,
          ),
        );
      } else set(schedule([reelSchema.parse(data.result)], date));
    } catch {
      warn('Could not generate a complete brief. Your existing drafts are unchanged.');
    } finally {
      loading(false);
    }
  }
  function update(i: number, k: keyof Draft, value: string) {
    set(drafts.map((d, j) => (i === j ? { ...d, [k]: value } : d)));
  }
  const parsed = draftSchema.array().safeParse(drafts);
  const duplicate = drafts.some((d, i) =>
    [...list('post'), ...drafts.slice(0, i)].some(
      (x) => x.date === d.date && x.title.trim().toLowerCase() === d.title.trim().toLowerCase(),
    ),
  );
  function submit() {
    if (!parsed.success || duplicate || busy) return;
    save(
      ...parsed.data.map((d) => ({
        ...d,
        kind: 'post',
        id: uid(),
        format: 'Reel',
        stage: 'Scripted',
        approval: 'Pending approval',
      })),
    );
    notify('Added ' + drafts.length + ' to Content Studio for review. Nothing was published.');
    set([]);
  }
  return (
    <details className="unseen">
      <summary>Unseen Tennis · The Unseen Questions</summary>
      <p>
        Plan a single Reel for {fmt(date)} or four for {fmt(week[0])} – {fmt(week[6])}. Change the
        planning date above to select a week.
      </p>
      <fieldset disabled={busy}>
        <button
          className="outline"
          onClick={() => {
            if (replace()) {
              set(
                schedule(
                  volume.map((x) => reelSchema.parse(x)),
                  date,
                ),
              );
              warn('');
              notify('');
            }
          }}
        >
          Load Vol. 01 · 4 briefs
        </button>
        {enabled ? (
          <>
            <label>
              Creative direction
              <textarea
                value={direction}
                maxLength={2000}
                onChange={(e) => brief(e.target.value)}
              />
            </label>
            <em>
              Only this brief goes to OpenAI. Each generation uses one request from your quota.
            </em>
            <div className="tools">
              {[false, true].map((w) => (
                <button
                  key={String(w)}
                  className="solid"
                  disabled={!direction.trim()}
                  onClick={() => generate(w)}
                >
                  {w ? 'Generate week' : 'Generate Reel'}
                </button>
              ))}
            </div>
          </>
        ) : (
          <p>AI unavailable. Vol. 01 is ready to edit without AI.</p>
        )}
        <p role="status">{busy ? 'Writing production briefs…' : notice}</p>
        {error && <p role="alert">{error}</p>}
        {!!drafts.length && (
          <>
            <small>Review · Unpublished</small>
            <p>
              These edits are temporary until you save. Each Reel starts at Scripted, pending
              approval.
            </p>
            {drafts.map((d, i) => (
              <details key={i}>
                <summary>
                  {d.date && fmt(d.date)} · {d.title || 'Untitled'}
                </summary>
                <label>
                  Date
                  <input
                    type="date"
                    value={d.date}
                    onChange={(e) => update(i, 'date', e.target.value)}
                  />
                </label>
                <label>
                  Content pillar
                  <select value={d.topic} onChange={(e) => update(i, 'topic', e.target.value)}>
                    {pillars.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </label>
                {(Object.keys(labels) as (keyof typeof labels)[]).map((k) => (
                  <label key={k}>
                    {labels[k]}
                    <textarea
                      rows={k === 'notes' ? 12 : 3}
                      value={d[k]}
                      onChange={(e) => update(i, k, e.target.value)}
                    />
                  </label>
                ))}
                <label>
                  Collaborator
                  <input value={d.partner} onChange={(e) => update(i, 'partner', e.target.value)} />
                </label>
              </details>
            ))}
            {duplicate && (
              <p role="alert">
                A title already exists on that date. Change the title or date before saving.
              </p>
            )}
            {!parsed.success && (
              <p role="alert">
                Check Reel {Number(parsed.error.issues[0].path[0]) + 1} ·{' '}
                {String(parsed.error.issues[0].path[1])} · {parsed.error.issues[0].message}
              </p>
            )}
            <div className="tools">
              <button className="solid" disabled={!parsed.success || duplicate} onClick={submit}>
                Save for review ({drafts.length})
              </button>
              <button className="outline" onClick={() => download(drafts, 'unseen-tennis')}>
                Export briefs
              </button>
              <button
                className="link"
                onClick={() => {
                  if (confirm('Discard these unsaved briefs?')) set([]);
                }}
              >
                Discard
              </button>
            </div>
          </>
        )}
      </fieldset>
    </details>
  );
}
