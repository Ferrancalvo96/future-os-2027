import {
  format,
  addDays,
  parseISO,
  startOfWeek,
  startOfMonth,
  endOfMonth,
  differenceInCalendarDays,
} from 'date-fns';
import { z } from 'zod';
export const primary = ['today', 'goals', 'planner', 'journal', 'review'];
export const modules = [
  'performance',
  'business',
  'content',
  'inner-life',
  'growth',
  'finances',
  'experiences',
];
export const routes = [
  ...primary,
  ...modules,
  'login',
  'settings',
  'onboarding',
  'performance/running',
  'performance/pickleball',
  'performance/recovery',
  'inner-life/meditation',
  'habits',
  'life-vision',
];
export const locale = 'en-US';
export const labels: Record<string, string> = {
  business: 'Tizona',
  content: 'Content Studio',
  'inner-life': 'Inner Life',
  growth: 'Personal Growth',
  'life-vision': 'Life Vision',
};
export const name = (s: string) => labels[s] || s.charAt(0).toUpperCase() + s.slice(1);
export type Item = Record<string, string> & { id: string; kind: string; title: string };
export const schema = z
  .object({ id: z.string().min(1), kind: z.string().min(1), title: z.string().trim().min(1) })
  .catchall(z.string());
export const workspace = z.array(schema);
export const iso = (d: Date) => format(d, 'yyyy-MM-dd');
export const shift = (d: string, n: number) => iso(addDays(parseISO(d), n));
export const day = (d: string) => format(parseISO(d), 'EEE');
export function clock(zone: string, now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const value = (key: string) => parts.find((p) => p.type === key)!.value;
  return { today: [value('year'), value('month'), value('day')].join('-'), hour: +value('hour') };
}
export function range(d: string, view: string) {
  const date = parseISO(d);
  const start =
    view === 'Month'
      ? startOfMonth(date)
      : view === 'Week'
        ? startOfWeek(date, { weekStartsOn: 1 })
        : date;
  return Array.from(
    { length: view === 'Month' ? endOfMonth(date).getDate() : view === 'Week' ? 7 : 1 },
    (_, i) => iso(addDays(start, i)),
  );
}
export const split = (v?: string) => (v ? v.split('|') : []);
export const toggle = (v: string, d: string) =>
  split(v).includes(d)
    ? split(v)
        .filter((x) => x !== d)
        .join('|')
    : [...split(v), d].join('|');
export const done = (x: Item, d: string) => split(x.done).includes(d);
// Keep a dated schedule so later rest-day or archive changes preserve past denominators.
export function reschedule(previous: Item, next: Item, today: string): Item {
  const changes: Record<string, string> = previous.schedule
    ? JSON.parse(previous.schedule)
    : { [previous.date]: previous.days };
  changes[today] = next.archive ? '' : next.days;
  return { ...next, schedule: JSON.stringify(changes) };
}
export function due(x: Item, d: string) {
  if (x.kind === 'habit' && x.schedule && d >= x.date) {
    const changes: Record<string, string> = JSON.parse(x.schedule);
    const since = Object.keys(changes)
      .filter((v) => v <= d)
      .sort()
      .at(-1);
    return !!since && split(changes[since]).includes(day(d));
  }
  if ((x.archive && d >= x.archive) || x.date > d || (x.until && x.until < d)) return false;
  if (x.kind === 'habit') return split(x.days).includes(day(d));
  if (!x.date) return false;
  return (
    x.date === d ||
    x.repeat === 'Daily' ||
    (x.repeat === 'Weekly' && day(x.date) === day(d)) ||
    (x.repeat === 'Monthly' && x.date.slice(8) === d.slice(8))
  );
}
export function consistency(xs: Item[], dates: string[]) {
  const slots = dates.flatMap((d) => xs.filter((x) => due(x, d)).map((x) => done(x, d)));
  return { count: slots.filter(Boolean).length, total: slots.length };
}
export function progress(g: Item) {
  if (
    g.measure !== 'Numeric' ||
    !g.target ||
    !g.current ||
    !g.baseline ||
    +g.target === +g.baseline
  )
    return null;
  return Math.min(
    100,
    Math.max(0, Math.round((100 * (+g.current - +g.baseline)) / (+g.target - +g.baseline))),
  );
}
export const remaining = (end: number, now: number) => Math.max(0, Math.ceil((end - now) / 1000));
export const balance = (xs: Item[]) =>
  xs.reduce(
    (a, x) =>
      a + (x.type === 'Income' ? 1 : x.type === 'Expense' ? -1 : 0) * Math.round(+x.amount * 100),
    0,
  ) / 100;
export const until = (date: string, start: string) =>
  differenceInCalendarDays(parseISO(date), parseISO(start));
export const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const categories = [
  'Work',
  'Training',
  'Business',
  'Learning',
  'Personal',
  'Mindfulness',
  'Recovery',
];
export const levels = ['Essential', 'Important', 'Optional'];
export const prompts = [
  'How do I want to feel today?',
  'What truly matters today?',
  'What intention do I want to set?',
  'What went well today?',
  'What did I learn?',
  'What am I grateful for?',
  'What could I improve?',
  'What moment do I want to remember?',
  'What does a good life mean to me?',
  'Who do I want to become?',
  'What makes me feel genuinely alive?',
  'What brings me peace?',
  'Am I living according to my values?',
  'What am I pursuing, and why?',
  'What do I need to let go of?',
  'What does enough mean to me?',
  'Who do I want to keep close?',
  'What would I do without external recognition?',
  'How do I want to be remembered?',
  'Am I enjoying my life or constantly waiting for the next achievement?',
  'How can I become a better person today?',
];
