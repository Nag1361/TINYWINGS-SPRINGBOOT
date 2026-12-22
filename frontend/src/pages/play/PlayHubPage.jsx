import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Baby, BookOpen, Lock, Sliders, Sparkles } from 'lucide-react';
import PlayShell from '../../components/PlayShell';
import { AnimatedCard, StaggerContainer, StaggerItem } from '../../components/motion';
import { OFFLINE_PLAY_IDEAS, PLAY_CATALOG } from '../../utils/playConfig';

export default function PlayHubPage() {
  const navigate = useNavigate();
  const [showControls, setShowControls] = useState(false);

  return (
    <PlayShell onNavigateParent={() => navigate('/dashboard')}>
      {({ baby, ageMonths, stage, difficulty, playSettings, updateBabyPlaySettings, triggerBreakPause }) => {
        const canAccessGames =
          Boolean(baby) && playSettings.enabled &&
          !stage.offlineFirst &&
          (!stage.parentGuided || playSettings.guidedUnder24Enabled);

        return (
          <div className="space-y-6">
            {/* Hero Banner */}
            <section className="rounded-[2rem] bg-[#FFFCF7] border border-sage-200/80 p-6 sm:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="space-y-2 max-w-2xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-100 px-3 py-1 text-xs font-semibold text-sage-800">
                  <Baby className="h-3.5 w-3.5" />
                  {baby ? `${baby.name} · ${ageMonths ?? '?'} months` : 'Family Play Mode'} · {stage.label}
                </span>
                <h1 className="font-display text-3xl font-normal text-ink">
                  Calm play &amp; gentle discovery
                </h1>
                <p className="text-sm text-muted leading-relaxed">
                  {stage.subtitle}. General wellness guidance—not a clinical assessment. Difficulty:{' '}
                  <span className="font-semibold text-ink capitalize">{difficulty}</span>.
                </p>
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowControls((v) => !v)}
                  className="inline-flex items-center gap-2 rounded-xl border border-sage-200 bg-[#F8F3EA] px-4 py-2.5 text-xs font-semibold text-ink hover:bg-sage-100 cursor-pointer"
                >
                  <Sliders className="h-4 w-4 text-sage-700" />
                  Parent Play Controls
                </button>
              </div>
            </section>

            {/* Collapsible Parent Controls */}
            {showControls && (
              <section
                aria-label="Parent Play Controls"
                className="rounded-[1.5rem] bg-[#FFFCF7] border border-sage-200 p-5 sm:p-6 shadow-xs space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg text-ink">Parent Session Settings</h2>
                    <p className="text-xs text-muted">
                      Saved per child profile in this browser. No ads, no external store links inside play.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={triggerBreakPause}
                    className="rounded-xl border border-sage-200 px-3 py-1.5 text-xs font-semibold text-ink hover:bg-sage-50 cursor-pointer"
                  >
                    Trigger Offline Break Now
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  <label className="flex items-center justify-between gap-2 rounded-xl border border-sage-200 bg-[#F8F3EA]/60 p-3 cursor-pointer">
                    <span className="font-medium text-ink">Wings Play Active</span>
                    <input
                      type="checkbox"
                      checked={playSettings.enabled}
                      onChange={(e) => updateBabyPlaySettings({ enabled: e.target.checked })}
                      className="h-4 w-4 accent-sage-600"
                    />
                  </label>

                  {stage.parentGuided && (
                    <label className="flex items-center justify-between gap-2 rounded-xl border border-sage-200 bg-[#E1DDEB]/45 p-3 cursor-pointer">
                      <span className="font-medium text-ink">Unlock Guided Co-Play (18–24m)</span>
                      <input
                        type="checkbox"
                        checked={playSettings.guidedUnder24Enabled}
                        onChange={(e) =>
                          updateBabyPlaySettings({ guidedUnder24Enabled: e.target.checked })
                        }
                        className="h-4 w-4 accent-sage-600"
                      />
                    </label>
                  )}

                  <div className="rounded-xl border border-sage-200 bg-[#F8F3EA]/60 p-3">
                    <label htmlFor="play-timer-select" className="block font-medium text-ink mb-1">
                      Session Timer Limit
                    </label>
                    <select
                      id="play-timer-select"
                      value={playSettings.sessionMinutes}
                      onChange={(e) =>
                        updateBabyPlaySettings({ sessionMinutes: Number(e.target.value) })
                      }
                      className="w-full rounded-lg border border-sage-200 bg-white px-2.5 py-1.5 text-ink"
                    >
                      <option value={5}>5 minutes</option>
                      <option value={10}>10 minutes</option>
                      <option value={15}>15 minutes</option>
                      <option value={20}>20 minutes</option>
                    </select>
                  </div>

                  <div className="rounded-xl border border-sage-200 bg-[#F8F3EA]/60 p-3">
                    <label htmlFor="play-difficulty-select" className="block font-medium text-ink mb-1">
                      Challenge Level
                    </label>
                    <select
                      id="play-difficulty-select"
                      value={playSettings.difficulty}
                      onChange={(e) => updateBabyPlaySettings({ difficulty: e.target.value })}
                      className="w-full rounded-lg border border-sage-200 bg-white px-2.5 py-1.5 text-ink"
                    >
                      <option value="auto">Auto (Age-Recommended)</option>
                      <option value="gentle">Gentle</option>
                      <option value="standard">Standard</option>
                      <option value="challenge">Challenge</option>
                    </select>
                  </div>
                </div>
              </section>
            )}

            {/* Under 18 Months: Offline-First Caregiver Play Guidance */}
            {stage.offlineFirst && (
              <section className="rounded-[2rem] bg-[#E1DDEB]/65 border border-sage-200 p-6 sm:p-8 space-y-5">
                <div className="flex items-start gap-3">
                  <span className="h-10 w-10 rounded-xl bg-[#FFFCF7] text-[#343B59] flex items-center justify-center shrink-0">
                    <BookOpen className="h-5 w-5" />
                  </span>
                  <div className="space-y-1">
                    <h2 className="font-display text-2xl text-ink">
                      Offline-First Sensory Play Ideas (Under 18 Months)
                    </h2>
                    <p className="text-sm text-[#28372F]/85 leading-relaxed">
                      Because {baby?.name || 'your baby'} is under 18 months, pediatric wellness norms
                      encourage screen-free, face-to-face caregiver interaction over solo digital games.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {OFFLINE_PLAY_IDEAS.map((idea) => (
                    <div
                      key={idea.id}
                      className="rounded-2xl bg-[#FFFCF7] border border-white p-5 space-y-1.5"
                    >
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-sage-700">
                        {idea.ageHint}
                      </span>
                      <h3 className="font-display text-lg text-ink">{idea.title}</h3>
                      <p className="text-xs text-muted leading-relaxed">{idea.prompt}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 18-24m Notice when parent toggle is off */}
            {stage.parentGuided && !playSettings.guidedUnder24Enabled && (
              <section className="rounded-2xl bg-[#FFFCF7] border border-sage-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="font-display text-lg text-ink">Parent-Guided Mode (Paused by Default)</p>
                  <p className="text-xs text-muted">
                    Digital co-play for 18–24 months starts turned off. Enable &quot;Unlock Guided Co-Play&quot; in
                    Parent Play Controls above whenever you want to play Colors or Shapes together.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => updateBabyPlaySettings({ guidedUnder24Enabled: true })}
                  className="rounded-xl bg-sage-700 px-4 py-2 text-xs font-semibold text-[#FFFCF7] hover:bg-sage-800 shrink-0 cursor-pointer"
                >
                  Enable Co-Play Together
                </button>
              </section>
            )}

            {/* Mini-Game Catalog */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl text-ink">Interactive Mini-Games</h2>
                <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                  <Sparkles className="h-3.5 w-3.5 text-[#C88F78]" />
                  8 educational activities
                </span>
              </div>

              <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {PLAY_CATALOG.map((game) => {
                  const stageAllows = stage.allowedGameIds.includes(game.id);
                  const unlocked = canAccessGames && stageAllows;

                  return (
                    <StaggerItem key={game.id}>
                      <AnimatedCard className="h-full">
                        {unlocked ? (
                          <Link
                            to={game.route}
                            className="h-full rounded-[1.5rem] bg-[#FFFCF7] border border-sage-200/90 hover:border-sage-400 p-5 flex flex-col justify-between gap-4 shadow-2xs transition-colors"
                          >
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span
                                  className={`rounded-full ${game.accent} px-2.5 py-0.5 text-[11px] font-semibold text-ink`}
                                >
                                  {game.ageTag}
                                </span>
                              </div>
                              <h3 className="font-display text-xl text-ink">{game.title}</h3>
                              <p className="text-xs text-muted leading-relaxed">{game.shortDesc}</p>
                            </div>
                            <span
                              className="inline-flex items-center justify-center rounded-xl py-2 text-xs font-semibold text-[#FFFCF7]"
                              style={{ backgroundColor: game.badgeColor }}
                            >
                              Play Calmly →
                            </span>
                          </Link>
                        ) : (
                          <div
                            aria-disabled="true"
                            className="h-full rounded-[1.5rem] bg-[#FFFCF7]/55 border border-sage-200/60 p-5 flex flex-col justify-between gap-4 opacity-75"
                          >
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="rounded-full bg-sage-100 px-2.5 py-0.5 text-[11px] font-semibold text-muted">
                                  {game.ageTag}
                                </span>
                                <Lock className="h-3.5 w-3.5 text-muted" />
                              </div>
                              <h3 className="font-display text-xl text-ink">{game.title}</h3>
                              <p className="text-xs text-muted leading-relaxed">{game.shortDesc}</p>
                            </div>
                            <span className="text-[11px] font-medium text-muted">
                              {stage.offlineFirst
                                ? 'Paused for under-18m offline focus'
                                : stage.parentGuided && !playSettings.guidedUnder24Enabled
                                  ? 'Enable Parent Co-Play to unlock'
                                  : 'Unlocks in next age stage'}
                            </span>
                          </div>
                        )}
                      </AnimatedCard>
                    </StaggerItem>
                  );
                })}
              </StaggerContainer>
            </section>
          </div>
        );
      }}
    </PlayShell>
  );
}
