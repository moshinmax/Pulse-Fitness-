import React from 'react';
import { Play } from 'lucide-react';
import { usePulse } from '../context/PulseContext';
import { READINESS_CONFIG } from '../data/seedData';
import { ReadinessLevel } from '../types';

export function HomeDashboard() {
  const {
    state,
    macroTotals,
    readyMusclesCount,
    setReadiness,
    setActiveScreen,
  } = usePulse();

  const readinessInfo = READINESS_CONFIG[state.readiness];
  const activeSplit = state.workoutSplits[state.activeSplitId];
  const totalTargetSets = activeSplit.exercises.reduce((sum, ex) => sum + ex.sets.length, 0);

  // SVG macro ring math (r=42, circumference = 2 * pi * 42 = 263.89)
  const circumference = 263.89;
  const calRatio = Math.min(1, Math.max(0, macroTotals.calories / Math.max(1, state.macroTargets.calories)));
  const dashOffset = circumference * (1 - calRatio);

  const proteinPct = Math.min(100, Math.round((macroTotals.protein / Math.max(1, state.macroTargets.protein)) * 100));
  const carbsPct = Math.min(100, Math.round((macroTotals.carbs / Math.max(1, state.macroTargets.carbs)) * 100));
  const fatsPct = Math.min(100, Math.round((macroTotals.fats / Math.max(1, state.macroTargets.fats)) * 100));

  // Featured recovery chips synced from muscleRecovery state
  const chest = state.muscleRecovery.find((m) => m.id === 'chest');
  const triceps = state.muscleRecovery.find((m) => m.id === 'triceps');
  const quads = state.muscleRecovery.find((m) => m.id === 'quads');
  const lowerBack = state.muscleRecovery.find((m) => m.id === 'lower-back');

  const chestTriAvg = chest && triceps ? Math.round((chest.recoveryPct + triceps.recoveryPct) / 2) : 97;

  const statusColor = (pct: number) => {
    if (pct >= 85) return 'bg-primary';
    if (pct >= 55) return 'bg-warning';
    return 'bg-error';
  };

  const statusLabel = (pct: number) => {
    if (pct >= 85) return 'Fresh';
    if (pct >= 55) return `${pct}%`;
    return 'Fatigued';
  };

  // Sparkline points derived from state
  const sparklineCoords = '6,38 34,30 62,34 90,20 118,24 146,12 174,8';

  return (
    <>
      {/* Page Greeting & Status */}
      <div className="flex items-end justify-between gap-gutter-md">
        <div>
          <p className="font-label text-label-sm text-on-surface-variant">Good afternoon, Alex</p>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
            Today&apos;s Pulse
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setActiveScreen('recovery')}
          className="hidden sm:inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-surface-container border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-container-high transition-colors duration-100 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="w-2 h-2 rounded-full bg-primary" aria-hidden="true" />
          <span className="tabular-nums">{readyMusclesCount} Muscles Ready</span>
        </button>
      </div>

      {/* Bento Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {/* 1. Daily Readiness Slider */}
        <section className="lg:col-span-12 rounded-xl bg-surface-container border border-outline-variant p-gutter-xl flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="font-label text-label-sm text-on-surface-variant">
                Daily Readiness
              </span>
              <span className="px-gutter-sm py-gutter-xs rounded-full bg-primary-container text-on-primary-container font-label text-label-sm tabular-nums whitespace-nowrap">
                {readinessInfo.badge}
              </span>
            </div>
            <p className="font-body text-body-md text-on-surface text-pretty">
              {readinessInfo.recommendation}
            </p>
          </div>

          <div className="flex flex-col gap-gutter-sm sm:min-w-72 shrink-0">
            <div
              className="grid grid-cols-3 gap-gutter-xs bg-surface-container-low p-gutter-xs rounded-full border border-outline-variant"
              role="radiogroup"
              aria-label="Daily Readiness"
            >
              {([1, 2, 3] as ReadinessLevel[]).map((level) => {
                const active = state.readiness === level;
                return (
                  <button
                    key={level}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setReadiness(level)}
                    className={`px-gutter-sm py-gutter-sm rounded-full font-label text-label-sm whitespace-nowrap transition-colors duration-100 cursor-pointer ${
                      active
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {READINESS_CONFIG[level].label}
                  </button>
                );
              })}
            </div>
            <input
              type="range"
              min={1}
              max={3}
              step={1}
              value={state.readiness}
              onChange={(e) => setReadiness(Number(e.target.value) as ReadinessLevel)}
              aria-label="Daily readiness level"
              className="pulse-slider w-full cursor-pointer"
            />
          </div>
        </section>

        {/* 2. Today's Workout Hero Card */}
        <article className="lg:col-span-7 rounded-xl bg-surface-container border border-outline-variant p-gutter-xl flex flex-col justify-between gap-gutter-xl">
          <div className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="px-gutter-md py-gutter-xs rounded-full bg-surface-container-high border border-outline-variant font-label text-label-sm text-on-surface-variant whitespace-nowrap">
                Today&apos;s Split
              </span>
              <span className="font-mono text-mono-sm text-primary tabular-nums whitespace-nowrap">
                Day {state.streakDays} · Cycle 2
              </span>
            </div>

            <div>
              <h2 className="font-display text-headline-lg text-on-surface text-balance">
                {activeSplit.title}
              </h2>
              <p className="font-body text-body-md text-on-surface-variant mt-gutter-xs">
                {activeSplit.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-gutter-md pt-gutter-sm">
              <div className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">Est. Time</span>
                <span className="font-mono text-mono-md text-on-surface tabular-nums">
                  {activeSplit.estMinutes} min
                </span>
              </div>
              <div className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">Exercises</span>
                <span className="font-mono text-mono-md text-on-surface tabular-nums">
                  {activeSplit.exercises.length}
                </span>
              </div>
              <div className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">Target Vol</span>
                <span className="font-mono text-mono-md text-on-surface tabular-nums">
                  {totalTargetSets} sets
                </span>
              </div>
            </div>
          </div>

          <footer className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-md">
            <button
              type="button"
              onClick={() => setActiveScreen('workout')}
              className="flex-1 inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-full bg-primary text-on-primary font-label text-label-lg hover:opacity-90 active:scale-[0.98] transition-all duration-100 ease-out cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
              <span>Start Session</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen('recovery')}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-md rounded-full bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container-highest transition-colors duration-100 whitespace-nowrap cursor-pointer"
            >
              <span>Body Map</span>
            </button>
          </footer>
        </article>

        {/* 3. Daily Macro Ring Card */}
        <article className="lg:col-span-5 rounded-xl bg-surface-container border border-outline-variant p-gutter-xl flex flex-col justify-between gap-gutter-lg">
          <header className="flex items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">Daily Macros</h2>
              <p className="font-body text-body-md text-on-surface-variant tabular-nums">
                Bulking target · {state.macroTargets.calories.toLocaleString()} kcal
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveScreen('nutrition')}
              className="font-label text-label-sm text-primary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Log meal
            </button>
          </header>

          <div className="flex items-center gap-gutter-xl">
            {/* SVG Radial Progress Ring */}
            <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90" aria-hidden="true">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                  className="text-surface-container-highest"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="text-primary transition-[stroke-dashoffset] duration-300 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-mono-md text-on-surface tabular-nums">
                  {macroTotals.calories.toLocaleString()}
                </span>
                <span className="font-label text-label-sm text-on-surface-variant">kcal</span>
              </div>
            </div>

            {/* Macro Breakdown */}
            <div className="flex-1 flex flex-col gap-gutter-md min-w-0">
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm text-on-surface-variant">Protein</span>
                  <span className="font-mono text-mono-sm text-on-surface tabular-nums whitespace-nowrap">
                    {macroTotals.protein} / {state.macroTargets.protein}g
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-[width] duration-200 ease-out"
                    style={{ width: `${proteinPct}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm text-on-surface-variant">Carbs</span>
                  <span className="font-mono text-mono-sm text-on-surface tabular-nums whitespace-nowrap">
                    {macroTotals.carbs} / {state.macroTargets.carbs}g
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                  <div
                    className="h-full rounded-full bg-on-surface transition-[width] duration-200 ease-out"
                    style={{ width: `${carbsPct}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm text-on-surface-variant">Fats</span>
                  <span className="font-mono text-mono-sm text-on-surface tabular-nums whitespace-nowrap">
                    {macroTotals.fats} / {state.macroTargets.fats}g
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                  <div
                    className="h-full rounded-full bg-on-surface-variant transition-[width] duration-200 ease-out"
                    style={{ width: `${fatsPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* 4. Quick Recovery & Streak Card */}
        <button
          type="button"
          onClick={() => setActiveScreen('recovery')}
          className="lg:col-span-12 rounded-xl bg-surface-container border border-outline-variant p-gutter-xl flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-xl text-left hover:bg-surface-container-high transition-colors duration-100 ease-out cursor-pointer"
        >
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="font-headline text-headline-sm text-on-surface">
                Weekly Streak &amp; Recovery
              </span>
              <span className="font-mono text-mono-sm text-primary tabular-nums">
                {state.streakDays}d streak
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-surface-container-low border border-outline-variant font-label text-label-sm text-on-surface">
                <span className={`w-2 h-2 rounded-full ${statusColor(chestTriAvg)}`} aria-hidden="true" />
                <span>Chest &amp; Tri · {statusLabel(chestTriAvg)}</span>
              </span>
              <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-surface-container-low border border-outline-variant font-label text-label-sm text-on-surface">
                <span
                  className={`w-2 h-2 rounded-full ${statusColor(quads?.recoveryPct ?? 68)}`}
                  aria-hidden="true"
                />
                <span>Quads · {quads?.recoveryPct ?? 68}%</span>
              </span>
              <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-surface-container-low border border-outline-variant font-label text-label-sm text-on-surface">
                <span
                  className={`w-2 h-2 rounded-full ${statusColor(lowerBack?.recoveryPct ?? 38)}`}
                  aria-hidden="true"
                />
                <span>Lower Back · {statusLabel(lowerBack?.recoveryPct ?? 38)}</span>
              </span>
            </div>
          </div>

          {/* Mini Sparkline Chart */}
          <div className="flex items-center gap-gutter-lg shrink-0">
            <svg viewBox="0 0 180 48" className="w-44 h-12" aria-label="7-day training consistency sparkline">
              <polyline
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-primary"
                points={sparklineCoords}
              />
              <circle cx="174" cy="8" r="4" className="fill-primary" />
            </svg>
            <div className="flex flex-col items-end">
              <span className="font-mono text-mono-md text-on-surface tabular-nums whitespace-nowrap">
                {state.weeklySessionsDone} / {state.weeklySessionsTarget}
              </span>
              <span className="font-label text-label-sm text-on-surface-variant">Sessions</span>
            </div>
          </div>
        </button>
      </div>
    </>
  );
}
