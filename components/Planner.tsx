import { useState } from 'react';
import { format, parseISO, addMonths } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, Star } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { range, shift, iso, consistency, due, done, categories, Item } from '../lib/model';
import { useData } from './context';
import { Row, Tick } from './Today';
export default function Planner() {
  const { today, list, save, edit, add, route } = useData();
  const param = useSearchParams().get('date');
  const [date, set] = useState(
    param && /^\d{4}-\d\d-\d\d$/.test(param) && !isNaN(+parseISO(param)) ? param : today,
  );
  const [view, mode] = useState('Day'),
    [query, search] = useState(''),
    [filter, category] = useState('');
  const habits = route === 'habits',
    xs = habits
      ? list('habit')
      : [
          ...list('task'),
          ...list('workout').map(
            (x) => ({ ...x, category: x.type === 'Rest' ? 'Recovery' : 'Training' }) as Item,
          ),
        ];
  const dates = range(date, view);
  const move = (n: number) =>
    set(
      view === 'Month'
        ? iso(addMonths(parseISO(date), n))
        : shift(date, n * (view === 'Week' ? 7 : 1)),
    );
  const controls = (
    <div className="tools">
      <button className="icon" aria-label="Previous" onClick={() => move(-1)}>
        <ChevronLeft />
      </button>
      <input
        type="date"
        aria-label="Selected day"
        value={date}
        onChange={(e) => e.target.value && set(e.target.value)}
      />
      <button className="icon" aria-label="Next" onClick={() => move(1)}>
        <ChevronRight />
      </button>
      <button className="chip" onClick={() => set(today)}>
        Today
      </button>
    </div>
  );
  if (habits)
    return (
      <section>
        <div className="line">
          <h2>Daily routines</h2>
          <button className="solid" onClick={() => add('habit', { date })}>
            <Plus />
            Habit
          </button>
        </div>
        {controls}
        <p>Tap a circle to log the selected day. Rest days are excluded.</p>
        {xs.map((x) => (
          <div className="row" key={x.id}>
            {due(x, date) ? (
              <Tick item={x} date={date} />
            ) : (
              <em>{x.archive ? 'Archived' : 'Rest'}</em>
            )}
            <button className="title" onClick={() => edit(x)}>
              {x.title}
              <em>
                {x.routine} {x.reminder}
              </em>
            </button>
            <div>
              {['Week', 'Month'].map((v) => {
                const c = consistency(
                  [x],
                  range(date, v).filter((d) => d <= today),
                );
                return (
                  <em key={v}>
                    {v} {c.count}/{c.total}
                  </em>
                );
              })}
            </div>
          </div>
        ))}
      </section>
    );
  const visible = xs
    .filter(
      (x) =>
        (!filter || x.category === filter) && x.title.toLowerCase().includes(query.toLowerCase()),
    )
    .sort((a, b) => (a.time || '').localeCompare(b.time || ''));
  return (
    <section>
      <div className="line">
        <h2>{format(parseISO(date), 'MMMM yyyy')}</h2>
        <button
          className="solid"
          onClick={() => add('task', { date: view === 'Inbox' ? '' : date })}
        >
          <Plus />
          Task
        </button>
      </div>
      <div className="tools">
        {['Day', 'Week', 'Month', 'Inbox', 'History'].map((v) => (
          <button key={v} className="chip" aria-pressed={v === view} onClick={() => mode(v)}>
            {v}
          </button>
        ))}
      </div>
      {controls}
      <div className="tools">
        <input
          type="search"
          placeholder="Search this view"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <select aria-label="Category" value={filter} onChange={(e) => category(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>
      <div className={view === 'Month' ? 'calendar' : ''}>
        {(view === 'Inbox' ? [date] : dates).map((d) => {
          const rows = visible.filter((x) =>
            view === 'History'
              ? done(x, d) || (x.date === d && x.status === 'Completed')
              : view === 'Inbox'
                ? !x.date
                : due(x, d),
          );
          return (
            <div
              className="day"
              key={d}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                const x = xs.find((x) => x.id === e.dataTransfer.getData('text'));
                if (
                  x &&
                  x.date &&
                  !done(x, x.date) &&
                  x.kind === 'task' &&
                  (!x.repeat || x.repeat === 'Once') &&
                  (!x.focus || xs.filter((y) => y.focus === d).length < 3)
                )
                  save({ ...x, date: d, focus: x.focus ? d : '' });
              }}
            >
              <button
                className="link"
                onClick={() => {
                  set(d);
                  mode('Day');
                }}
              >
                {view === 'Inbox' ? 'Back to day' : format(parseISO(d), 'EEE, MMM d')}
              </button>
              {!rows.length && view !== 'Month' && (
                <p>{view === 'History' ? 'No completions on this date.' : 'Nothing scheduled.'}</p>
              )}
              {rows.map((x) =>
                view === 'Month' || !x.date ? (
                  <button
                    draggable
                    key={x.id}
                    onDragStart={(e) => e.dataTransfer.setData('text', x.id)}
                    className="eventSmall"
                    onClick={() => edit(x)}
                  >
                    {x.time} {x.title}
                  </button>
                ) : (
                  <div
                    key={x.id}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('text', x.id)}
                  >
                    <em>
                      {x.time || 'All day'} {x.end && '– ' + x.end} · {x.priority || x.status}{' '}
                      {x.repeat && x.repeat !== 'Once' ? ' · ' + x.repeat : ''}
                    </em>
                    <Row x={x} d={d}>
                      {x.kind === 'task' && (
                        <button
                          className="icon"
                          aria-label={'Focus ' + x.title}
                          aria-pressed={x.focus === d}
                          onClick={() => {
                            if (x.focus !== d && xs.filter((y) => y.focus === d).length >= 3)
                              return alert('Remove a priority first.');
                            save({ ...x, focus: x.focus === d ? '' : d });
                          }}
                        >
                          <Star />
                        </button>
                      )}
                    </Row>
                  </div>
                ),
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
