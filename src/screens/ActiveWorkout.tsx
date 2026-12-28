import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
  Trash2,
} from 'lucide-react';
import { usePulse } from '../context/PulseContext';
import { READINESS_CONFIG } from '../data/seedData';
import { WorkoutSplit } from '../types';

function formatClock(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function ActiveWorkout() {
  const {
    state,
    setActiveSplit,
    toggleSetComplete,
    updateSetField,
    addSet,
    removeSet,
    finishWorkout,
  } = usePulse();

  const split = state.workoutSplits[state.activeSplitId];
  const readinessInfo = READINESS_CONFIG[state.readiness];

  // Live session stopwatch
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(true);

  // Rest countdown timer
  const [restRemaining, setRestRemaining] = useState<number | null>(null);
  const [restDefault, setRestDefault] = useState(90);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => setSessionSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    if (restRemaining === null || restRemaining <= 0) return;
    const id = window.setInterval(() => {
      setRestRemaining((prev) => {
        if (prev === null || prev <= 1) return 0;
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [restRemaining]);

  const stats = useMemo(() => {
    let totalSets = 0;
    let completedSets = 0;
    let volume = 0;
    for (const ex of split.exercises) {
      for (const s of ex.sets) {
        totalSets += 1;
        if (s.completed) {
          completedSets += 1;
          volume += s.weight * s.reps;
        }
      }
    }
    return { totalSets, completedSets, volume: Math.round(volume) };
  }, [split]);

  const splitKeys: WorkoutSplit['id'][] = ['push', 'pull', 'legs', 'upper'];

  const handleCheckSet = (exerciseId: string, setId: string, wasCompleted: boolean, restSec: number) => {
    toggleSetComplete(split.id, exerciseId, setId);
    if (!wasCompleted) {
      setRestDefault(restSec);
      setRestRemaining(restSec);
    }
  };

  const progressPct = stats.totalSets > 0 ? Math.round((stats.completedSets / stats.totalSets) * 100) : 0;

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
        <div>
          <p className="font-label text-label-sm text-on-surface-variant">
            Active Workout · {readinessInfo.badge}
          </p>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
            {split.title}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant mt-gutter-xs">
            {split.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          {/* Split Switcher */}
          <div className="inline-flex items-center gap-gutter-xs p-gutter-xs rounded-full bg-surface-container border border-outline-variant">
            {splitKeys.map((key) => {
              const active = state.activeSplitId === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveSplit(key)}
                  className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm capitalize transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {key}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => finishWorkout(split.id, Math.max(1, Math.round(sessionSeconds / 60)))}
            className="inline-flex items-center gap-gutter-sm px-gutter-xl py-gutter-sm rounded-full bg-primary text-on-primary font-label text-label-lg hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
          >
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>Finish Session</span>
          </button>
        </div>
      </div>

      {/* Live Telemetry Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <div className="rounded-xl bg-surface-container border border-outline-variant p-gutter-lg flex items-center justify-between gap-gutter-sm">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">Elapsed</span>
            <span className="font-mono text-mono-md text-on-surface tabular-nums">
              {formatClock(sessionSeconds)}
            </span>
          </div>
          <div className="flex items-center gap-gutter-xs">
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              aria-label={timerRunning ? 'Pause timer' : 'Resume timer'}
              className="w-8 h-8 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center text-on-surface hover:text-primary transition-colors cursor-pointer"
            >
              {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => setSessionSeconds(0)}
              aria-label="Reset timer"
              className="w-8 h-8 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-surface-container border border-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-on-surface-variant">Sets Done</span>
            <span className="font-mono text-mono-sm text-primary tabular-nums">{progressPct}%</span>
          </div>
          <span className="font-mono text-mono-md text-on-surface tabular-nums">
            {stats.completedSets} / {stats.totalSets}
          </span>
          <div className="h-1.5 rounded-full bg-surface-container-highest overflow-hidden mt-1">
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl bg-surface-container border border-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant">Logged Volume</span>
          <span className="font-mono text-mono-md text-on-surface tabular-nums">
            {stats.volume.toLocaleString()} kg
          </span>
        </div>

        <div className="rounded-xl bg-surface-container border border-outline-variant p-gutter-lg flex items-center justify-between gap-gutter-sm">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant flex items-center gap-1">
              <Timer className="w-3.5 h-3.5" aria-hidden="true" />
              Rest Timer
            </span>
            <span
              className={`font-mono text-mono-md tabular-nums ${
                restRemaining === 0
                  ? 'text-primary'
                  : restRemaining !== null
                  ? 'text-warning'
                  : 'text-on-surface-variant'
              }`}
            >
              {restRemaining === null
                ? formatClock(restDefault)
                : restRemaining === 0
                ? 'Ready'
                : formatClock(restRemaining)}
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              setRestRemaining((prev) => (prev && prev > 0 ? null : restDefault))
            }
            className="px-gutter-md py-gutter-xs rounded-full bg-surface-container-high border border-outline-variant font-label text-label-sm text-on-surface hover:bg-surface-container-highest transition-colors cursor-pointer"
          >
            {restRemaining && restRemaining > 0 ? 'Skip' : 'Start'}
          </button>
        </div>
      </section>

      {state.readiness === 1 && (
        <div className="rounded-xl bg-primary-container/50 border border-primary/30 px-gutter-lg py-gutter-md font-body text-body-md text-on-surface">
          Readiness is set to Low Energy — target loads shown below suggest a -10% tempo adjustment today.
        </div>
      )}

      {/* Exercises List */}
      <div className="flex flex-col gap-gutter-lg">
        {split.exercises.map((ex, exIdx) => {
          const completedInEx = ex.sets.filter((s) => s.completed).length;
          return (
            <section
              key={ex.id}
              className="rounded-xl bg-surface-container border border-outline-variant p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-md"
            >
              <div className="flex flex-wrap items-start justify-between gap-gutter-sm">
                <div>
                  <div className="flex items-center gap-gutter-sm">
                    <span className="font-mono text-mono-sm text-primary tabular-nums">
                      0{exIdx + 1}
                    </span>
                    <h2 className="font-headline text-headline-sm text-on-surface">{ex.name}</h2>
                  </div>
                  <p className="font-body text-label-sm text-on-surface-variant mt-gutter-xs">
                    {ex.muscleGroup} · {ex.equipment} · Target {ex.targetReps} reps ·{' '}
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" aria-hidden="true" />
                      {ex.restSeconds}s rest
                    </span>
                  </p>
                </div>
                <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  {completedInEx}/{ex.sets.length} sets
                </span>
              </div>

              {/* Sets Table */}
              <div className="overflow-x-auto">
                <div className="min-w-[460px] flex flex-col gap-gutter-xs">
                  <div className="grid grid-cols-[44px_1fr_1fr_84px_48px_40px] gap-gutter-sm px-gutter-sm pb-gutter-xs border-b border-outline-variant font-label text-label-sm text-on-surface-variant">
                    <span>Set</span>
                    <span>Weight (kg)</span>
                    <span>Reps</span>
                    <span>RPE</span>
                    <span className="text-center">Done</span>
                    <span />
                  </div>

                  {ex.sets.map((s, sIdx) => {
                    const adjustedHint =
                      state.readiness === 1 ? Math.round((s.weight * 0.9) / 2.5) * 2.5 : null;
                    return (
                      <div
                        key={s.id}
                        className={`grid grid-cols-[44px_1fr_1fr_84px_48px_40px] gap-gutter-sm items-center px-gutter-sm py-gutter-sm rounded-lg transition-colors ${
                          s.completed
                            ? 'bg-primary-container/35'
                            : 'bg-surface-container-low'
                        }`}
                      >
                        <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                          {sIdx + 1}
                        </span>

                        <div className="flex items-center gap-gutter-xs">
                          <input
                            type="number"
                            step="2.5"
                            min="0"
                            value={s.weight}
                            onChange={(e) =>
                              updateSetField(
                                split.id,
                                ex.id,
                                s.id,
                                'weight',
                                parseFloat(e.target.value)
                              )
                            }
                            aria-label={`${ex.name} set ${sIdx + 1} weight`}
                            className="w-24 px-gutter-sm py-gutter-xs rounded-sm bg-surface-container-high border border-outline-variant font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:outline-none"
                          />
                          {adjustedHint !== null && (
                            <span className="font-mono text-label-sm text-on-surface-variant tabular-nums hidden sm:inline">
                              →{adjustedHint}
                            </span>
                          )}
                        </div>

                        <input
                          type="number"
                          min="0"
                          value={s.reps}
                          onChange={(e) =>
                            updateSetField(
                              split.id,
                              ex.id,
                              s.id,
                              'reps',
                              parseInt(e.target.value, 10)
                            )
                          }
                          aria-label={`${ex.name} set ${sIdx + 1} reps`}
                          className="w-20 px-gutter-sm py-gutter-xs rounded-sm bg-surface-container-high border border-outline-variant font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:outline-none"
                        />

                        <input
                          type="number"
                          step="0.5"
                          min="5"
                          max="10"
                          value={s.rpe}
                          onChange={(e) =>
                            updateSetField(
                              split.id,
                              ex.id,
                              s.id,
                              'rpe',
                              parseFloat(e.target.value)
                            )
                          }
                          aria-label={`${ex.name} set ${sIdx + 1} RPE`}
                          className="w-16 px-gutter-sm py-gutter-xs rounded-sm bg-surface-container-high border border-outline-variant font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:outline-none"
                        />

                        <div className="flex justify-center">
                          <button
                            type="button"
                            onClick={() =>
                              handleCheckSet(ex.id, s.id, s.completed, ex.restSeconds)
                            }
                            aria-label={`Mark set ${sIdx + 1} ${s.completed ? 'incomplete' : 'complete'}`}
                            className={`w-8 h-8 rounded-md border flex items-center justify-center transition-colors cursor-pointer ${
                              s.completed
                                ? 'bg-primary border-primary text-on-primary'
                                : 'bg-surface-container-high border-outline text-on-surface-variant hover:border-primary'
                            }`}
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="button"
                            disabled={ex.sets.length <= 1}
                            onClick={() => removeSet(split.id, ex.id, s.id)}
                            aria-label={`Remove set ${sIdx + 1}`}
                            className="p-1.5 text-on-surface-variant hover:text-error disabled:opacity-30 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => addSet(split.id, ex.id)}
                className="self-start inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-surface-container-high border border-outline-variant font-label text-label-sm text-on-surface hover:bg-surface-container-highest transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Set</span>
              </button>
            </section>
          );
        })}
      </div>
    </div>
  );
}
