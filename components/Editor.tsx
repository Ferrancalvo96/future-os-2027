import { useState } from 'react';
import { Item, schema, split, toggle, due, reschedule } from '../lib/model';
import { fields, types } from '../lib/forms';
import { Modal, useData } from './context';
export default function Editor({ item, close }: { item: Item; close: () => void }) {
  const { items, list, save, commit, today, add } = useData();
  const [x, set] = useState(item),
    [error, warn] = useState('');
  const update = (k: string, v: string) => set({ ...x, [k]: v });
  const exists = items.some((y) => y.id === x.id);
  const others = items.filter((y) => y.id !== x.id);
  const children = items.filter((y) => y.parent === x.id || y.goal === x.id || y.pillar === x.id);
  function submit() {
    if (item.approval && !x.approval) return warn('Choose a review status.');
    if (item.approval && x.approval !== 'Approved' && ['Scheduled', 'Published'].includes(x.stage))
      return warn('Approve this brief before marking it scheduled or published.');
    if (x.kind === 'workout' && x.date > today && x.status === 'Completed')
      return warn('Choose Planned for future sessions.');
    if (
      x.kind === 'business' &&
      [
        'Revenue',
        'Expense',
        'Deep work hours',
        'Recurring revenue snapshot',
        'Active clients snapshot',
      ].includes(x.type) &&
      !x.amount
    )
      return warn('Enter the recorded amount or count.');
    if (!schema.safeParse(x).success) return warn('Enter a title.');
    if (x.until && x.date && x.until < x.date) return warn('End date must follow the start.');
    if (x.end && (!x.time || x.time >= x.end)) return warn('Choose a later end time.');
    if (
      x.kind === 'task' &&
      x.focus &&
      (!due(x, x.focus) ||
        others.filter((t) => t.kind === 'task' && t.focus === x.focus).length >= 3)
    )
      return warn('Use a scheduled date with fewer than three focus items.');
    if (x.kind === 'goal') {
      if (x.quarter && others.filter((y) => y.quarter).length >= 3)
        return warn('Choose up to three quarterly priorities.');
      let parent: string | undefined = x.parent;
      while (parent) {
        if (parent === x.id) return warn('Choose a parent outside this goal.');
        parent = items.find((y) => y.id === parent)?.parent;
      }
      if (x.measure === 'Numeric' && x.target && x.target === x.baseline)
        return warn('Choose a target different from the baseline.');
    }
    if (x.kind === 'habit' && !x.days) return warn('Select at least one day.');
    if (x.kind === 'money' && !x.amount) return warn('Enter an amount.');
    if (
      x.kind === 'workout' &&
      others.some(
        (y) =>
          y.kind === 'workout' &&
          y.title === x.title &&
          y.date === x.date &&
          y.time === x.time &&
          y.type === x.type,
      )
    )
      return warn('This session already exists.');
    const next = { ...x, title: x.title.trim(), suggestion: '' };
    save(
      x.kind === 'habit' && exists && x.days !== item.days ? reschedule(item, next, today) : next,
    );
    close();
  }
  return (
    <Modal
      title={
        x.kind === 'check' || x.kind === 'settings'
          ? types[x.kind]
          : (exists ? 'Edit ' : 'New ') + types[x.kind].toLowerCase()
      }
      close={close}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        {x.kind !== 'check' && (
          <label>
            {x.kind === 'settings' ? 'Name' : x.kind === 'word' ? 'Word' : 'Title'}
            <input
              required
              autoFocus
              value={x.title}
              maxLength={180}
              onChange={(e) => update('title', e.target.value)}
            />
          </label>
        )}
        {fields(x).map(([k, label, type, multi]) => {
          const value = x[k] || '';
          if (multi && Array.isArray(type))
            return (
              <fieldset key={k}>
                <legend>{label}</legend>
                <div className="flex flex-wrap gap-1">
                  {type.map((d) => (
                    <button
                      key={d}
                      className="chip"
                      type="button"
                      aria-pressed={split(value).includes(d)}
                      onClick={() => update(k, toggle(value, d))}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </fieldset>
            );
          return (
            <label key={k}>
              {label}
              {type === 'check' ? (
                <input
                  type="checkbox"
                  checked={!!value}
                  onChange={() => update(k, value ? '' : 'yes')}
                />
              ) : type === 'area' ? (
                <textarea value={value} onChange={(e) => update(k, e.target.value)} />
              ) : Array.isArray(type) || type === 'goals' || type === 'pillars' ? (
                <select
                  value={value}
                  required={[
                    'zone',
                    'currency',
                    'unit',
                    'type',
                    'theme',
                    'pillar',
                    'level',
                    'art',
                    'measure',
                    'stage',
                    'status',
                  ].includes(k)}
                  onChange={(e) => update(k, e.target.value)}
                >
                  <option value="">—</option>
                  {Array.isArray(type)
                    ? type.map((a) => <option key={a}>{a}</option>)
                    : list(type === 'goals' ? 'goal' : 'pillar')
                        .filter((y) => y.id !== x.id)
                        .map((y) => (
                          <option key={y.id} value={y.id}>
                            {y.title}
                          </option>
                        ))}
                </select>
              ) : (
                <input
                  type={type || 'text'}
                  step={type === 'number' ? 'any' : undefined}
                  min={
                    type === 'number' && x.kind !== 'goal' && x.type !== 'Net worth' ? 0 : undefined
                  }
                  required={k === 'date' && !['task', 'goal', 'experience'].includes(x.kind)}
                  value={value}
                  onChange={(e) => update(k, e.target.value)}
                />
              )}
            </label>
          );
        })}
        {error && <p role="alert">{error}</p>}
        <div className="line stickyFoot">
          <button className="solid">Save</button>
          {exists && !['settings', 'vision', 'check', 'pillar'].includes(x.kind) && (
            <button
              type="button"
              onClick={() => {
                if (x.kind === 'habit') {
                  save(reschedule(item, { ...item, archive: x.archive ? '' : today }, today));
                  close();
                  return;
                }
                if (children.length) return warn('Move linked items before deleting.');
                if (confirm('Delete this item and its history?')) {
                  commit(others);
                  close();
                }
              }}
            >
              {x.kind === 'habit' ? (x.archive ? 'Restore' : 'Archive') : 'Delete'}
            </button>
          )}
        </div>
      </form>
      {exists && x.kind === 'goal' && (
        <>
          <div className="line">
            <h3>Linked items</h3>
            <button
              onClick={() => {
                if (x !== item) return warn('Save your changes before adding a linked item.');
                close();
                const levels = [
                  'Annual goal',
                  'Quarterly objective',
                  'Monthly milestone',
                  'Weekly action',
                ];
                const level = levels[levels.indexOf(x.level) + 1];
                if (level) add('goal', { parent: x.id, pillar: x.pillar, level });
                else add('task', { goal: x.id });
              }}
            >
              {x.level === 'Weekly action' ? 'Add daily task' : 'Add next level'} ↗
            </button>
          </div>
          {children.map((c) => (
            <p key={c.id}>
              {types[c.kind]} · {c.title}
            </p>
          ))}
        </>
      )}
    </Modal>
  );
}
