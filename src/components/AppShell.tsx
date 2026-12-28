import React from 'react';
import { Search, CheckCircle2 } from 'lucide-react';
import { usePulse } from '../context/PulseContext';
import { CommandModal, NAV_ITEMS } from './CommandModal';

const SCREEN_TITLES: Record<string, string> = {
  home: 'Monday · Dec 28',
  workout: 'Active Session · Push / Pull / Legs',
  nutrition: 'Nutrition · Daily Macro Builder',
  progress: 'Progress · Strength & Volume',
  tools: 'Tools · Strength Calculators',
  recovery: 'Explorer · Muscle Recovery Map',
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const { state, activeScreen, setActiveScreen, setCommandOpen, toastMessage } = usePulse();

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-surface-container-low border-r border-outline-variant p-gutter-xl justify-between">
        <div className="flex flex-col gap-section">
          <button
            type="button"
            onClick={() => setActiveScreen('home')}
            className="flex items-center gap-gutter-sm text-left cursor-pointer"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-primary shrink-0" aria-hidden="true" />
            <span className="font-display text-headline-lg text-on-surface tracking-tight">
              PULSE
            </span>
          </button>

          <nav aria-label="Primary" className="flex flex-col gap-gutter-xs">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                activeScreen === item.id || (activeScreen === 'recovery' && item.id === 'home');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveScreen(item.id)}
                  className={`flex items-center gap-gutter-md px-gutter-lg py-gutter-md rounded-lg font-label text-label-lg whitespace-nowrap transition-colors duration-100 ease-out cursor-pointer ${
                    isActive
                      ? 'bg-surface-container-high text-primary'
                      : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={() => setActiveScreen('nutrition')}
          className="rounded-lg bg-surface-container border border-outline-variant p-gutter-md flex flex-col gap-gutter-xs text-left hover:bg-surface-container-high transition-colors duration-100 cursor-pointer"
        >
          <span className="font-label text-label-sm text-on-surface-variant">Phase · Week 6</span>
          <span className="font-mono text-mono-sm text-primary tabular-nums">
            {state.macroTargets.phaseLabel}
          </span>
        </button>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col pb-24 lg:pb-gutter-xl">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-sm border-b border-outline-variant px-page-margin lg:px-section py-gutter-md flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <button
              type="button"
              onClick={() => setActiveScreen('home')}
              className="flex items-center gap-gutter-sm lg:hidden cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-primary shrink-0" aria-hidden="true" />
              <span className="font-display text-headline-sm text-on-surface">PULSE</span>
            </button>
            <span className="hidden lg:inline font-label text-label-sm text-on-surface-variant truncate">
              {SCREEN_TITLES[activeScreen] || 'Monday · Dec 28'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Open command search"
            className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-full bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors duration-100 ease-out shrink-0 cursor-pointer"
          >
            <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-mono text-mono-sm tabular-nums whitespace-nowrap">Ctrl+K</span>
          </button>
        </header>

        {/* Active Screen */}
        <main className="px-page-margin lg:px-section pt-gutter-xl max-w-6xl w-full mx-auto flex flex-col gap-gutter-xl">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-surface-container-low border-t border-outline-variant px-gutter-sm py-gutter-sm"
      >
        <div className="grid grid-cols-5 gap-gutter-xs">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              activeScreen === item.id || (activeScreen === 'recovery' && item.id === 'home');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveScreen(item.id)}
                className={`flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs rounded-md transition-colors cursor-pointer ${
                  isActive ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span className="font-label text-label-sm">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Command Search Modal */}
      <CommandModal />

      {/* Toast feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 lg:bottom-6 right-4 lg:right-6 z-50 inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-lg bg-surface-container-high border border-primary/40 text-on-surface shadow-xl"
        >
          <CheckCircle2 className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
          <span className="font-label text-label-sm">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
