import { Eye, Moon, RotateCcw, Sun, Sunset, Volume2, VolumeX } from 'lucide-react';
import { useComfort } from '../context/useComfort';
import { DrawerPanel } from './ui';

export function ComfortButton({ compact = false }) {
  const { settings, setDrawerOpen } = useComfort();

  const Icon = settings.theme === 'night' ? Moon : settings.theme === 'warm' ? Sunset : Sun;
  const label =
    settings.theme === 'night' ? 'Night' : settings.theme === 'warm' ? 'Warm' : 'Day';

  return (
    <button
      type="button"
      onClick={() => setDrawerOpen(true)}
      aria-label="Open Wings Display Comfort settings"
      className="no-print inline-flex items-center gap-1.5 rounded-xl border border-sage-200 bg-white/90 px-3 py-1.5 text-xs font-medium text-ink hover:bg-sage-50 transition-colors cursor-pointer"
    >
      <Icon className="h-3.5 w-3.5 text-sage-600" />
      {!compact && <span className="hidden sm:inline">Display: {label}</span>}
    </button>
  );
}

export function ComfortDrawer() {
  const {
    settings,
    updateSettings,
    resetDefaults,
    drawerOpen,
    setDrawerOpen,
    breakDue,
    dismissBreakReminder,
  } = useComfort();

  return (
    <>
      {breakDue && (
        <div
          role="status"
          className="no-print fixed bottom-4 right-4 z-50 max-w-sm rounded-2xl bg-white border border-sage-300 p-4 shadow-xl space-y-2"
        >
          <p className="font-display text-sm font-semibold text-ink">Time for a gentle screen break</p>
          <p className="text-xs text-muted leading-relaxed">
            Look away from the screen for a moment, stretch, hydrate, and keep comfortable ambient lighting.
          </p>
          <button
            type="button"
            onClick={dismissBreakReminder}
            className="rounded-lg bg-sage-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sage-700 cursor-pointer"
          >
            Dismiss reminder
          </button>
        </div>
      )}

      <DrawerPanel
        isOpen={drawerOpen}
        title="Wings Comfort"
        subtitle="Application-level display, motion, and break preferences"
        onClose={() => setDrawerOpen(false)}
      >
        <div className="space-y-6">
          {/* Theme Mode */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Display Mode</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'day', label: 'Day', icon: Sun },
                { id: 'warm', label: 'Warm', icon: Sunset },
                { id: 'night', label: 'Night', icon: Moon },
              ].map(({ id, label, icon: Icon }) => {
                const active = settings.theme === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateSettings({ theme: id })}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border px-3 py-3 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'border-sage-600 bg-sage-100 text-ink'
                        : 'border-sage-200 bg-cream/40 text-muted hover:text-ink'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Warmth & Brightness */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="comfort-warmth" className="font-medium text-ink">
                  Warmth Tint
                </label>
                <span className="text-muted tabular-nums">{settings.warmthIntensity}%</span>
              </div>
              <input
                id="comfort-warmth"
                type="range"
                min={0}
                max={60}
                value={settings.warmthIntensity}
                onChange={(e) => updateSettings({ warmthIntensity: Number(e.target.value) })}
                className="w-full accent-sage-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="comfort-brightness" className="font-medium text-ink">
                  Visual Brightness
                </label>
                <span className="text-muted tabular-nums">{settings.brightness}%</span>
              </div>
              <input
                id="comfort-brightness"
                type="range"
                min={75}
                max={105}
                value={settings.brightness}
                onChange={(e) => updateSettings({ brightness: Number(e.target.value) })}
                className="w-full accent-sage-600"
              />
            </div>
          </div>

          {/* Accessibility & Sound Toggles */}
          <div className="space-y-3 border-t border-sage-100 pt-4">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <p className="text-sm font-medium text-ink">Reduced Motion</p>
                <p className="text-xs text-muted">Minimize transitions and floating animations</p>
              </div>
              <input
                type="checkbox"
                checked={settings.reducedMotion}
                onChange={(e) => updateSettings({ reducedMotion: e.target.checked })}
                className="h-4 w-4 accent-sage-600"
              />
            </label>

            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <p className="text-sm font-medium text-ink">Larger Text</p>
                <p className="text-xs text-muted">Increase reading scale across forms and cards</p>
              </div>
              <input
                type="checkbox"
                checked={settings.largeText}
                onChange={(e) => updateSettings({ largeText: e.target.checked })}
                className="h-4 w-4 accent-sage-600"
              />
            </label>

            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div className="flex items-center gap-2">
                {settings.soundEnabled ? (
                  <Volume2 className="h-4 w-4 text-sage-600" />
                ) : (
                  <VolumeX className="h-4 w-4 text-muted" />
                )}
                <div>
                  <p className="text-sm font-medium text-ink">Gentle Audio</p>
                  <p className="text-xs text-muted">Optional soft sound cues in play activities</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.soundEnabled}
                onChange={(e) => updateSettings({ soundEnabled: e.target.checked })}
                className="h-4 w-4 accent-sage-600"
              />
            </label>
          </div>

          {/* Break Reminder */}
          <div className="space-y-1.5 border-t border-sage-100 pt-4">
            <label htmlFor="comfort-breaks" className="block text-xs font-medium text-ink">
              Screen Break Reminder Interval
            </label>
            <select
              id="comfort-breaks"
              value={settings.breakIntervalMinutes}
              onChange={(e) => updateSettings({ breakIntervalMinutes: Number(e.target.value) })}
              className="w-full rounded-xl border border-sage-200 px-3 py-2 text-sm text-ink"
            >
              <option value={0}>Off</option>
              <option value={15}>Every 15 minutes</option>
              <option value={25}>Every 25 minutes</option>
              <option value={40}>Every 40 minutes</option>
            </select>
          </div>

          {/* Honest Notice */}
          <div className="rounded-xl bg-sage-50 border border-sage-200/80 p-3.5 text-xs text-muted leading-relaxed flex gap-2.5">
            <Eye className="h-4 w-4 text-sage-600 shrink-0 mt-0.5" />
            <p>
              Display Comfort provides application-level visual preferences stored locally in your browser—not
              device-wide hardware filtering or medically verified eye protection. We recommend regular breaks,
              comfortable room lighting, and limiting overall screen time.
            </p>
          </div>

          <button
            type="button"
            onClick={resetDefaults}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-sage-200 px-4 py-2 text-xs font-semibold text-ink hover:bg-sage-50 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to Defaults
          </button>
        </div>
      </DrawerPanel>
    </>
  );
}
