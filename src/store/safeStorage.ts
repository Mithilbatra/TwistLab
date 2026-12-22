import { createJSONStorage } from 'zustand/middleware';

const quietly = <T>(action: () => T, fallback: T): T => {
  try {
    return action();
  } catch {
    return fallback;
  }
};

/**
 * `localStorage` that never throws. A full quota or a blocked store must not take the app down: it only stops saving.
 * Without this, zustand's persist writes after every state change and the error reaches whoever changed the state.
 */
export const safeStorage = <S>() =>
  createJSONStorage<S>(() => ({
    getItem: (name) => quietly(() => localStorage.getItem(name), null),
    setItem: (name, value) => quietly(() => localStorage.setItem(name, value), undefined),
    removeItem: (name) => quietly(() => localStorage.removeItem(name), undefined),
  }));
