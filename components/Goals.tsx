import Link from 'next/link';
import { useState } from 'react';
import { Plus, ArrowUpRight } from 'lucide-react';
import { progress, Item } from '../lib/model';
import { useData } from './context';
export default function Goals() {
  const { list, go, add, edit, route } = useData();
  const [q, search] = useState('');
  const vision = list('vision')[0],
    goals = list('goal');
  if (route === 'life-vision')
    return (
      <section className="reading">
        <div className="line">
          <h2>{vision.title}</h2>
          <button className="outline" onClick={() => edit(vision)}>
            Edit vision
          </button>
        </div>
        {['mission', 'values', 'aspirations', 'year', 'quote', 'notes'].map((k, i) => (
          <div key={k}>
            <small>
              {
                [
                  'Personal mission',
                  'Values',
                  'Aspirations',
                  'Annual intentions',
                  'Quote',
                  'Reflections',
                ][i]
              }
            </small>
            <p>{vision[k]}</p>
          </div>
        ))}
        <Link className="solid" href="/vision">
          Vision board · Future OS <ArrowUpRight />
        </Link>
      </section>
    );
  const row = (g: Item) => (
    <button key={g.id} className="row" onClick={() => edit(g)}>
      <span className="title">
        {g.title}
        <em>
          {g.level} · {g.status}
          {g.quarter ? ' · Quarterly priority' : ''}
        </em>
      </span>
      {progress(g) !== null && <b>{progress(g)}%</b>}
      <ArrowUpRight />
    </button>
  );
  return (
    <>
      <section className="line">
        <div>
          <small>Life vision · 2027</small>
          <h2>{vision.title}</h2>
        </div>
        <button className="outline" onClick={() => go('life-vision')}>
          View vision <ArrowUpRight />
        </button>
      </section>
      <section className="mt-5">
        <div className="line">
          <h2>Life pillars</h2>
          <button className="solid" onClick={() => add('goal')}>
            <Plus />
            Goal
          </button>
        </div>
        <input
          type="search"
          placeholder="Find a goal"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        {q
          ? goals.filter((g) => g.title.toLowerCase().includes(q.toLowerCase())).map(row)
          : list('pillar').map((p, i) => (
              <details key={p.id}>
                <summary>
                  {String(i + 1).padStart(2, '0')}　{p.title}
                  {p.favorite ? ' · Priority' : ''}
                </summary>
                <div className="tools">
                  <button className="link" onClick={() => edit(p)}>
                    Edit pillar
                  </button>
                  <button className="link" onClick={() => add('goal', { pillar: p.id })}>
                    Add goal
                  </button>
                </div>
                {goals.filter((x) => x.pillar === p.id).map(row)}
              </details>
            ))}
      </section>
    </>
  );
}
