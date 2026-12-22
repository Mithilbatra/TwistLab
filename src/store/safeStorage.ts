import { create } from 'zustand';
import type { PersistStorage } from 'zustand/middleware';
import { shallow } from 'zustand/shallow';

/** The saved stores the browser last refused to write, by name: its storage is full or blocked. */
export const useUnsaved = create<Record<string, boolean>>()(() => ({}));

/**
 * `localStorage` for zustand's persist, which saves after every state change. This one writes only when something it
 * saves has changed. If the browser refuses, the state still changes, and `useUnsaved` says that it was not saved.
 */
export function safeStorage<S>(): PersistStorage<S> {
  let saved: S | undefined;
  return {
    getItem: (name) => JSON.parse(localStorage.getItem(name) ?? 'null'),
    setItem: (name, value) => {
      if (saved && shallow(saved, value.state)) return;
      try {
        localStorage.setItem(name, JSON.stringify(value));
        saved = value.state;
        useUnsaved.setState({ [name]: false });
      } catch {
        useUnsaved.setState({ [name]: true });
      }
    },
    removeItem: (name) => localStorage.removeItem(name),
  };
}
