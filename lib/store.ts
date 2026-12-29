import { useEffect, useState, useRef } from 'react';
import { cloud, partial } from './client';
import { clock, workspace, Item } from './model';
import { seed } from './seed';
export const key = 'sideout-v1';
export function useStore() {
  const [items, set] = useState<Item[]>([]),
    [message, status] = useState('Loading…'),
    [auth, login] = useState(false);
  const current = useRef<Item[]>([]),
    rev = useRef(0),
    owner = useRef(''),
    queue = useRef(Promise.resolve()),
    blocked = useRef(false);
  useEffect(() => {
    let active = true;
    const initial = () => seed(clock('America/New_York').today);
    async function start() {
      if (partial) throw Error();
      let list: Item[];
      if (cloud) {
        const {
          data: { user },
        } = await cloud.auth.getUser();
        if (!user) {
          if (active) login(true);
          return;
        }
        owner.current = user.id;
        const load = () =>
          cloud!.from('workspaces').select('records,revision').eq('owner', user.id).maybeSingle();
        let result = await load();
        if (!result.error && !result.data) {
          const add = await cloud.from('workspaces').insert({ owner: user.id, records: initial() });
          if (add.error && add.error.code !== '23505') throw Error();
          result = await load();
        }
        if (!result.data) throw Error();
        list = workspace.parse(result.data.records);
        rev.current = result.data.revision;
      } else {
        const saved = localStorage.getItem(key);
        list = saved ? workspace.parse(JSON.parse(saved)) : initial();
        if (!saved) localStorage.setItem(key, JSON.stringify(list));
      }
      if (!list.some((x) => x.id === 'me')) throw Error();
      if (active) {
        set(list);
        current.current = list;
        status('');
      }
    }
    start().catch(() => {
      if (active)
        status(
          'Could not open your data. Check storage, configuration and connection, then reload.',
        );
    });
    const listener = cloud?.auth.onAuthStateChange((event, s) => {
      if (event === 'SIGNED_OUT' || (s && owner.current && s.user.id !== owner.current))
        location.replace('/login');
    });
    function storage(e: StorageEvent) {
      if (!cloud && e.key === key) {
        blocked.current = true;
        status('Another tab changed this workspace. Reload before editing.');
      }
    }
    window.addEventListener('storage', storage);
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
    return () => {
      active = false;
      listener?.data.subscription.unsubscribe();
      window.removeEventListener('storage', storage);
    };
  }, []);
  useEffect(() => {
    if (!message || !items.length) return;
    function guard(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener('beforeunload', guard);
    return () => window.removeEventListener('beforeunload', guard);
  }, [message, items.length]);
  function commit(rows: Item[]) {
    current.current = rows;
    set(rows);
    if (blocked.current) return;
    if (!cloud) {
      try {
        localStorage.setItem(key, JSON.stringify(rows));
        status('');
      } catch {
        status('Storage full. Export before closing.');
      }
      return;
    }
    status('Saving…');
    queue.current = queue.current
      .then(async () => {
        if (blocked.current || current.current !== rows) return;
        const result = await cloud!
          .from('workspaces')
          .update({
            records: rows,
            revision: rev.current + 1,
            updated_at: new Date().toISOString(),
          })
          .eq('owner', owner.current)
          .eq('revision', rev.current)
          .select('revision')
          .single();
        if (!result.data) throw Error();
        rev.current = result.data.revision;
        if (current.current === rows) status('');
      })
      .catch(() => {
        blocked.current = true;
        status('Save conflict or offline. Export changes before reloading.');
      });
  }
  function save(...updates: Item[]) {
    const map = new Map(current.current.map((x) => [x.id, x]));
    updates.forEach((x) => map.set(x.id, x));
    commit(Array.from(map.values()));
  }
  return { items, save, commit, message, auth };
}
export function download(data: unknown, file = 'side-out') {
  const a = document.createElement('a');
  a.download = file + '.json';
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
