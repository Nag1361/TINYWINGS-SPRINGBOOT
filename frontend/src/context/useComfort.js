import { createContext, useContext } from 'react';

export const COMFORT_STORAGE_KEY = 'tw_display_comfort_v1';

export const DEFAULT_COMFORT = {
  theme: 'day',
  warmthIntensity: 18,
  brightness: 100,
  reducedMotion: false,
  largeText: false,
  soundEnabled: true,
  breakIntervalMinutes: 0,
};

export const ComfortContext = createContext(null);

export function useComfort() {
  const ctx = useContext(ComfortContext);
  if (!ctx) {
    throw new Error('useComfort must be used within ComfortProvider');
  }
  return ctx;
}
