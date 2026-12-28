import React, { useMemo, useState } from 'react';
import { usePulse } from '../context/PulseContext';

const PLATES_KG = [
  { weight: 25, color: '#EF4444', h: 92 },
  { weight: 20, color: '#3B82F6', h: 86 },
  { weight: 15, color: '#F59E0B', h: 78 },
  { weight: 10, color: '#C8F560', h: 68 },
  { weight: 5, color: '#F4F4F5', h: 56 },
  { weight: 2.5, color: '#71717A', h: 46 },
  { weight: 1.25, color: '#52525B', h: 38 },
];

const PLATES_LB = [
  { weight: 45, color: '#3B82F6', h: 90 },
  { weight: 35, color: '#F59E0B', h: 82 },
  { weight: 25, color: '#C8F560', h: 74 },
  { weight: 10, color: '#F4F4F5', h: 60 },
  { weight: 5, color: '#71717A', h: 48 },
  { weight: 2.5, color: '#52525B', h: 40 },
];

export function UtilityTools() {
  const { state, setUnit } = usePulse();
  const unit = state.unit;

  // 1RM calculator inputs
  const [liftWeight, setLiftWeight] = useState(unit === 'kg' ? '85' : '185');
  const [liftReps, setLiftReps] = useState('6');

  // Plate calculator inputs
  const [targetLoad, setTargetLoad] = useState(unit === 'kg' ? '100' : '225');
  const [barWeight, setBarWeight] = useState(unit === 'kg' ? 20 : 45);

  const handleToggleUnit = (next: 'kg' | 'lb') => {
    if (next === unit) return;
    setUnit(next);
    if (next === 'lb') {
      setLiftWeight(String(Math.round((parseFloat(liftWeight) || 0) * 2.20462)));
      setTargetLoad(String(Math.round(((parseFloat(targetLoad) || 0) * 2.20462) / 5) * 5));
      setBarWeight(45);
    } else {
      setLiftWeight(String(Math.round(((parseFloat(liftWeight) || 0) / 2.20462) * 2) / 2));
      setTargetLoad(String(Math.round((parseFloat(targetLoad) || 0) / 2.20462 / 2.5) * 2.5));
      setBarWeight(20);
    }
  };

  // 1RM calculations
  const oneRmStats = useMemo(() => {
    const w = Math.max(0, parseFloat(liftWeight) || 0);
    const r = Math.max(1, Math.min(30, parseInt(liftReps, 10) || 1));
    if (r === 1) {
      return { epley: w, brzycki: w, lombardi: w, avg: w };
    }
    const epley = w * (1 + r / 30);
    const brzycki = w * (36 / (37 - Math.min(r, 36)));
    const lombardi = w * Math.pow(r, 0.1);
    const avg = (epley + brzycki + lombardi) / 3;
    return {
      epley: Math.round(epley * 10) / 10,
      brzycki: Math.round(brzycki * 10) / 10,
      lombardi: Math.round(lombardi * 10) / 10,
      avg: Math.round(avg * 10) / 10,
    };
  }, [liftWeight, liftReps]);

  // Barbell plate loader
  const plateBreakdown = useMemo(() => {
    const total = Math.max(0, parseFloat(targetLoad) || 0);
    let perSide = Math.max(0, (total - barWeight) / 2);
    const catalog = unit === 'kg' ? PLATES_KG : PLATES_LB;
    const plates: { weight: number; color: string; h: number }[] = [];
    const counts: { weight: number; count: number; color: string }[] = [];

    for (const p of catalog) {
      const count = Math.floor((perSide + 0.0001) / p.weight);
      if (count > 0) {
        counts.push({ weight: p.weight, count, color: p.color });
        for (let i = 0; i < count; i++) plates.push(p);
        perSide -= count * p.weight;
      }
    }
    const loadedPerSide = plates.reduce((s, p) => s + p.weight, 0);
    return {
      plates,
      counts,
      actualTotal: Math.round((barWeight + loadedPerSide * 2) * 100) / 100,
      remainder: Math.round(perSide * 2 * 100) / 100,
    };
  }, [targetLoad, barWeight, unit]);

  // Progressive Warm-Up generator
  const warmups = useMemo(() => {
    const working = Math.max(barWeight, parseFloat(targetLoad) || barWeight);
    const roundStep = unit === 'kg' ? 2.5 : 5;
    const roundLoad = (v: number) => Math.max(barWeight, Math.round(v / roundStep) * roundStep);
    return [
      { label: 'Set 1 (Bar)', weight: barWeight, reps: '10' },
      { label: 'Set 2 (50%)', weight: roundLoad(working * 0.5), reps: '6' },
      { label: 'Set 3 (70%)', weight: roundLoad(working * 0.7), reps: '4' },
      { label: 'Set 4 (85%)', weight: roundLoad(working * 0.85), reps: '2' },
      { label: 'Working Set', weight: working, reps: 'Top Set' },
    ];
  }, [targetLoad, barWeight, unit]);

  const pctRows = [100, 95, 90, 85, 80, 75, 70, 65, 60];

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
        <div>
          <p className="font-label text-label-sm text-on-surface-variant">
            Strength Calculators
          </p>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface">
            Utility Tools
          </h1>
        </div>

        <div className="inline-flex items-center gap-gutter-xs p-gutter-xs rounded-full bg-surface-container border border-outline-variant self-start sm:self-auto">
          {(['kg', 'lb'] as const).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => handleToggleUnit(u)}
              className={`px-gutter-lg py-gutter-xs rounded-full font-mono text-mono-sm uppercase transition-colors cursor-pointer ${
                unit === u
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {u}
            </button>
          ))}
        </div>
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {/* 1RM Calculator */}
        <section className="lg:col-span-6 rounded-xl bg-surface-container border border-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex items-start justify-between gap-gutter-sm">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">1RM Estimator</h2>
              <p className="font-body text-label-sm text-on-surface-variant">
                Averaged Epley, Brzycki &amp; Lombardi formulas
              </p>
            </div>
            <div className="text-right">
              <span className="font-mono text-mono-xl-mobile text-primary tabular-nums block">
                {oneRmStats.avg}
              </span>
              <span className="font-label text-label-sm text-on-surface-variant">
                est. max ({unit})
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">
                Weight Lifted ({unit})
              </span>
              <input
                type="number"
                step="0.5"
                min="0"
                value={liftWeight}
                onChange={(e) => setLiftWeight(e.target.value)}
                className="px-gutter-md py-gutter-sm rounded-lg bg-surface-container-low border border-outline-variant font-mono text-mono-md text-on-surface tabular-nums focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">Reps Performed</span>
              <input
                type="number"
                min="1"
                max="30"
                value={liftReps}
                onChange={(e) => setLiftReps(e.target.value)}
                className="px-gutter-md py-gutter-sm rounded-lg bg-surface-container-low border border-outline-variant font-mono text-mono-md text-on-surface tabular-nums focus:border-primary focus:outline-none"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-gutter-sm">
            <div className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md">
              <span className="font-label text-label-sm text-on-surface-variant block">Epley</span>
              <span className="font-mono text-mono-md text-on-surface tabular-nums">
                {oneRmStats.epley}
              </span>
            </div>
            <div className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md">
              <span className="font-label text-label-sm text-on-surface-variant block">Brzycki</span>
              <span className="font-mono text-mono-md text-on-surface tabular-nums">
                {oneRmStats.brzycki}
              </span>
            </div>
            <div className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md">
              <span className="font-label text-label-sm text-on-surface-variant block">Lombardi</span>
              <span className="font-mono text-mono-md text-on-surface tabular-nums">
                {oneRmStats.lombardi}
              </span>
            </div>
          </div>

          {/* Percentage Table */}
          <div className="grid grid-cols-3 gap-gutter-xs pt-gutter-sm border-t border-outline-variant">
            {pctRows.map((pct) => (
              <div
                key={pct}
                className="flex items-center justify-between px-gutter-md py-gutter-xs rounded-md bg-surface-container-low"
              >
                <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  {pct}%
                </span>
                <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                  {Math.round(oneRmStats.avg * (pct / 100))}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Barbell Plate Calculator */}
        <section className="lg:col-span-6 rounded-xl bg-surface-container border border-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">
              Barbell Plate Calculator
            </h2>
            <p className="font-body text-label-sm text-on-surface-variant">
              Visual sleeve load per side
            </p>
          </div>

          <div className="grid grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">
                Target Load ({unit})
              </span>
              <input
                type="number"
                step={unit === 'kg' ? '2.5' : '5'}
                min="0"
                value={targetLoad}
                onChange={(e) => setTargetLoad(e.target.value)}
                className="px-gutter-md py-gutter-sm rounded-lg bg-surface-container-low border border-outline-variant font-mono text-mono-md text-on-surface tabular-nums focus:border-primary focus:outline-none"
              />
            </label>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant">Bar Weight</span>
              <div className="grid grid-cols-2 gap-gutter-xs h-[42px]">
                {(unit === 'kg' ? [20, 15] : [45, 35]).map((bw) => (
                  <button
                    key={bw}
                    type="button"
                    onClick={() => setBarWeight(bw)}
                    className={`rounded-lg border font-mono text-mono-sm tabular-nums transition-colors cursor-pointer ${
                      barWeight === bw
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {bw} {unit}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Visual Barbell Sleeve */}
          <div className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-lg flex flex-col items-center gap-gutter-sm">
            <svg viewBox="0 0 360 120" className="w-full max-w-sm h-28" aria-label="Barbell sleeve diagram">
              {/* Bar shaft */}
              <rect x="0" y="54" width="360" height="12" rx="4" fill="#52525B" />
              {/* Collar */}
              <rect x="44" y="42" width="14" height="36" rx="3" fill="#A1A1AA" />
              {/* Loaded plates on sleeve */}
              {plateBreakdown.plates.slice(0, 10).map((plate, idx) => {
                const x = 62 + idx * 24;
                const y = (120 - plate.h) / 2;
                return (
                  <g key={`${plate.weight}-${idx}`}>
                    <rect
                      x={x}
                      y={y}
                      width="19"
                      height={plate.h}
                      rx="3"
                      fill={plate.color}
                      stroke="#0E0E10"
                      strokeWidth="1.5"
                    />
                  </g>
                );
              })}
            </svg>
            <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
              {plateBreakdown.counts.length === 0 ? (
                <span className="font-label text-label-sm text-on-surface-variant">
                  Empty bar ({barWeight} {unit})
                </span>
              ) : (
                plateBreakdown.counts.map((c) => (
                  <span
                    key={c.weight}
                    className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-surface-container border border-outline-variant font-mono text-mono-sm text-on-surface tabular-nums"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: c.color }}
                      aria-hidden="true"
                    />
                    {c.count} × {c.weight}
                  </span>
                ))
              )}
            </div>
            <span className="font-mono text-mono-sm text-primary tabular-nums">
              Actual load: {plateBreakdown.actualTotal} {unit}
              {plateBreakdown.remainder > 0.01 ? ` (Δ ${plateBreakdown.remainder} ${unit})` : ''}
            </span>
          </div>

          {/* Warm-up Ramp */}
          <div className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-outline-variant">
            <span className="font-label text-label-sm text-on-surface-variant">
              Warm-Up Ramp
            </span>
            <div className="grid grid-cols-5 gap-gutter-xs">
              {warmups.map((w) => (
                <div
                  key={w.label}
                  className="p-gutter-sm rounded-md bg-surface-container-low border border-outline-variant flex flex-col items-center text-center gap-0.5"
                >
                  <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                    {w.weight}
                  </span>
                  <span className="font-label text-[11px] text-on-surface-variant whitespace-nowrap">
                    × {w.reps}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
