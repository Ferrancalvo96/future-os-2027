'use client';
import { createContext, useContext, useEffect, useRef, ReactNode } from 'react';
import { Item } from '../lib/model';
export type Context = {
  items: Item[];
  list: (k: string) => Item[];
  me: Item;
  today: string;
  hour: number;
  save: (...rows: Item[]) => void;
  commit: (xs: Item[]) => void;
  edit: (x: Item) => void;
  add: (k: string, v?: Record<string, string>) => void;
  go: (r: string) => void;
  route: string;
};
export const Data = createContext<Context>(null!);
export const useData = () => useContext(Data);
export function Modal({
  children,
  close,
  title,
}: {
  children: ReactNode;
  close: () => void;
  title: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="sheet">
        <div className="line">
          <h2>{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            ×
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function uid() {
  return crypto.randomUUID();
}
