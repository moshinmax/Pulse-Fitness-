import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { usePulse } from '../context/PulseContext';

function recoveryColor(pct: number) {
  if (pct >= 85) return '#C8F560';
  if (pct >= 55) return '#F59E0B';
  return '#F87171';
}

function recoveryStatus(pct: number) {
  if (pct >= 85) return { label: 'Fresh', textClass: 'text-primary' };
  if (pct >= 55) return { label: 'Recovering', textClass: 'text-warning' };
  return { label: 'Fatigued', textClass: 'text-error' };
}

export function MuscleRecovery() {
  const {
    state,
    selectedMuscleId,
    setSelectedMuscleId,
    updateMuscleRecovery,
    setActiveScreen,
    setActiveSplit,
  } = usePulse();

  const selected =
    state.muscleRecovery.find((m) => m.id === selectedMuscleId) || state.muscleRecovery[0];

  const getFill = (id: string) => {
    const item = state.muscleRecovery.find((m) => m.id === id);
    return item ? recoveryColor(item.recoveryPct) : '#27272A';
  };

  const getOpacity = (id: string) => (selected.id === id ? 1 : 0.72);

  const strokeFor = (id: string) => (selected.id === id ? '#F4F4F5' : '#0E0E10');

  const status = recoveryStatus(selected.recoveryPct);

  const handleTrainNow = () => {
    if (['chest', 'triceps', 'shoulders'].includes(selected.id)) {
      setActiveSplit('push');
    } else if (['lats', 'biceps', 'lower-back'].includes(selected.id)) {
      setActiveSplit('pull');
    } else {
      setActiveSplit('legs');
    }
    setActiveScreen('workout');
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
        <div>
          <button
            type="button"
            onClick={() => setActiveScreen('home')}
            className="inline-flex items-center gap-1 font-label text-label-sm text-on-surface-variant hover:text-on-surface mb-gutter-xs cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </button>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface">
            Muscle Recovery Map
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-md font-label text-label-sm text-on-surface-variant">
          <span className="inline-flex items-center gap-gutter-xs">
            <span className="w-2.5 h-2.5 rounded-full bg-primary" aria-hidden="true" />
            Fresh (85%+)
          </span>
          <span className="inline-flex items-center gap-gutter-xs">
            <span className="w-2.5 h-2.5 rounded-full bg-warning" aria-hidden="true" />
            Recovering (55–84%)
          </span>
          <span className="inline-flex items-center gap-gutter-xs">
            <span className="w-2.5 h-2.5 rounded-full bg-error" aria-hidden="true" />
            Fatigued (&lt;55%)
          </span>
        </div>
      </div>

      {/* Main Split: Body Maps | Detail Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {/* Interactive Anatomical SVG Maps */}
        <section className="lg:col-span-7 rounded-xl bg-surface-container border border-outline-variant p-gutter-xl grid grid-cols-2 gap-gutter-lg items-center justify-items-center">
          {/* Front View */}
          <div className="flex flex-col items-center gap-gutter-sm w-full max-w-[200px]">
            <span className="font-label text-label-sm text-on-surface-variant">Anterior (Front)</span>
            <svg viewBox="0 0 180 340" className="w-full h-auto" role="img" aria-label="Anterior muscle map">
              {/* Head / Neck */}
              <circle cx="90" cy="30" r="20" fill="#27272A" />
              <rect x="81" y="48" width="18" height="16" rx="6" fill="#27272A" />
              {/* Shoulders */}
              <ellipse
                cx="50"
                cy="78"
                rx="16"
                ry="14"
                fill={getFill('shoulders')}
                fillOpacity={getOpacity('shoulders')}
                stroke={strokeFor('shoulders')}
                strokeWidth={selected.id === 'shoulders' ? 2.5 : 1.5}
                className="cursor-pointer transition-opacity"
                onClick={() => setSelectedMuscleId('shoulders')}
              />
              <ellipse
                cx="130"
                cy="78"
                rx="16"
                ry="14"
                fill={getFill('shoulders')}
                fillOpacity={getOpacity('shoulders')}
                stroke={strokeFor('shoulders')}
                strokeWidth={selected.id === 'shoulders' ? 2.5 : 1.5}
                className="cursor-pointer transition-opacity"
                onClick={() => setSelectedMuscleId('shoulders')}
              />
              {/* Chest */}
              <path
                d="M64 68 Q90 62 116 68 L114 102 Q90 108 66 102 Z"
                fill={getFill('chest')}
                fillOpacity={getOpacity('chest')}
                stroke={strokeFor('chest')}
                strokeWidth={selected.id === 'chest' ? 2.5 : 1.5}
                className="cursor-pointer transition-opacity"
                onClick={() => setSelectedMuscleId('chest')}
              />
              {/* Biceps */}
              <rect
                x="35"
                y="94"
                width="18"
                height="48"
                rx="9"
                fill={getFill('biceps')}
                fillOpacity={getOpacity('biceps')}
                stroke={strokeFor('biceps')}
                strokeWidth={selected.id === 'biceps' ? 2.5 : 1.5}
                className="cursor-pointer transition-opacity"
                onClick={() => setSelectedMuscleId('biceps')}
              />
              <rect
                x="127"
                y="94"
                width="18"
                height="48"
                rx="9"
                fill={getFill('biceps')}
                fillOpacity={getOpacity('biceps')}
                stroke={strokeFor('biceps')}
                strokeWidth={selected.id === 'biceps' ? 2.5 : 1.5}
                className="cursor-pointer transition-opacity"
                onClick={() => setSelectedMuscleId('biceps')}
              />
              {/* Forearms */}
              <rect x="28" y="146" width="15" height="46" rx="7" fill="#27272A" />
              <rect x="137" y="146" width="15" height="46" rx="7" fill="#27272A" />
              {/* Core */}
              <rect
                x="69"
                y="108"
                width="42"
                height="64"
                rx="10"
                fill={getFill('core')}
                fillOpacity={getOpacity('core')}
                stroke={strokeFor('core')}
                strokeWidth={selected.id === 'core' ? 2.5 : 1.5}
                className="cursor-pointer transition-opacity"
                onClick={() => setSelectedMuscleId('core')}
              />
              {/* Quads */}
              <rect
                x="60"
                y="178"
                width="26"
                height="78"
                rx="12"
                fill={getFill('quads')}
                fillOpacity={getOpacity('quads')}
                stroke={strokeFor('quads')}
                strokeWidth={selected.id === 'quads' ? 2.5 : 1.5}
                className="cursor-pointer transition-opacity"
                onClick={() => setSelectedMuscleId('quads')}
              />
              <rect
                x="94"
                y="178"
                width="26"
                height="78"
                rx="12"
                fill={getFill('quads')}
                fillOpacity={getOpacity('quads')}
                stroke={strokeFor('quads')}
                strokeWidth={selected.id === 'quads' ? 2.5 : 1.5}
                className="cursor-pointer transition-opacity"
                onClick={() => setSelectedMuscleId('quads')}
              />
              {/* Shins */}
              <rect x="64" y="262" width="20" height="60" rx="9" fill="#27272A" />
              <rect x="96" y="262" width="20" height="60" rx="9" fill="#27272A" />
            </svg>
          </div>

          {/* Back View */}
          <div className="flex flex-col items-center gap-gutter-sm w-full max-w-[200px]">
            <span className="font-label text-label-sm text-on-surface-variant">Posterior (Back)</span>
            <svg viewBox="0 0 180 340" className="w-full h-auto" role="img" aria-label="Posterior muscle map">
              {/* Head / Neck */}
              <circle cx="90" cy="30" r="20" fill="#27272A" />
              <rect x="81" y="48" width="18" height="16" rx="6" fill="#27272A" />
              {/* Shoulders */}
              <ellipse
                cx="50"
                cy="78"
                rx="16"
                ry="14"
                fill={getFill('shoulders')}
                fillOpacity={getOpacity('shoulders')}
                stroke={strokeFor('shoulders')}
                strokeWidth={selected.id === 'shoulders' ? 2.5 : 1.5}
                className="cursor-pointer transition-opacity"
                onClick={() => setSelectedMuscleId('shoulders')}
              />
              <ellipse
                cx="130"
                cy="78"
                rx="16"
                ry="14"
                fill={getFill('shoulders')}
                fillOpacity={getOpacity('shoulders')}
                stroke={strokeFor('shoulders')}
                strokeWidth={selected.id === 'shoulders' ? 2.5 : 1.5}
                className="cursor-pointer transition-opacity"
                onClick={() => setSelectedMuscleId('shoulders')}
              />
              {/* Lats / Upper Back */}
              <path
                d="M64 66 L116 66 L112 132 L68 132 Z"
                fill={getFill('lats')}
                fillOpacity={getOpacity('lats')}
                stroke={strokeFor('lats')}
                strokeWidth={selected.id === 'lats' ? 2.5 : 1.5}
                className="cursor-pointer transition-opacity"
                onClick={() => setSelectedMuscleId('lats')}
              />
              {/* Triceps */}
              <rect
                x="35"
                y="94"
                width="18"
                height="48"
                rx="9"
                fill={getFill('triceps')}
                fillOpacity={getOpacity('triceps')}
                stroke={strokeFor('triceps')}
                strokeWidth={selected.id === 'triceps' ? 2.5 : 1.5}
                className="cursor-pointer transition-opacity"
                onClick={() => setSelectedMuscleId('triceps')}
              />
              <rect
                x="127"
                y="94"
                width="18"
                height="48"
                rx="9"
                fill={getFill('triceps')}
                fillOpacity={getOpacity('triceps')}
                stroke={strokeFor('triceps')}
                strokeWidth={selected.id === 'triceps' ? 2.5 : 1.5}
                className="cursor-pointer transition-opacity"
                onClick={() => setSelectedMuscleId('triceps')}
              />
              {/* Forearms */}
              <rect x="28" y="146" width="15" height="46" rx="7" fill="#27272A" />
              <rect x="137" y="146" width="15" height="46" rx="7" fill="#27272A" />
              {/* Lower Back */}
              <rect
                x="69"
                y="134"
                width="42"
                height="34"
                rx="8"
                fill={getFill('lower-back')}
                fillOpacity={getOpacity('lower-back')}
                stroke={strokeFor('lower-back')}
                strokeWidth={selected.id === 'lower-back' ? 2.5 : 1.5}
                className="cursor-pointer transition-opacity"
                onClick={() => setSelectedMuscleId('lower-back')}
              />
              {/* Glutes */}
              <rect
                x="60"
                y="170"
                width="60"
                height="30"
                rx="14"
                fill={getFill('glutes')}
                fillOpacity={getOpacity('glutes')}
                stroke={strokeFor('glutes')}
                strokeWidth={selected.id === 'glutes' ? 2.5 : 1.5}
                className="cursor-pointer transition-opacity"
                onClick={() => setSelectedMuscleId('glutes')}
              />
              {/* Hamstrings */}
              <rect
                x="60"
                y="204"
                width="26"
                height="56"
                rx="11"
                fill={getFill('hamstrings')}
                fillOpacity={getOpacity('hamstrings')}
                stroke={strokeFor('hamstrings')}
                strokeWidth={selected.id === 'hamstrings' ? 2.5 : 1.5}
                className="cursor-pointer transition-opacity"
                onClick={() => setSelectedMuscleId('hamstrings')}
              />
              <rect
                x="94"
                y="204"
                width="26"
                height="56"
                rx="11"
                fill={getFill('hamstrings')}
                fillOpacity={getOpacity('hamstrings')}
                stroke={strokeFor('hamstrings')}
                strokeWidth={selected.id === 'hamstrings' ? 2.5 : 1.5}
                className="cursor-pointer transition-opacity"
                onClick={() => setSelectedMuscleId('hamstrings')}
              />
              {/* Calves */}
              <rect
                x="63"
                y="265"
                width="21"
                height="56"
                rx="10"
                fill={getFill('calves')}
                fillOpacity={getOpacity('calves')}
                stroke={strokeFor('calves')}
                strokeWidth={selected.id === 'calves' ? 2.5 : 1.5}
                className="cursor-pointer transition-opacity"
                onClick={() => setSelectedMuscleId('calves')}
              />
              <rect
                x="96"
                y="265"
                width="21"
                height="56"
                rx="10"
                fill={getFill('calves')}
                fillOpacity={getOpacity('calves')}
                stroke={strokeFor('calves')}
                strokeWidth={selected.id === 'calves' ? 2.5 : 1.5}
                className="cursor-pointer transition-opacity"
                onClick={() => setSelectedMuscleId('calves')}
              />
            </svg>
          </div>
        </section>

        {/* Inspector Panel */}
        <section className="lg:col-span-5 rounded-xl bg-surface-container border border-outline-variant p-gutter-xl flex flex-col justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-md">
            <div className="flex items-start justify-between gap-gutter-sm">
              <div>
                <span className={`font-label text-label-sm ${status.textClass}`}>
                  {status.label}
                </span>
                <h2 className="font-display text-headline-lg text-on-surface mt-0.5">
                  {selected.name}
                </h2>
              </div>
              <span className="font-mono text-mono-xl-mobile text-on-surface tabular-nums">
                {selected.recoveryPct}%
              </span>
            </div>

            <div className="grid grid-cols-2 gap-gutter-md">
              <div className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md">
                <span className="font-label text-label-sm text-on-surface-variant block">
                  Last Trained
                </span>
                <span className="font-mono text-mono-md text-on-surface">
                  {selected.lastTrained}
                </span>
              </div>
              <div className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md">
                <span className="font-label text-label-sm text-on-surface-variant block">
                  Full Recovery
                </span>
                <span className="font-mono text-mono-md text-on-surface tabular-nums">
                  {selected.hoursRemaining === 0 ? 'Ready now' : `${selected.hoursRemaining}h`}
                </span>
              </div>
            </div>

            <p className="font-body text-body-md text-on-surface-variant">{selected.tip}</p>

            {/* Manual adjustment slider */}
            <div className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-outline-variant">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Adjust Soreness / Readiness
                </span>
                <span className="font-mono text-mono-sm text-primary tabular-nums">
                  {selected.recoveryPct}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={2}
                value={selected.recoveryPct}
                onChange={(e) => updateMuscleRecovery(selected.id, Number(e.target.value))}
                aria-label={`Adjust recovery percentage for ${selected.name}`}
                className="pulse-slider w-full cursor-pointer"
              />
            </div>

            {/* Suggested exercises */}
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">
                Recommended Focus
              </span>
              <div className="flex flex-wrap gap-gutter-xs">
                {selected.suggestedExercises.map((ex) => (
                  <span
                    key={ex}
                    className="px-gutter-md py-gutter-xs rounded-full bg-surface-container-low border border-outline-variant font-label text-label-sm text-on-surface"
                  >
                    {ex}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleTrainNow}
            className="w-full py-gutter-md px-gutter-xl rounded-full bg-primary text-on-primary font-label text-label-lg hover:opacity-90 transition-opacity cursor-pointer"
          >
            Open Matching Workout Split
          </button>
        </section>
      </div>

      {/* All Muscle Groups List */}
      <section className="rounded-xl bg-surface-container border border-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
        <h3 className="font-headline text-headline-sm text-on-surface">All Muscle Groups</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
          {state.muscleRecovery.map((m) => {
            const st = recoveryStatus(m.recoveryPct);
            const active = selected.id === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMuscleId(m.id)}
                className={`p-gutter-md rounded-lg border text-left flex flex-col gap-gutter-xs transition-colors cursor-pointer ${
                  active
                    ? 'bg-surface-container-high border-primary'
                    : 'bg-surface-container-low border-outline-variant hover:bg-surface-container-high'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-lg text-on-surface">{m.name}</span>
                  <span className={`font-mono text-mono-sm tabular-nums ${st.textClass}`}>
                    {m.recoveryPct}%
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                  <div
                    className="h-full rounded-full transition-[width] duration-200"
                    style={{
                      width: `${m.recoveryPct}%`,
                      backgroundColor: recoveryColor(m.recoveryPct),
                    }}
                  />
                </div>
                <span className="font-body text-label-sm text-on-surface-variant">
                  {st.label} · {m.lastTrained}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
