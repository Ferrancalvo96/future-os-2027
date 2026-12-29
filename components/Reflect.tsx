import { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { Plus, ArrowUpRight } from 'lucide-react';
import { parseISO, addMonths } from 'date-fns';
import { itemsForReview } from '../lib/review';
import { range, remaining, iso, shift, Item } from '../lib/model';
import { journals } from '../lib/forms';
import { useData, uid } from './context';
import { download } from '../lib/store';
function Journal() {
  const { list, today, save, items, commit, edit } = useData();
  const params = useSearchParams(),
    type = params.get('type') || 'Daily Journal';
  const entries = list('journal').sort((a, b) => b.date.localeCompare(a.date));
  const create = (): Item => ({
    kind: 'journal',
    id: uid(),
    title: journals.includes(type) ? type : journals[0],
    date: today,
    notes: '',
    tags: '',
    status: 'Draft',
  });
  const [entry, set] = useState(
    () => entries.find((y) => y.status === 'Draft' && y.title === type) || create(),
  );
  const [query, search] = useState(''),
    [date, filter] = useState('');
  const prompts = list('prompt');
  function patch(changes: Record<string, string>) {
    const next = { ...entry, ...changes };
    set(next);
    save(next);
  }
  return (
    <div className="layout">
      <section>
        <div className="line">
          <h2>Private journal</h2>
          <button className="outline" onClick={() => set(create())}>
            <Plus />
            New entry
          </button>
        </div>
        <select
          aria-label="Journal category"
          value={entry.title}
          onChange={(e) => patch({ title: e.target.value })}
        >
          {journals.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <select
          aria-label="Reflection prompt"
          value={entry.prompt || ''}
          onChange={(e) => patch({ prompt: e.target.value })}
        >
          <option value="">Free writing</option>
          {prompts.map((x) => (
            <option key={x.id}>{x.title}</option>
          ))}
        </select>
        <textarea
          className="writing"
          aria-label="Journal text"
          placeholder="What’s on your mind?"
          value={entry.notes}
          onChange={(e) => patch({ notes: e.target.value, status: 'Draft' })}
        />
        <input
          placeholder="Tags, separated by commas"
          value={entry.tags}
          onChange={(e) => patch({ tags: e.target.value })}
        />
        <div className="line">
          <em>
            {entry.date} · {entry.status} · Autosave on
          </em>
          <button
            className="solid"
            disabled={!entry.notes.trim()}
            onClick={() => patch({ status: 'Finished' })}
          >
            Finish entry
          </button>
        </div>
        {entries.some((x) => x.id === entry.id) && (
          <button
            className="link"
            onClick={() => {
              if (confirm('Permanently delete this entry?')) {
                commit(items.filter((x) => x.id !== entry.id));
                set(create());
              }
            }}
          >
            Delete entry
          </button>
        )}
      </section>
      <div className="stack">
        <section>
          <div className="line">
            <h2>History</h2>
            <button className="link" onClick={() => download(entries, 'journal')}>
              Export entries
            </button>
          </div>
          <input
            placeholder="Search writing or tags"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <input
            type="date"
            aria-label="Filter by date"
            value={date}
            onChange={(e) => filter(e.target.value)}
          />
          {entries
            .filter(
              (x) =>
                (!date || date === x.date) &&
                [x.title, x.notes, x.tags].join(' ').toLowerCase().includes(query.toLowerCase()),
            )
            .map((x) => (
              <button key={x.id} className="row" onClick={() => set(x)}>
                {x.title}
                <em>
                  {x.date} · {x.status} {x.tags}
                </em>
              </button>
            ))}
          {!entries.length && <p>Your writing stays out of AI requests.</p>}
        </section>
        <section>
          <details>
            <summary>Edit prompts</summary>
            {prompts.map((x) => (
              <button key={x.id} className="row" onClick={() => edit(x)}>
                {x.title}
              </button>
            ))}
          </details>
        </section>
      </div>
    </div>
  );
}
function Meditation() {
  const { today, save, list } = useData();
  const [duration, set] = useState(5),
    [left, seconds] = useState(300),
    [running, run] = useState(false),
    [logged, log] = useState(false);
  const target = useRef(0);
  useEffect(() => {
    if (!running) return;
    function update() {
      const s = remaining(target.current, Date.now());
      seconds(s);
      if (!s) run(false);
    }
    const id = setInterval(update, 200);
    return () => clearInterval(id);
  }, [running]);
  function reset(n: number) {
    run(false);
    set(n);
    seconds(Math.round(n * 60));
    log(false);
  }
  return (
    <section className="meditate">
      <small>Quiet time</small>
      <div className="tools">
        {[5, 10, 15, 20].map((n) => (
          <button key={n} className="chip" aria-pressed={n === duration} onClick={() => reset(n)}>
            {n} min
          </button>
        ))}
        <label>
          Custom minutes{' '}
          <input
            type="number"
            min="1"
            max="180"
            value={duration || ''}
            onChange={(e) => reset(Math.min(180, Math.max(0, Math.floor(+e.target.value))))}
          />
        </label>
      </div>
      <div
        className="stone"
        style={{
          transform:
            'scale(' +
            (running ? 1 - 0.14 * Math.cos(((duration * 60 - left) * Math.PI) / 5) : 1) +
            ')',
        }}
      />
      <h2>
        {String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}
      </h2>
      <p>
        {running
          ? (duration * 60 - left) % 10 < 5
            ? 'Breathe in'
            : 'Breathe out'
          : left
            ? 'Settle into a comfortable position.'
            : duration
              ? 'Session complete.'
              : 'Choose a duration.'}
      </p>
      <div className="tools">
        {left > 0 ? (
          <button
            className="solid"
            onClick={() => {
              target.current = Date.now() + left * 1000;
              run(!running);
            }}
          >
            {running ? 'Pause' : left === duration * 60 ? 'Start' : 'Resume'}
          </button>
        ) : (
          duration > 0 && (
            <button
              className="solid"
              disabled={logged}
              onClick={() => {
                save({
                  kind: 'session',
                  title: 'Meditation',
                  id: uid(),
                  date: today,
                  minutes: String(duration),
                });
                log(true);
              }}
            >
              {logged ? 'Logged' : 'Log session'}
            </button>
          )
        )}
        <button className="outline" onClick={() => reset(duration)}>
          Reset
        </button>
      </div>
      <em>Keep this page open while the timer runs. · {list('session').length} sessions logged</em>
    </section>
  );
}
function Wheel({ row, prev }: { row: Item; prev?: Item }) {
  const { list, save } = useData(),
    pillars = list('pillar');
  function pt(i: number, n: number) {
    return [150 + Math.sin((i * Math.PI) / 5) * n * 11, 150 - Math.cos((i * Math.PI) / 5) * n * 11];
  }
  const points = (n: number) => pillars.map((_, i) => pt(i, n).join(',')).join(' ');
  return (
    <div className="layout">
      <svg
        className="wheel"
        viewBox="0 0 300 300"
        role="img"
        aria-label="Life satisfaction by pillar. Green shows the selected month. Gray shows the previous month."
      >
        {[2, 4, 6, 8, 10].map((n) => (
          <polygon key={n} points={points(n)} fill="none" stroke="var(--line)" />
        ))}
        {pillars.map((p, i) => (
          <g key={p.id}>
            <line x1={150} y1={150} x2={pt(i, 10)[0]} y2={pt(i, 10)[1]} stroke="var(--line)" />
            <text x={pt(i, 12)[0]} y={pt(i, 12)[1]} textAnchor="middle" fill="currentColor">
              {i + 1}
            </text>
          </g>
        ))}
        {[prev, row].map(
          (r, k) =>
            r && (
              <g key={k} stroke={k ? 'var(--olive)' : '#999'} fill={k ? 'var(--olive)' : '#999'}>
                {pillars.map((p, i) => {
                  if (!r[p.id]) return null;
                  const [x, y] = pt(i, +r[p.id]),
                    j = (i + 1) % 10,
                    next = r[pillars[j].id];
                  return (
                    <g key={p.id}>
                      <circle cx={x} cy={y} r={3} />
                      {next && (
                        <line
                          x1={x}
                          y1={y}
                          x2={pt(j, +next)[0]}
                          y2={pt(j, +next)[1]}
                          strokeWidth={2}
                        />
                      )}
                    </g>
                  );
                })}
              </g>
            ),
        )}
      </svg>
      <div>
        {pillars.map((p, i) => (
          <label key={p.id} className="rating">
            {i + 1}. {p.title} <em>Previous {prev?.[p.id] || '—'}</em>
            <select
              value={row[p.id] || ''}
              onChange={(e) => save({ ...row, [p.id]: e.target.value })}
            >
              <option value="">—</option>
              {Array.from({ length: 10 }, (_, j) => (
                <option key={j}>{j + 1}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
    </div>
  );
}
const weekly = [
  'Weekly highlights',
  'What did I accomplish?',
  'What did I learn?',
  'What made me happy?',
  'What caused stress?',
  'Did I respect my priorities?',
  'Did I rest enough?',
  'Did I nurture my relationships?',
  'What should I improve?',
  'What should I stop doing?',
  'What are my three priorities for next week?',
];
const monthly = [
  'Highlights',
  'Challenges',
  'Lessons',
  'Meaningful moments',
  'Changes in priorities',
  'Next month’s intentions',
  'Personal comments',
];
function Review() {
  const { items, today, save, add, me } = useData();
  const [period, set] = useState('Week'),
    [d, pick] = useState(today);
  const dates = range(d, period),
    start = dates[0],
    id = period + start,
    month = period === 'Month';
  const row: Item = items.find((y) => y.id === id) || {
    kind: 'review',
    id,
    title: month ? 'Monthly review' : 'Weekly reset',
    date: start,
  };
  const prev = items.find((y) => y.id === 'Month' + iso(addMonths(parseISO(start), -1)));
  return (
    <section>
      <div className="line">
        <h2>{row.title}</h2>
        <div className="tools">
          {['Week', 'Month'].map((v) => (
            <button key={v} className="chip" aria-pressed={period === v} onClick={() => set(v)}>
              {v}
            </button>
          ))}
          <input
            aria-label="Review date"
            type="date"
            value={d}
            onChange={(e) => e.target.value && pick(e.target.value)}
          />
        </div>
      </div>
      <small>
        {start} — {dates.at(-1)} · {month ? 'Wheel of life' : 'Reset on ' + (me.reset || 'Sun')}
      </small>
      <p>{itemsForReview(items, dates, today)}</p>
      {month && (
        <>
          <p>
            Rate only what you want to reflect on, from 1 to 10. Green shows this month, gray the
            previous month.
          </p>
          <Wheel row={row} prev={prev} />
        </>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save({ ...row, status: 'Complete' });
        }}
      >
        {(month ? monthly : weekly).map((q, i) => (
          <label key={q}>
            {q}
            <textarea
              value={row['q' + i] || ''}
              onChange={(e) => save({ ...row, ['q' + i]: e.target.value, status: 'Draft' })}
            />
          </label>
        ))}
        <div className="line">
          <button className="solid">
            {row.status === 'Complete' ? 'Review complete' : 'Finish review'}
          </button>
          <button
            type="button"
            className="outline"
            onClick={() => add('task', { date: shift(dates.at(-1)!, 1) })}
          >
            Plan next {period.toLowerCase()}
          </button>
        </div>
      </form>
    </section>
  );
}
export default function Reflect() {
  const { route, go, list, edit } = useData();
  if (route === 'journal') return <Journal />;
  if (route === 'review') return <Review />;
  if (route.endsWith('/meditation')) return <Meditation />;
  return (
    <div className="stack">
      <section className="reading">
        <small>Reflect</small>
        <h2>What makes me feel genuinely alive?</h2>
        <div className="tools">
          <button className="solid" onClick={() => go('inner-life/meditation')}>
            Begin meditation
          </button>
          <button className="outline" onClick={() => go('journal?type=Gratitude')}>
            Gratitude journal
          </button>
        </div>
      </section>
      <section>
        {['Purpose', 'Emotional Check-in', 'Memories', 'Personal Reflections'].map((v) => (
          <button
            className="row"
            key={v}
            onClick={() => go('journal?type=' + encodeURIComponent(v))}
          >
            {v}
            <ArrowUpRight />
          </button>
        ))}
        <button className="row" onClick={() => go('life-vision')}>
          Explore values <ArrowUpRight />
        </button>
        {list('session').map((x) => (
          <button className="row" key={x.id} onClick={() => edit(x)}>
            {x.date} · {x.minutes} minutes
          </button>
        ))}
      </section>
    </div>
  );
}
