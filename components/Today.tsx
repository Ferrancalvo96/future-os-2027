import { useState, lazy, Suspense } from 'react';
import {
  ArrowRight,
  ChevronUp,
  Plus,
  Check,
  Sunrise,
  Sun,
  Moon,
  Ellipsis,
  ArrowUpRight,
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { Item, done, due, toggle, range, consistency, shift } from '../lib/model';
import { useData } from './context';
const Sculpture = lazy(() => import('./Sculpture'));
export function Tick({ item, date }: { item: Item; date: string }) {
  const { save } = useData(),
    checked = done(item, date);
  return (
    <button
      className="tick"
      aria-pressed={checked}
      aria-label={'Complete ' + item.title}
      onClick={() => save({ ...item, done: toggle(item.done, date) })}
    >
      {checked && <Check />}
    </button>
  );
}
export function Row({ x, d, children }: { x: Item; d: string; children?: React.ReactNode }) {
  const { edit } = useData();
  return (
    <div className="row">
      {['task', 'habit'].includes(x.kind) && <Tick item={x} date={d} />}
      <button className="title" onClick={() => edit(x)}>
        {x.title}
      </button>
      {x.category && <span className={'badge ' + x.category}>{x.category}</span>}
      {children}
    </div>
  );
}
export default function Today() {
  const { me, list, items, today, hour, edit, go, save, commit, add } = useData();
  const [more, expand] = useState(false);
  const c = list('check').find((x) => x.date === today);
  const check = () =>
    edit(c || { id: 'check' + today, kind: 'check', title: 'Check-in', date: today });
  const min = me.minimum === today,
    evening = hour >= 18;
  const tasks = list('task'),
    focus = tasks.filter((x) => x.focus === today && due(x, today));
  const plan = [...tasks, ...list('workout')]
    .filter((x) => due(x, today) && x.time)
    .sort((a, b) => a.time.localeCompare(b.time));
  const habits = list('habit')
    .filter((x) => due(x, today))
    .sort((a, b) => Number(!!b.essential) - Number(!!a.essential));
  const shown = habits.filter((h) => h.essential);
  const week = range(today, 'Week'),
    counts = consistency(tasks, week);
  const Icon = evening ? Moon : hour < 12 ? Sunrise : Sun;
  function up(x: Item, i: number) {
    const rows = [...items],
      a = rows.indexOf(x),
      b = rows.indexOf(focus[i - 1]);
    rows[a] = focus[i - 1];
    rows[b] = x;
    commit(rows);
  }
  return (
    <>
      <section className="hero">
        <div className="art">
          <Suspense
            fallback={<img src={'/' + (me.art || 'Perform').toLowerCase() + '.webp'} alt="" />}
          >
            <Sculpture variant={me.art || 'Perform'} />
          </Suspense>
        </div>
        <div className="heroText">
          <small>
            <Icon />
            Good {evening ? 'evening' : hour < 12 ? 'morning' : 'afternoon'},{' '}
            {me.title.split(' ')[0]}.
          </small>
          <h2>
            {evening ? 'Make space for ' : 'Make today '}
            <i>{evening ? 'rest.' : 'meaningful.'}</i>
          </h2>
          <p>{c?.intention || me.intention}</p>
          <button className="outline" onClick={check}>
            {c ? 'View check-in' : 'Daily check-in'}
            <ArrowUpRight />
          </button>
        </div>
      </section>
      <div className="layout">
        <div className="stack">
          <section>
            <div className="line">
              <h2>
                Today’s focus{' '}
                <em>
                  {focus.filter((x) => done(x, today)).length} / {focus.length}
                </em>
              </h2>
              <button
                className="icon"
                aria-label={focus.length < 3 ? 'Add priority' : 'Manage priorities'}
                onClick={() => (focus.length < 3 ? add('task', { focus: today }) : go('planner'))}
              >
                {focus.length < 3 ? <Plus /> : <ArrowUpRight />}
              </button>
            </div>
            {focus.slice(0, min ? 1 : 3).map((x, i) => (
              <Row x={x} d={today} key={x.id}>
                {i > 0 ? (
                  <button
                    className="icon"
                    aria-label={'Move up ' + x.title}
                    onClick={() => up(x, i)}
                  >
                    <ChevronUp />
                  </button>
                ) : (
                  <button className="icon" aria-label="Edit top priority" onClick={() => edit(x)}>
                    <Ellipsis />
                  </button>
                )}
              </Row>
            ))}
            {!focus.length && <p>Choose one thing to give your attention to.</p>}
            {focus.some((x) => x.suggestion) && (
              <em>Suggested starting points · select a title to edit</em>
            )}
          </section>
          {evening && (
            <section>
              <div className="line">
                <h2>Wind down</h2>
                <button onClick={() => go('journal?type=Gratitude')}>Gratitude ↗</button>
              </div>
              <button className="row" onClick={() => add('task', { date: shift(today, 1) })}>
                Prepare tomorrow <ArrowRight />
              </button>
            </section>
          )}
          {!min && (
            <section>
              <div className="line">
                <h2>Schedule</h2>
                <button className="link" onClick={() => go('planner')}>
                  Open planner <ArrowUpRight />
                </button>
              </div>
              {plan.map((x) => (
                <button key={x.id} className="event" onClick={() => edit(x)}>
                  <time>{format(parseISO(today + 'T' + x.time), 'h:mm a')}</time>
                  <b />
                  {x.title}
                </button>
              ))}
              {!plan.length && (
                <button className="row" onClick={() => add('task')}>
                  Block time <Plus />
                </button>
              )}
            </section>
          )}
        </div>
        <div className="stack">
          <section>
            <div className="line">
              <h2>This week</h2>
              <button className="link" onClick={() => go('review')}>
                {counts.count} of {counts.total} tasks <ArrowUpRight />
              </button>
            </div>
            <div className="week">
              {week.map((d) => {
                const a = consistency(tasks, [d]);
                return (
                  <button
                    key={d}
                    aria-current={today === d ? 'date' : undefined}
                    onClick={() => go('planner?date=' + d)}
                  >
                    <span>{format(parseISO(d), 'EEEEE')}</span>
                    <b
                      style={{
                        backgroundImage: a.count
                          ? 'conic-gradient(var(--sage) ' +
                            (100 * a.count) / a.total +
                            '%,transparent 0)'
                          : undefined,
                      }}
                    >
                      {+d.slice(8)}
                    </b>
                  </button>
                );
              })}
            </div>
          </section>
          <section>
            <div className="line">
              <h2>{min ? 'Minimum day' : 'Daily essentials'}</h2>
              <button className="icon" aria-label="Manage habits" onClick={() => go('habits')}>
                <ArrowUpRight />
              </button>
            </div>
            {min ? (
              <>
                {[
                  'Five minutes of mindfulness',
                  'One small act of self-care',
                  'Prepare tomorrow',
                ].map((v, i) => (
                  <button
                    key={v}
                    className="row"
                    onClick={() =>
                      i === 0
                        ? go('inner-life/meditation')
                        : add('task', { title: v, date: i === 1 ? today : shift(today, 1) })
                    }
                  >
                    {v}
                    <ArrowRight />
                  </button>
                ))}
              </>
            ) : (
              <>
                {(more ? habits : shown.slice(0, 5)).map((x) => (
                  <Row key={x.id} x={x} d={today}>
                    {x.reminder && <em>{x.reminder}</em>}
                  </Row>
                ))}
                {habits.length > Math.min(shown.length, 5) && (
                  <button className="link mt-3" onClick={() => expand(!more)}>
                    {more ? 'Show fewer' : 'All habits (' + habits.length + ')'} <ArrowRight />
                  </button>
                )}
              </>
            )}
          </section>
          <button
            className="link"
            aria-pressed={min}
            onClick={() => save({ ...me, minimum: min ? '' : today })}
          >
            {min ? 'Return to full day' : 'Switch to minimum day'}
          </button>
        </div>
      </div>
    </>
  );
}
