'use client';
import { createContext, useContext, ReactNode } from 'react';
import { useStore } from '../lib/store';
const Store = createContext<ReturnType<typeof useStore>>(null!);
export function Storage({ children }: { children: ReactNode }) {
  const store = useStore();
  return <Store.Provider value={store}>{children}</Store.Provider>;
}
export const useWorkspace = () => useContext(Store);
