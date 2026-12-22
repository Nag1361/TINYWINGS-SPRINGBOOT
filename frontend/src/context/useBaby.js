import { createContext, useContext } from 'react';

export const BabyContext = createContext(null);

export function useBaby() {
  const ctx = useContext(BabyContext);
  if (!ctx) {
    throw new Error('useBaby must be used within a BabyProvider');
  }
  return ctx;
}
