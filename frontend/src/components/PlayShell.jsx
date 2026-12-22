import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Clock, Lock, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useBaby } from '../context/useBaby';
import { ComfortButton } from './ComfortButton';
import { FloatingButterflySvg, TinyWingsLogo } from './BrandMark';
import { PageTransition } from './motion';
import { ModalDialog } from './ui';
import {
  OFFLINE_PLAY_IDEAS,
  calculateAgeMonths,
  getAgeStage,
  loadPlaySettings,
  resolveDifficulty,
  savePlaySettings,
} from '../utils/playConfig';

function makeGatePrompt() {
  const a = 4 + Math.floor(Math.random() * 5);
  const b = 3 + Math.floor(Math.random() * 6);
  return { a, b, answer: a + b };
}

function formatTimerClock(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export default function PlayShell({
  title,
  showBackToHub = false,
  onNavigateParent,
  children,
}) {
  const { selectedBaby } = useBaby();
  const { pathname } = useLocation();
  const babyId = selectedBaby?.id || 'default';
  const [playSettings, setPlaySettings] = useState(() => loadPlaySettings(babyId));
  const [trackedBabyId, setTrackedBabyId] = useState(babyId);

  const ageMonths = calculateAgeMonths(selectedBaby?.dateOfBirth);
  const stage = getAgeStage(ageMonths);
  const difficulty = resolveDifficulty(stage, playSettings);
  const game = pathname.split('/').filter(Boolean).at(-1);
  const locked = showBackToHub && (!selectedBaby || !playSettings.enabled ||
    !stage.allowedGameIds.includes(game) || (stage.parentGuided && !playSettings.guidedUnder24Enabled));

  const [secondsLeft, setSecondsLeft] = useState(() => (playSettings.sessionMinutes || 15) * 60);
  const [sessionPaused, setSessionPaused] = useState(false);

  if (trackedBabyId !== babyId) {
    const reloaded = loadPlaySettings(babyId);
    setTrackedBabyId(babyId);
    setPlaySettings(reloaded);
    setSecondsLeft((reloaded.sessionMinutes || 15) * 60);
    setSessionPaused(false);
  }

  useEffect(() => {
    if (sessionPaused || !playSettings.enabled) return undefined;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setSessionPaused(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [sessionPaused, playSettings.enabled]);

  // Parent gate state
  const [gateOpen, setGateOpen] = useState(false);
  const [gateAction, setGateAction] = useState('exit'); // 'exit' | 'extend'
  const [gatePrompt, setGatePrompt] = useState(() => makeGatePrompt());
  const [gateInput, setGateInput] = useState('');
  const [gateError, setGateError] = useState('');

  function openGate(action) {
    setGateAction(action);
    setGatePrompt(makeGatePrompt());
    setGateInput('');
    setGateError('');
    setGateOpen(true);
  }

  function handleGateSubmit(e) {
    e.preventDefault();
    if (Number(gateInput.trim()) !== gatePrompt.answer) {
      setGateError('Please enter the matching sum to continue.');
      return;
    }
    setGateOpen(false);
    if (gateAction === 'extend') {
      setSecondsLeft(5 * 60);
      setSessionPaused(false);
    } else if (typeof onNavigateParent === 'function') {
      onNavigateParent();
    }
  }

  function updateBabyPlaySettings(patch) {
    setPlaySettings((prev) => {
      const next = { ...prev, ...patch };
      savePlaySettings(babyId, next);
      return next;
    });
    if (typeof patch.sessionMinutes === 'number') {
      setSecondsLeft(patch.sessionMinutes * 60);
      setSessionPaused(false);
    }
  }

  const breakIdea = OFFLINE_PLAY_IDEAS[secondsLeft % OFFLINE_PLAY_IDEAS.length];

  return (
    <div className="min-h-screen bg-[#F8F3EA] text-ink flex flex-col">
      {/* Strictly isolated child-safe top bar: zero store, PHI, or external links */}
      <header className="sticky top-0 z-30 border-b border-sage-200/80 bg-[#FFFCF7]/95 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {showBackToHub ? (
              <Link
                to="/play"
                className="inline-flex items-center gap-1.5 rounded-xl border border-sage-200 bg-[#F8F3EA] px-3 py-1.5 text-sm font-semibold text-ink hover:bg-sage-100 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Play Hub
              </Link>
            ) : (
              <div className="flex items-center gap-2.5">
                <TinyWingsLogo size={34} />
                <div>
                  <p className="font-display text-base font-medium leading-none text-ink">Wings Play</p>
                  <p className="text-[11px] text-muted mt-0.5 truncate">
                    {selectedBaby?.name ? `${selectedBaby.name} · ${stage.label}` : stage.label}
                  </p>
                </div>
              </div>
            )}
            {title && showBackToHub && (
              <h1 className="font-display text-lg font-medium text-ink truncate">{title}</h1>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span
              aria-label="Session timer remaining"
              className="inline-flex items-center gap-1.5 rounded-xl bg-sage-100 px-3 py-1.5 text-xs font-semibold text-sage-800 tabular-nums"
            >
              <Clock className="h-3.5 w-3.5" />
              {formatTimerClock(secondsLeft)}
            </span>

            <button
              type="button"
              onClick={() => updateBabyPlaySettings({ allowAudio: !playSettings.allowAudio })}
              aria-label={playSettings.allowAudio ? 'Mute play audio' : 'Enable play audio'}
              className="inline-flex items-center justify-center rounded-xl border border-sage-200 bg-[#FFFCF7] p-2 text-ink hover:bg-sage-50 cursor-pointer"
            >
              {playSettings.allowAudio ? (
                <Volume2 className="h-4 w-4 text-sage-700" />
              ) : (
                <VolumeX className="h-4 w-4 text-muted" />
              )}
            </button>

            <ComfortButton compact />

            <button
              type="button"
              onClick={() => openGate('exit')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#343B59] px-3 py-1.5 text-xs font-semibold text-[#FFFCF7] hover:opacity-90 cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" />
              Parent Exit
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 relative">
        {locked ? (
          <section className="p-6 bg-white rounded-2xl space-y-4">
            <h2 className="font-display text-xl">Check play settings</h2>
            <p>Choose an available activity from your family’s play area.</p>
            <Link className="underline" to="/play">Return to Play</Link>
          </section>
        ) : sessionPaused ? (
          <section
            aria-label="Offline play break pause"
            className="rounded-[2rem] bg-[#FFFCF7] border border-sage-200 p-8 sm:p-12 text-center shadow-sm max-w-2xl mx-auto space-y-5"
          >
            <FloatingButterflySvg size={54} className="mx-auto" />
            <div className="inline-flex items-center gap-1.5 rounded-full bg-sage-100 px-3 py-1 text-xs font-semibold text-sage-800">
              <Sparkles className="h-3.5 w-3.5" />
              Play Timer Complete
            </div>
            <h2 className="font-display text-3xl text-ink">Time for real-world play</h2>
            <p className="text-sm text-muted leading-relaxed">
              This gentle session timer helps balance screen moments with hands-on exploration.
            </p>
            <div className="rounded-2xl bg-[#F8F3EA] border border-sage-200/80 p-5 text-left space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-sage-700">
                Try Together Offline · {breakIdea.title}
              </p>
              <p className="text-sm text-ink leading-relaxed">{breakIdea.prompt}</p>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => openGate('extend')}
                className="rounded-xl border border-sage-300 bg-[#FFFCF7] px-4 py-2.5 text-xs font-semibold text-ink hover:bg-sage-50 cursor-pointer"
              >
                Parent: Add 5 Minutes
              </button>
              <button
                type="button"
                onClick={() => openGate('exit')}
                className="rounded-xl bg-[#343B59] px-5 py-2.5 text-xs font-semibold text-[#FFFCF7] hover:opacity-90 cursor-pointer"
              >
                Return to Parent Care
              </button>
            </div>
          </section>
        ) : (
          <PageTransition>
            {children({
              baby: selectedBaby,
              ageMonths,
              stage,
              difficulty,
              playSettings,
              updateBabyPlaySettings,
              triggerBreakPause: () => setSessionPaused(true),
            })}
          </PageTransition>
        )}
      </main>

      <ModalDialog
        isOpen={gateOpen}
        title={gateAction === 'extend' ? 'Parent Confirmation · Extend Session' : 'Return to Parent Mode'}
        subtitle="UI convenience gate to help keep young children in Wings Play"
        onClose={() => setGateOpen(false)}
      >
        <form onSubmit={handleGateSubmit} className="space-y-4">
          <p className="text-sm text-ink">
            Grown-ups, please solve:{' '}
            <strong className="font-display text-base">
              {gatePrompt.a} + {gatePrompt.b} = ?
            </strong>
          </p>
          <input
            type="number"
            inputMode="numeric"
            required
            autoFocus
            value={gateInput}
            onChange={(e) => {
              setGateInput(e.target.value);
              setGateError('');
            }}
            aria-label="Parent confirmation answer"
            placeholder="Enter sum"
            className="w-full rounded-xl border border-sage-200 px-3.5 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-sage-400"
          />
          {gateError && <p className="text-xs text-red-600">{gateError}</p>}
          <p className="text-[11px] text-muted leading-relaxed">
            Note: This prompt is a simple child-interface boundary for convenience rather than account
            security.
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setGateOpen(false)}
              className="rounded-xl border border-sage-200 px-4 py-2 text-xs font-semibold text-ink cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#343B59] px-4 py-2 text-xs font-semibold text-[#FFFCF7] cursor-pointer"
            >
              Confirm
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
