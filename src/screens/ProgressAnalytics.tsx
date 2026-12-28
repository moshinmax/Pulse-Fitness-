import React, { useMemo, useState } from 'react';
import { usePulse } from '../context/PulseContext';
import { LIFT_PROGRESS_SERIES, WEEKLY_VOLUME_BARS } from '../data/seedData';

export function ProgressAnalytics() {
  const { state } = usePulse();
  const [selectedLiftId, setSelectedLiftId] = useState(LIFT_PROGRESS_SERIES[0].id);
  const [range, setRange] = useState<'4w' | '12w'>('12w');

  const selectedLift =
    LIFT_PROGRESS_SERIES.find((l) => l.id === selectedLiftId) || LIFT_PROGRESS_SERIES[0];

  const points = useMemo(() => {
    return range === '4w' ? selectedLift.history.slice(-4) : selectedLift.history;
  }, [selectedLift, range]);

  // SVG line chart dimensions
  const width = 620;
  const height = 220;
  const padX = 36;
  const padY = 24;
  const values = points.map((p) => p.value);
  const minVal = Math.floor((Math.min(...values) - 2) / 2) * 2;
  const maxVal = Math.ceil((Math.max(...values) + 2) / 2) * 2;
  const span = Math.max(1, maxVal - minVal);

  const coords = points.map((p, i) => {
    const x =
      points.length === 1
        ? width / 2
        : padX + (i / (points.length - 1)) * (width - padX * 2);
    const y = padY + (1 - (p.value - minVal) / span) * (height - padY * 2);
    return { ...p, x, y };
  });

  const polyline = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const areaPath =
    coords.length > 1
      ? `M ${coords[0].x},${height - padY} L ${coords.map((c) => `${c.x},${c.y}`).join(' L ')} L ${coords[coords.length - 1].x},${height - padY} Z`
      : '';

  const maxVolume = Math.max(...WEEKLY_VOLUME_BARS.map((b) => b.volumeKg));
  const totalLoggedVolume = state.completedSessions.reduce((sum, s) => sum + s.volumeKg, 0);

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
        <div>
          <p className="font-label text-label-sm text-on-surface-variant">
            Cycle 2 · {state.streakDays}d active streak
          </p>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface">
            Progress Analytics
          </h1>
        </div>

        <div className="inline-flex items-center gap-gutter-xs p-gutter-xs rounded-full bg-surface-container border border-outline-variant self-start sm:self-auto">
          {(['4w', '12w'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm uppercase transition-colors cursor-pointer ${
                range === r
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <div className="rounded-xl bg-surface-container border border-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant">Current Streak</span>
          <span className="font-mono text-mono-xl-mobile text-primary tabular-nums">
            {state.streakDays}d
          </span>
        </div>
        <div className="rounded-xl bg-surface-container border border-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant">Weekly Sessions</span>
          <span className="font-mono text-mono-xl-mobile text-on-surface tabular-nums">
            {state.weeklySessionsDone} / {state.weeklySessionsTarget}
          </span>
        </div>
        <div className="rounded-xl bg-surface-container border border-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant">Recent Volume</span>
          <span className="font-mono text-mono-xl-mobile text-on-surface tabular-nums">
            {(totalLoggedVolume / 1000).toFixed(1)}t
          </span>
        </div>
        <div className="rounded-xl bg-surface-container border border-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant">Est. Incline 1RM</span>
          <span className="font-mono text-mono-xl-mobile text-on-surface tabular-nums">
            102 kg
          </span>
        </div>
      </section>

      {/* Main Charts Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {/* Strength Curve */}
        <section className="lg:col-span-8 rounded-xl bg-surface-container border border-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">
                {selectedLift.name}
              </h2>
              <p className="font-mono text-mono-sm text-primary tabular-nums mt-0.5">
                {selectedLift.current1RM} {selectedLift.unit} est. 1RM · +{selectedLift.delta4W}{' '}
                {selectedLift.unit} in 4w
              </p>
            </div>
            <div className="flex flex-wrap gap-gutter-xs">
              {LIFT_PROGRESS_SERIES.map((lift) => {
                const active = lift.id === selectedLiftId;
                return (
                  <button
                    key={lift.id}
                    type="button"
                    onClick={() => setSelectedLiftId(lift.id)}
                    className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap transition-colors cursor-pointer ${
                      active
                        ? 'bg-primary-container text-on-primary-container border border-primary/40'
                        : 'bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {lift.id === 'incline'
                      ? 'Incline'
                      : lift.id === 'squat'
                      ? 'Squat'
                      : lift.id === 'rdl'
                      ? 'RDL'
                      : 'OHP'}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="w-full overflow-x-auto">
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto min-w-[420px]">
              {/* Grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = padY + t * (height - padY * 2);
                const val = Math.round(maxVal - t * span);
                return (
                  <g key={t}>
                    <line
                      x1={padX}
                      x2={width - padX}
                      y1={y}
                      y2={y}
                      stroke="#27272A"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={4}
                      y={y + 4}
                      fill="#A1A1AA"
                      fontSize="11"
                      fontFamily="Chivo Mono, monospace"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Area fill */}
              {areaPath && <path d={areaPath} fill="#C8F560" fillOpacity="0.1" />}

              {/* Line */}
              <polyline
                fill="none"
                stroke="#C8F560"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polyline}
              />

              {/* Points & Labels */}
              {coords.map((c) => (
                <g key={c.date}>
                  <circle cx={c.x} cy={c.y} r="5" fill="#0E0E10" stroke="#C8F560" strokeWidth="2.5" />
                  <text
                    x={c.x}
                    y={height - 4}
                    textAnchor="middle"
                    fill="#A1A1AA"
                    fontSize="11"
                    fontFamily="Chivo Mono, monospace"
                  >
                    {c.date}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </section>

        {/* Weekly Volume Bars */}
        <section className="lg:col-span-4 rounded-xl bg-surface-container border border-outline-variant p-gutter-xl flex flex-col justify-between gap-gutter-lg">
          <div>
            <h2 className="font-headline text-headline-sm text-on-surface">Weekly Volume</h2>
            <p className="font-body text-label-sm text-on-surface-variant">Total lifted (tonnes)</p>
          </div>

          <div className="flex items-end justify-between gap-gutter-sm h-48 pt-gutter-md">
            {WEEKLY_VOLUME_BARS.map((bar, idx) => {
              const pct = Math.max(12, Math.round((bar.volumeKg / maxVolume) * 100));
              const isLatest = idx === WEEKLY_VOLUME_BARS.length - 1;
              return (
                <div key={bar.label} className="flex-1 flex flex-col items-center gap-gutter-xs h-full justify-end">
                  <span className="font-mono text-label-sm text-on-surface-variant tabular-nums">
                    {(bar.volumeKg / 1000).toFixed(1)}
                  </span>
                  <div className="w-full flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-sm transition-all ${
                        isLatest ? 'bg-primary' : 'bg-surface-container-highest'
                      }`}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="font-mono text-mono-sm text-on-surface-variant">{bar.label}</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Recent Completed Sessions Ledger */}
      <section className="rounded-xl bg-surface-container border border-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
        <h2 className="font-headline text-headline-sm text-on-surface">Completed Sessions</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant font-label text-label-sm text-on-surface-variant">
                <th className="pb-gutter-sm font-medium">Date</th>
                <th className="pb-gutter-sm font-medium">Split</th>
                <th className="pb-gutter-sm font-medium">Top Lift</th>
                <th className="pb-gutter-sm font-medium text-right">Duration</th>
                <th className="pb-gutter-sm font-medium text-right">Sets</th>
                <th className="pb-gutter-sm font-medium text-right">Volume</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant font-body text-body-md">
              {state.completedSessions.map((s) => (
                <tr key={s.id} className="hover:bg-surface-container-low transition-colors">
                  <td className="py-gutter-md font-mono text-mono-sm text-on-surface-variant tabular-nums">
                    {s.date}
                  </td>
                  <td className="py-gutter-md font-label text-label-lg text-on-surface">
                    {s.title}
                  </td>
                  <td className="py-gutter-md font-mono text-mono-sm text-primary tabular-nums">
                    {s.topLift}
                  </td>
                  <td className="py-gutter-md font-mono text-mono-sm text-on-surface tabular-nums text-right">
                    {s.durationMinutes} min
                  </td>
                  <td className="py-gutter-md font-mono text-mono-sm text-on-surface tabular-nums text-right">
                    {s.setsCompleted}
                  </td>
                  <td className="py-gutter-md font-mono text-mono-sm text-on-surface tabular-nums text-right">
                    {s.volumeKg.toLocaleString()} kg
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
