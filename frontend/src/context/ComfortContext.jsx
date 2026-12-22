import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  COMFORT_STORAGE_KEY as STORAGE_KEY,
  ComfortContext,
  DEFAULT_COMFORT,
} from './useComfort';

function readInitialComfort() {
  let osReduced = false;
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    osReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_COMFORT, reducedMotion: osReduced };
    }
    const parsed = JSON.parse(raw);
    return {
      theme: ['day', 'warm', 'night'].includes(parsed.theme) ? parsed.theme : 'day',
      warmthIntensity: Math.min(60, Math.max(0, Number(parsed.warmthIntensity ?? 18))),
      brightness: Math.min(105, Math.max(75, Number(parsed.brightness ?? 100))),
      reducedMotion: typeof parsed.reducedMotion === 'boolean' ? parsed.reducedMotion : osReduced,
      largeText: Boolean(parsed.largeText),
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      breakIntervalMinutes: [0, 15, 25, 40].includes(Number(parsed.breakIntervalMinutes))
        ? Number(parsed.breakIntervalMinutes)
        : 0,
    };
  } catch {
    return { ...DEFAULT_COMFORT, reducedMotion: osReduced };
  }
}

export function ComfortProvider({ children }) {
  const [settings, setSettings] = useState(readInitialComfort);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [breakDue, setBreakDue] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }

    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    if (settings.theme === 'day') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', settings.theme);
    }

    if (settings.reducedMotion) {
      root.setAttribute('data-reduced-motion', 'true');
    } else {
      root.removeAttribute('data-reduced-motion');
    }

    if (settings.largeText) {
      root.setAttribute('data-text-scale', 'large');
    } else {
      root.removeAttribute('data-text-scale');
    }

    const alpha =
      settings.theme === 'warm'
        ? Math.min(0.24, (settings.warmthIntensity / 100) * 0.35 + 0.04)
        : settings.theme === 'day'
          ? (settings.warmthIntensity / 100) * 0.14
          : (settings.warmthIntensity / 100) * 0.1;
    root.style.setProperty('--tw-warmth-tint', `rgba(210, 146, 86, ${alpha.toFixed(3)})`);
    root.style.setProperty('--tw-brightness', `${(settings.brightness / 100).toFixed(2)}`);
  }, [settings]);

  useEffect(() => {
    if (!settings.breakIntervalMinutes || settings.breakIntervalMinutes <= 0) {
      return undefined;
    }
    const timerId = window.setInterval(() => {
      setBreakDue(true);
    }, settings.breakIntervalMinutes * 60 * 1000);
    return () => window.clearInterval(timerId);
  }, [settings.breakIntervalMinutes]);

  const updateSettings = useCallback((patch) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      if (!next.breakIntervalMinutes) {
        setBreakDue(false);
      }
      return next;
    });
  }, []);

  const resetDefaults = useCallback(() => {
    setSettings(DEFAULT_COMFORT);
    setBreakDue(false);
  }, []);

  const value = useMemo(
    () => ({
      settings,
      updateSettings,
      resetDefaults,
      drawerOpen,
      setDrawerOpen,
      breakDue,
      dismissBreakReminder: () => setBreakDue(false),
    }),
    [settings, updateSettings, resetDefaults, drawerOpen, breakDue]
  );

  return (
    <ComfortContext.Provider value={value}>
      {children}
      <div className="tw-comfort-overlay" aria-hidden="true" />
    </ComfortContext.Provider>
  );
}
