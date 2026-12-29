import UnseenStudio from './UnseenStudio';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { types, stages, pipeline } from '../lib/forms';
import { balance, range, shift, until, Item } from '../lib/model';
import { useData } from './context';
const spaces: Record<string, string[]> = {
  performance: ['workout', 'health'],
  business: ['lead', 'project', 'business'],
  content: ['post'],
  growth: ['word', 'learn'],
  finances: ['money'],
  experiences: ['experience'],
};
const program = [
  'Record a one-minute introduction',
  'Practice consonant endings',
  'Explain a tennis drill',
  'Tell a story in three beats',
  'Summarize an article',
  'Lead a warm-up',
  'Present an offer',
  'Answer a challenging question',
  'Give specific feedback',
  'Facilitate a meeting',
  'Practice a persuasive pitch',
  'Repeat week one and reflect',
];
const sum = (xs: Item[], key: string) => xs.reduce((n, x) => n + Number(x[key] || 0), 0);
const km = (x: Item) => Number(x.distance || 0) * (x.unit === 'mi' ? 1.609344 : 1);
function Stats({ data }: { data: Record<string, string | number> }) {
  return (
    <div className="stats">
      {Object.entries(data).map(([k, v]) => (
        <div key={k}>
          <em>{k}</em>
          <b>{v}</b>
        </div>
      ))}
    </div>
  );
}
export default function Modules() {
  const { list, route, go, add, edit, save, me, today } = useData();
  const [space, area] = route.split('/'),
    kinds = spaces[space];
  const [kind, view] = useState(kinds[0]),
    [q, search] = useState(''),
    [filter, set] = useState(''),
    [date, change] = useState(today);
  const month = range(date, 'Month'),
    week = range(date, 'Week');
  const inMonth = (x: Item) => month.includes(x.date);
  const sorted = (k: string) =>
    list(k)
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date));
  const cash = (n: number, currency = me.currency) =>
    n.toLocaleString('en-US', { style: 'currency', currency });
  const records = sorted('money').filter((x) => x.currency === me.currency && inMonth(x));
  const money = (t: string) => records.filter((x) => x.type === t);
  const business = sorted('business').filter(inMonth),
    leads = list('lead').filter(inMonth);
  const biz = (t: string) => business.filter((x) => x.type === t);
  const usd = (n: number) => cash(n, 'USD');
  const revenue = sum(biz('Revenue'), 'amount');
  const posts = sorted('post').filter((x) => inMonth(x) && x.stage === 'Published');
  const all = sorted('workout'),
    training = all.filter((x) => x.status === 'Completed');
  const runs = training.filter((x) => x.type === 'Running'),
    race = all.filter((x) => x.type === 'Race' && x.date >= today).at(-1);
  const distance = (xs: Item[]) =>
    (xs.reduce((n, x) => n + km(x), 0) / (me.unit === 'mi' ? 1.609344 : 1)).toFixed(1) +
    ' ' +
    me.unit;
  const pace = (x: Item) => Number(x.minutes) / (km(x) / (me.unit === 'mi' ? 1.609344 : 1));
  const timed = runs.filter((x) => km(x) && +x.minutes);
  const matches = training.filter((x) => ['Pickleball', 'Tournament'].includes(x.type));
  const stagesFor = kind === 'lead' ? pipeline : kind === 'post' ? stages : [];
  const rows = sorted(kind).filter(
    (x) =>
      (!filter || x.stage === filter) &&
      (!area ||
        kind === 'health' ||
        (area === 'running'
          ? ['Running', 'Race']
          : area === 'pickleball'
            ? ['Pickleball', 'Tournament']
            : ['Rest', 'Mobility', 'Strength']
        ).includes(x.type)) &&
      Object.values(x).join(' ').toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <div className="stack">
      <section>
        <div className="line">
          <h2>
            {
              (
                {
                  performance: 'Athletic calendar',
                  business: 'Tizona AI Growth',
                  content: 'Tennis · Instagram',
                  growth: 'Communication & leadership',
                  finances: 'Personal accounts',
                  experiences: 'Life beyond work',
                } as Record<string, string>
              )[space]
            }
          </h2>
          <button
            className="solid"
            onClick={() =>
              add(kind, {
                date,
                ...(kind === 'workout'
                  ? {
                      type:
                        area === 'pickleball'
                          ? 'Pickleball'
                          : area === 'recovery'
                            ? 'Rest'
                            : 'Running',
                      status: date > today ? 'Planned' : 'Completed',
                    }
                  : {}),
              })
            }
          >
            <Plus />
            {types[kind]}
          </button>
        </div>
        <div className="tools">
          <label>
            Planning date{' '}
            <input
              type="date"
              value={date}
              onChange={(e) => e.target.value && change(e.target.value)}
            />
          </label>
        </div>
        {space === 'performance' && (
          <>
            <div className="tools">
              {['All', 'Running', 'Pickleball', 'Recovery'].map((v) => (
                <button
                  key={v}
                  className="chip"
                  aria-pressed={(area || 'all') === v.toLowerCase()}
                  onClick={() => go('performance' + (v === 'All' ? '' : '/' + v.toLowerCase()))}
                >
                  {v}
                </button>
              ))}
            </div>
            {(!area || area === 'running') && (
              <>
                <small>Running</small>
                <Stats
                  data={{
                    'This week': distance(runs.filter((x) => week.includes(x.date))),
                    'This month': distance(runs.filter(inMonth)),
                    'Longest run': runs.length
                      ? distance([runs.reduce((a, b) => (km(a) > km(b) ? a : b))])
                      : '—',
                    'Best pace': timed.length
                      ? Math.min(...timed.map(pace)).toFixed(2) + ' min/' + me.unit
                      : '—',
                    'Next race': race ? until(race.date, today) + ' days' : '—',
                  }}
                />
              </>
            )}
            {(!area || area === 'pickleball') && (
              <>
                <small>Road to Pro</small>
                <Stats
                  data={{
                    'Latest DUPR': matches.find((x) => x.dupr)?.dupr || '—',
                    Wins: matches.filter((x) => x.result === 'Win').length,
                    Losses: matches.filter((x) => x.result === 'Loss').length,
                    'Hours logged': (sum(matches, 'minutes') / 60).toFixed(1),
                  }}
                />
              </>
            )}
            <p>
              Weekly training load ·{' '}
              {training
                .filter((x) => week.includes(x.date))
                .reduce((n, x) => n + Number(x.minutes || 0) * Number(x.rpe || 0), 0)}{' '}
              minutes × perceived effort
            </p>
            <button className="link" onClick={() => go('planner?date=' + date)}>
              Open unified calendar ↗
            </button>
          </>
        )}
        {space === 'business' && (
          <>
            <small>Monthly activity · USD</small>
            <Stats
              data={{
                Revenue: usd(revenue),
                MRR: biz('Recurring revenue snapshot')[0]?.amount || '—',
                Profit: usd(revenue - sum(biz('Expense'), 'amount')),
                'Active clients': biz('Active clients snapshot')[0]?.amount || '—',
                Leads: leads.length,
                Meetings: biz('Sales meeting').length,
                Proposals: biz('Proposal').length,
                Conversion: leads.length
                  ? Math.round(
                      (leads.filter((x) => x.stage === 'Won').length / leads.length) * 100,
                    ) + '%'
                  : '—',
                'Active projects': list('project').filter((x) =>
                  ['In progress', 'On track', 'Needs attention'].includes(x.status),
                ).length,
                'Deep work (h)': sum(biz('Deep work hours'), 'amount'),
              }}
            />
            <button className="link" onClick={() => edit(me)}>
              Monthly aspirations · USD {me.targets} ↗
            </button>
          </>
        )}
        {space === 'content' && (
          <>
            <UnseenStudio date={date} />
            <small>Published this month</small>
            <Stats
              data={{
                Reels: posts.filter((x) => x.format === 'Reel').length,
                Followers: posts.find((x) => x.Followers)?.Followers || '—',
                ...Object.fromEntries(
                  ['Reach', 'Engagement', 'Saves', 'Shares'].map((k) => [
                    k,
                    posts.some((x) => x[k]) ? sum(posts, k) : '—',
                  ]),
                ),
                Collaborations: posts.filter((x) => x.partner).length,
              }}
            />
            <button className="link" onClick={() => edit(me)}>
              Weekly target · {me.posts} posts ↗
            </button>
          </>
        )}
        {space === 'finances' && (
          <>
            <small>Month · {me.currency}</small>
            <Stats
              data={{
                Income: cash(sum(money('Income'), 'amount')),
                Expenses: cash(sum(money('Expense'), 'amount')),
                Balance: cash(balance(records)),
                Budget: money('Monthly budget')[0]?.amount || '—',
                'Net worth': money('Net worth')[0]?.amount || '—',
                'Emergency fund': money('Emergency fund')[0]?.amount || '—',
              }}
            />
            <p>
              Balances use recorded income and expenses in the selected currency. No exchange
              conversion.
            </p>
          </>
        )}
        {space === 'growth' && (
          <details>
            <summary>12 weeks of communication</summary>
            {program.map((v, i) => (
              <button
                key={v}
                className="row"
                onClick={() => add('learn', { title: v, type: 'Speaking' })}
              >
                Week {i + 1} · {v}
              </button>
            ))}
            <p>Repeat slowly, then naturally. Stress the uppercase syllable.</p>
            <h2>com · MU · ni · cate　 /　 de · LIV · er</h2>
          </details>
        )}
        {space === 'experiences' && (
          <p>Who do you want to spend time with? What would you try just for the joy of it?</p>
        )}
      </section>
      <section>
        <div className="tools">
          {kinds.map((k) => (
            <button
              className="chip"
              key={k}
              aria-pressed={kind === k}
              onClick={() => {
                view(k);
                set('');
              }}
            >
              {types[k]}
            </button>
          ))}
          {kind === 'word' && (
            <button className="link" onClick={() => window.print()}>
              Print / PDF
            </button>
          )}
        </div>
        {['content', 'performance'].includes(space) && (
          <details>
            <summary>{space === 'content' ? 'Editorial calendar' : 'Training week'}</summary>
            {week.map((d) => (
              <div key={d}>
                <button
                  className="row"
                  onClick={() =>
                    add(
                      space === 'content' ? 'post' : 'workout',
                      space === 'content'
                        ? { date: d, stage: 'Scheduled' }
                        : { date: d, status: 'Planned' },
                    )
                  }
                >
                  {d} <Plus />
                </button>
                {sorted(space === 'content' ? 'post' : 'workout')
                  .filter((x) => x.date === d)
                  .map((x) => (
                    <button key={x.id} className="eventSmall" onClick={() => edit(x)}>
                      {x.time} {x.title} · {x.stage || x.status}
                    </button>
                  ))}
              </div>
            ))}
          </details>
        )}
        <input placeholder="Search all dates" value={q} onChange={(e) => search(e.target.value)} />
        {!!stagesFor.length && (
          <select aria-label="Filter stage" value={filter} onChange={(e) => set(e.target.value)}>
            <option value="">All stages</option>
            {stagesFor.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        )}
        {!rows.length && <p>No matching entries yet.</p>}
        {rows.map((x) => (
          <div className="row" key={x.id}>
            <button className="title" onClick={() => edit(x)}>
              {x.title}
              <em>
                {[
                  x.date,
                  x.time,
                  x.type,
                  x.stage,
                  x.approval,
                  x.status,
                  x.result,
                  x.distance && x.distance + ' ' + x.unit,
                  x.minutes && x.minutes + ' min',
                  x.type === 'Running' &&
                    +x.minutes &&
                    km(x) > 0 &&
                    pace(x).toFixed(2) + ' min/' + me.unit,
                  x.amount && x.currency && cash(+x.amount, x.currency),
                  x.definition,
                  x.translation,
                  x.example,
                  x.until && 'Next · ' + x.until,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </em>
            </button>
            {kind === 'word' && (!x.until || x.until <= today) && (
              <div className="tools">
                <button
                  className="chip"
                  onClick={() => save({ ...x, until: shift(today, 1), mastery: 'Learning' })}
                >
                  Again
                </button>
                <button
                  className="chip"
                  onClick={() =>
                    save({
                      ...x,
                      until: shift(today, x.mastery === 'Learning' ? 3 : 10),
                      mastery: x.mastery === 'Learning' ? 'Familiar' : 'Confident',
                    })
                  }
                >
                  Recall
                </button>
              </div>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}
