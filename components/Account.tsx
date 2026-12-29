import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useData } from './context';
import { cloud, headersForAI } from '../lib/client';
import { key, download } from '../lib/store';
import { weekdays, split, toggle, done } from '../lib/model';
function Onboard() {
  const { list, save, go, me } = useData();
  const [step, set] = useState(0);
  const titles = [
    'SIDE OUT.',
    'A space to grow, perform, reflect and live with intention.',
    'Choose your priority pillars.',
    'Make the week yours.',
    'Choose up to three quarterly priorities.',
    'Your next chapter starts today.',
  ];
  const key = step === 2 ? 'favorite' : step === 3 ? 'essential' : 'quarter';
  return (
    <section className="reading">
      <small>Welcome · {step + 1} / 6</small>
      <h2>{titles[step]}</h2>
      {step === 0 && <p>Build a life worth living.</p>}
      {step === 3 && (
        <form>
          <label>
            Running experience
            <select
              value={me.experience || ''}
              onChange={(e) => save({ ...me, experience: e.target.value })}
            >
              <option value="">Choose experience</option>
              {['New', 'Recreational', 'Experienced'].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Weekly distance · {me.unit}
            <input
              type="number"
              min="0"
              value={me.mileage || ''}
              onChange={(e) => save({ ...me, mileage: e.target.value })}
            />
          </label>
          Training availability
          <div className="tools">
            {weekdays.map((v) => (
              <button
                className="chip"
                type="button"
                key={v}
                aria-pressed={split(me.days).includes(v)}
                onClick={() => save({ ...me, days: toggle(me.days, v) })}
              >
                {v}
              </button>
            ))}
          </div>
          <small>Daily essentials</small>
        </form>
      )}
      {step >= 2 &&
        step <= 4 &&
        list(step === 2 ? 'pillar' : step === 3 ? 'habit' : 'goal')
          .filter((x) => !x.parent && !x.archive)
          .map((x) => (
            <label className="row" key={x.id}>
              <input
                type="checkbox"
                checked={!!x[key]}
                disabled={
                  step === 4 && !x.quarter && list('goal').filter((y) => y.quarter).length >= 3
                }
                onChange={() => save({ ...x, [key]: x[key] ? '' : 'yes' })}
              />
              {x.title}
            </label>
          ))}
      <div className="tools">
        {step > 0 && (
          <button className="outline" onClick={() => set(step - 1)}>
            Back
          </button>
        )}
        <button className="solid" onClick={() => (step < 5 ? set(step + 1) : go('today'))}>
          {step === 5 ? 'Open Today' : 'Continue'}
        </button>
        <button className="link" onClick={() => go('today')}>
          Skip
        </button>
      </div>
    </section>
  );
}
export default function Account() {
  const { list, route, edit, me, items, go, today } = useData();
  const [available, enable] = useState(false),
    [result, set] = useState(''),
    [question, ask] = useState('');
  useEffect(() => {
    fetch('/api/ai')
      .then((r) => r.json())
      .then((x) => enable(!!x.enabled))
      .catch(() => {});
  }, []);
  if (route === 'onboarding') return <Onboard />;
  const next = list('task').find((x) => x.focus === today && !done(x, today));
  async function remove() {
    if (
      prompt(
        'Permanently delete ' +
          (cloud
            ? 'your account and all SIDE OUT records'
            : 'all SIDE OUT records on this device') +
          '? Type DELETE to confirm.',
      ) !== 'DELETE'
    )
      return;
    if (cloud) {
      const { error } = await cloud.rpc('delete_my_account');
      if (error) return alert('Deletion failed.');
      await cloud.auth.signOut({ scope: 'local' });
    } else localStorage.removeItem(key);
    location.replace('/today');
  }
  return (
    <div className="stack">
      <section>
        <small>{cloud ? 'Supabase · signed in' : 'Local preview · browser only'}</small>
        <h2>{me.title}</h2>
        <p>
          {cloud
            ? 'Changes require a connection. Reload to see edits from another device.'
            : 'No cloud sync or login. Anyone with access to this browser profile can read local data.'}
        </p>
        <button className="row" onClick={() => edit(me)}>
          Edit preferences
        </button>
        <button className="row" onClick={() => go('onboarding')}>
          Personalize SIDE OUT
        </button>
        <button className="row" onClick={() => download(items)}>
          Export all records · JSON
        </button>
        <Link className="row" href="/vision">
          Open Future OS ↗
        </Link>
        {cloud && (
          <button className="row" onClick={() => cloud!.auth.signOut()}>
            Sign out
          </button>
        )}
        <button className="row" onClick={remove}>
          {cloud ? 'Delete account' : 'Reset local workspace'}
        </button>
      </section>
      <section>
        <h2>SIDE OUT AI</h2>
        <p>
          Rule-based suggestion ·{' '}
          {next
            ? 'Make space for “' + next.title + '” before adding more.'
            : 'Leave a block of unplanned time for rest.'}
        </p>
        {available ? (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              set('Thinking…');
              try {
                const res = await fetch('/api/ai', {
                  method: 'POST',
                  headers: await headersForAI(),
                  body: JSON.stringify({ kind: 'advice', input: question }),
                });
                const data = await res.json();
                set(data.result || data.error);
              } catch {
                set('Could not connect.');
              }
            }}
          >
            <label>
              Only this question goes to OpenAI. Leave private details out.
              <textarea
                required
                maxLength={1800}
                value={question}
                onChange={(e) => ask(e.target.value)}
              />
            </label>
            <button className="solid">Send to OpenAI</button>
            <p role="status">{result}</p>
          </form>
        ) : (
          <em>AI integration unavailable.</em>
        )}
      </section>
    </div>
  );
}
