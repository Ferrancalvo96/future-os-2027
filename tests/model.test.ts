import { it, expect } from 'vitest';
import {
  balance,
  remaining,
  progress,
  clock,
  consistency,
  due,
  schema,
  range,
  shift,
} from '../lib/model';
import { seed } from '../lib/seed';
const date = '2027-03-12';
const x = { id: 'a', kind: 'task', title: 'Read', date };
it('tracks increasing and decreasing targets without rating qualitative goals', () => {
  const g = { ...x, baseline: '10', current: '5', target: '0' };
  expect(progress(g)).toBeNull();
  expect(progress({ ...g, measure: 'Numeric' })).toBe(50);
  expect(progress({ ...g, measure: 'Numeric', baseline: '0', target: '3' })).toBe(100);
});
it('excludes rest days and unscheduled completions', () => {
  expect(
    consistency(
      [{ ...x, kind: 'habit', days: 'Fri|Sun', done: date + '|2027-03-13' }],
      range(date, 'Week'),
    ),
  ).toEqual({ count: 1, total: 2 });
});
it('keeps weekly civil dates across DST and limits recurrence', () => {
  const task = { ...x, repeat: 'Weekly', until: '2027-03-19' };
  expect(due(task, shift(date, 7))).toBe(true);
  expect(due(task, shift(date, 14))).toBe(false);
  expect(due({ ...x, repeat: 'Monthly', date: '2027-01-31' }, '2027-02-28')).toBe(false);
});
it('handles New York midnight and spring transition', () => {
  const at = (s: string) => clock('America/New_York', new Date('2027-03-14T' + s + ':00Z'));
  expect(at('04:00').today).toBe('2027-03-13');
  expect(at('06:30').hour).toBe(1);
  expect(at('07:30').hour).toBe(3);
});
it('works in cents and excludes targets', () =>
  expect(
    balance(
      ['Income', 'Income', 'Expense', 'Savings goal'].map((type, i) => ({
        ...x,
        type,
        amount: ['0.1', '0.2', '0.05', '300'][i],
      })),
    ),
  ).toBe(0.25));
it('rejects blank titles', () =>
  expect(schema.safeParse({ ...x, title: ' ' }).success).toBe(false));
it('uses elapsed wall time even for suspended tabs', () => {
  expect(remaining(1400, 300)).toBe(2);
  expect(remaining(1400, 2500)).toBe(0);
});
it('seeds stable ids and no historical metrics', () => {
  const rows = seed(date);
  expect(new Set(rows.map((r) => r.id)).size).toBe(rows.length);
  expect(rows.filter((r) => r.done || r.current)).toHaveLength(0);
  expect(rows.filter((r) => r.kind === 'pillar')).toHaveLength(10);
});
import { reschedule } from '../lib/model';
it('keeps past schedules intact after editing or archiving', () => {
  const habit = { ...x, kind: 'habit', days: 'Fri|Sat' };
  const updated = reschedule(habit, { ...habit, days: 'Sun' }, shift(date, 1));
  const archived = reschedule(updated, { ...updated, archive: shift(date, 3) }, shift(date, 3));
  expect(due(archived, date)).toBe(true);
  expect(due(archived, shift(date, 1))).toBe(false);
  expect(due(archived, shift(date, 2))).toBe(true);
  expect(due(archived, shift(date, 9))).toBe(false);
});
