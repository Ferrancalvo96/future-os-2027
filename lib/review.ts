import { Item, consistency } from './model';
export function itemsForReview(items: Item[], dates: string[], today: string) {
  const rows = items.filter((x) => dates.includes(x.date));
  const count = (kind: string) => rows.filter((x) => x.kind === kind).length;
  const habits = consistency(
    items.filter((x) => x.kind === 'habit'),
    dates.filter((d) => d <= today),
  );
  const tasks = consistency(
    items.filter((x) => x.kind === 'task'),
    dates,
  );
  return [
    items.filter((x) => x.kind === 'goal' && x.quarter && x.status === 'Completed').length +
      ' of ' +
      items.filter((x) => x.kind === 'goal' && x.quarter).length +
      ' current priorities completed',
    tasks.count + ' tasks completed',
    habits.count + '/' + habits.total + ' scheduled habits',
    rows.filter((x) => x.kind === 'workout' && x.status === 'Completed').length + ' sessions',
    count('business') + ' business entries',
    count('post') + ' content items',
    count('learn') + ' learning entries',
    count('check') + ' check-ins',
    count('experience') + ' experiences',
  ].join(' · ');
}
