'use client';
import { useState, useEffect, lazy, Suspense } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { format, parseISO } from 'date-fns';
import {
  Sun,
  Target,
  CalendarDays,
  BookOpen,
  ChartNoAxesColumn,
  Activity,
  BriefcaseBusiness,
  Clapperboard,
  Leaf,
  Sprout,
  Wallet,
  Compass,
  Settings,
  PanelLeft,
  Menu,
  Plus,
  CheckCheck,
  Moon,
  ArrowUpRight,
  PenLine,
  Dumbbell,
  Lightbulb,
  Wind,
  ListPlus,
} from 'lucide-react';
import { Item, primary, modules, name, clock, weekdays, due, done } from '../lib/model';
import { cloud } from '../lib/client';
import { useWorkspace } from './Storage';
import { Data, Modal, uid } from './context';
import Editor from './Editor';
import Today from './Today';
const Planner = lazy(() => import('./Planner')),
  Goals = lazy(() => import('./Goals')),
  Reflect = lazy(() => import('./Reflect')),
  Modules = lazy(() => import('./Modules')),
  Account = lazy(() => import('./Account'));
const icons = [
  Sun,
  Target,
  CalendarDays,
  BookOpen,
  ChartNoAxesColumn,
  Activity,
  BriefcaseBusiness,
  Clapperboard,
  Leaf,
  Sprout,
  Wallet,
  Compass,
  Settings,
  CheckCheck,
];
function Login() {
  const [msg, set] = useState('');
  return (
    <main className="welcome">
      <h1>SIDE OUT.</h1>
      <h2>Build a life worth living.</h2>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          set('Sending…');
          const { error } = await cloud!.auth.signInWithOtp({
            email: String(new FormData(e.currentTarget).get('email')),
            options: { emailRedirectTo: location.origin + '/today' },
          });
          set(
            error
              ? 'Could not send a link. Try again later.'
              : 'Check your email for a sign-in link.',
          );
        }}
      >
        <label>
          Email
          <input name="email" type="email" required />
        </label>
        <button className="solid">Send sign-in link</button>
        <p role="status">{msg}</p>
      </form>
    </main>
  );
}
export default function Side() {
  const { items, save, commit, message, auth } = useWorkspace();
  const router = useRouter(),
    route = usePathname().slice(1);
  const [panel, show] = useState(''),
    [draft, edit] = useState<Item>(),
    [now, tick] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => tick(new Date()), 15000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (auth && route !== 'login') router.replace('/login');
  }, [route, auth, router]);
  if (auth) return <Login />;
  if (!items.length)
    return (
      <main className="welcome" role="status">
        {message}
      </main>
    );
  const me = items.find((x) => x.id === 'me')!,
    { today, hour } = clock(me.zone, now);
  const list = (kind: string) => items.filter((x) => x.kind === kind);
  function go(r: string) {
    show('');
    edit(undefined);
    router.push('/' + r);
  }
  function add(kind: string, v: Record<string, string> = {}) {
    show('');
    const defaults: Record<string, Record<string, string>> = {
      task: { category: 'Personal', priority: 'Important', repeat: 'Once' },
      goal: {
        status: 'Not started',
        level: 'Annual goal',
        date: '2027-01-01',
        until: '2027-12-31',
        measure: 'Qualitative',
        pillar: 'p0',
      },
      habit: { days: weekdays.join('|'), routine: 'Morning' },
      workout: { type: 'Running', unit: me.unit, status: 'Completed' },
      post: { format: 'Reel', stage: 'Idea' },
      business: { type: 'Idea' },
      lead: { stage: 'Prospect' },
      money: { type: 'Expense', currency: me.currency },
      experience: { type: 'Experience' },
      word: { language: 'English', mastery: 'Learning' },
      learn: { type: 'English' },
      project: { status: 'Not started' },
    };
    edit({ id: uid(), kind, title: '', date: today, ...defaults[kind], ...v });
  }
  const localTime = new Intl.DateTimeFormat('en-GB', {
    timeZone: me.zone,
    hour: '2-digit',
    minute: '2-digit',
  }).format(now);
  const reminders = list('habit').filter(
    (x) => x.reminder === localTime && due(x, today) && !done(x, today),
  );
  const active = route.split('/')[0];
  const nav = (key: string) => {
    const Icon = icons[[...primary, ...modules, 'settings', 'habits'].indexOf(key)];
    return (
      <button
        key={key}
        title={name(key)}
        aria-label={name(key)}
        aria-current={active === key ? 'page' : undefined}
        onClick={() => go(key)}
      >
        <Icon />
        <span>{name(key)}</span>
      </button>
    );
  };
  const component =
    route === 'today' ? (
      <Today />
    ) : ['planner', 'habits'].includes(route) ? (
      <Planner />
    ) : ['goals', 'life-vision'].includes(route) ? (
      <Goals />
    ) : ['journal', 'review', 'inner-life', 'inner-life/meditation'].includes(route) ? (
      <Reflect />
    ) : modules.includes(active) ? (
      <Modules />
    ) : (
      <Account />
    );
  return (
    <Data.Provider value={{ items, me, list, save, commit, today, hour, edit, go, add, route }}>
      <div
        className={
          'shell ' +
          (me.collapse ? 'collapsed ' : '') +
          (me.theme === 'Dark' ? 'dark ' : '') +
          (panel === 'menu' ? 'opened' : '')
        }
      >
        {panel === 'menu' && (
          <button aria-label="Close menu" className="veil" onClick={() => show('')} />
        )}
        <aside>
          <div className="brand">
            <b>SIDE OUT.</b>
            <button
              className="icon"
              aria-label="Toggle sidebar"
              onClick={() =>
                panel === 'menu' ? show('') : save({ ...me, collapse: me.collapse ? '' : 'yes' })
              }
            >
              <PanelLeft />
            </button>
          </div>
          <nav>{primary.map(nav)}</nav>
          <small>Spaces</small>
          <nav>{modules.map(nav)}</nav>
          <div className="foot">
            <nav>
              {nav('habits')}
              {nav('settings')}
            </nav>
            <button className="profile" onClick={() => go('settings')}>
              <b>
                {me.title
                  .split(' ')
                  .map((v) => v[0])
                  .join('')
                  .slice(0, 2)}
              </b>
              <span>
                {me.title}
                <em>{cloud ? 'Personal workspace' : 'Local preview'}</em>
              </span>
              <ArrowUpRight />
            </button>
          </div>
        </aside>
        <main>
          <header>
            <button className="mobile icon" aria-label="Menu" onClick={() => show('menu')}>
              <Menu />
            </button>
            <h1>{name(route.split('/').pop()!)}</h1>
            <span className="date">
              <CalendarDays />
              {format(parseISO(today), 'EEEE, MMMM d, yyyy')}
            </span>
            <button
              className="icon theme"
              aria-label="Switch theme"
              onClick={() => save({ ...me, theme: me.theme === 'Dark' ? 'Light' : 'Dark' })}
            >
              {me.theme === 'Dark' ? <Sun /> : <Moon />}
            </button>
            <button className="solid" onClick={() => show('quick')}>
              <Plus />
              Quick add
            </button>
          </header>
          <div className="mobile sub">
            {format(parseISO(today), 'EEEE, MMMM d')} · {cloud ? 'Personal' : 'Local preview'}
          </div>
          {reminders.map((x) => (
            <button key={x.id} className="notice" onClick={() => go('habits')}>
              Reminder · {x.title} ↗
            </button>
          ))}
          {message && (
            <div role="status" className="notice">
              {message}
            </div>
          )}
          <div className="appear" key={route}>
            <Suspense fallback={<p>Opening…</p>}>{component}</Suspense>
          </div>
        </main>
        <nav className="bottom">{primary.map(nav)}</nav>
        {draft && <Editor key={draft.id} item={draft} close={() => edit(undefined)} />}
        {panel === 'quick' && (
          <Modal title="Quick add" close={() => show('')}>
            {[ListPlus, Dumbbell, PenLine, Wind, Lightbulb].map((Icon, i) => (
              <button
                key={i}
                className="row"
                onClick={() =>
                  i === 0
                    ? add('task')
                    : i === 1
                      ? add('workout')
                      : go(['', '', 'journal', 'inner-life/meditation', 'journal?type=Ideas'][i])
                }
              >
                <Icon />
                {
                  ['Add task', 'Log workout', 'Write journal', 'Start meditation', 'Capture idea'][
                    i
                  ]
                }
              </button>
            ))}
          </Modal>
        )}
      </div>
    </Data.Provider>
  );
}
