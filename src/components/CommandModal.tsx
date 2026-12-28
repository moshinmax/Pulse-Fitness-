import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Calculator,
  ChevronRight,
  Dumbbell,
  Home,
  Search,
  TrendingUp,
  Utensils,
} from 'lucide-react';
import { usePulse } from '../context/PulseContext';
import { FOOD_LIBRARY } from '../data/seedData';
import { ScreenId, WorkoutSplit } from '../types';

interface CommandItem {
  id: string;
  label: string;
  category: string;
  sublabel?: string;
  icon: React.ReactNode;
  action: () => void;
}

export function CommandModal() {
  const {
    state,
    commandOpen,
    setCommandOpen,
    setActiveScreen,
    setActiveSplit,
    addLoggedFood,
  } = usePulse();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleGlobalKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen(!commandOpen);
      } else if (e.key === 'Escape' && commandOpen) {
        setCommandOpen(false);
      }
    };
    document.addEventListener('keydown', handleGlobalKey);
    return () => document.removeEventListener('keydown', handleGlobalKey);
  }, [commandOpen, setCommandOpen]);

  useEffect(() => {
    if (commandOpen) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [commandOpen]);

  const allItems = useMemo<CommandItem[]>(() => {
    const close = (fn: () => void) => () => {
      fn();
      setCommandOpen(false);
    };

    const primary: CommandItem[] = [
      {
        id: 'go-workout',
        label: `Start ${state.workoutSplits[state.activeSplitId].title} Session`,
        category: 'Workout',
        sublabel: `${state.workoutSplits[state.activeSplitId].exercises.length} exercises`,
        icon: <Dumbbell className="w-4 h-4 text-primary" />,
        action: close(() => setActiveScreen('workout')),
      },
      {
        id: 'go-recovery',
        label: 'Muscle Recovery Map',
        category: 'Explorer',
        sublabel: 'Interactive body map & soreness',
        icon: <Activity className="w-4 h-4 text-on-surface-variant" />,
        action: close(() => setActiveScreen('recovery')),
      },
      {
        id: 'go-nutrition',
        label: 'Visual Meal & Macro Builder',
        category: 'Nutrition',
        sublabel: `${state.macroTargets.calories.toLocaleString()} kcal target`,
        icon: <Utensils className="w-4 h-4 text-on-surface-variant" />,
        action: close(() => setActiveScreen('nutrition')),
      },
      {
        id: 'go-tools',
        label: '1RM & Plate Calculator',
        category: 'Tools',
        sublabel: 'Epley, Brzycki & barbell load',
        icon: <Calculator className="w-4 h-4 text-on-surface-variant" />,
        action: close(() => setActiveScreen('tools')),
      },
      {
        id: 'go-progress',
        label: 'Progress & Analytics',
        category: 'Analytics',
        sublabel: 'Strength curves & session log',
        icon: <TrendingUp className="w-4 h-4 text-on-surface-variant" />,
        action: close(() => setActiveScreen('progress')),
      },
      {
        id: 'go-home',
        label: 'Home Dashboard',
        category: 'Navigation',
        icon: <Home className="w-4 h-4 text-on-surface-variant" />,
        action: close(() => setActiveScreen('home')),
      },
    ];

    const splitItems: CommandItem[] = (Object.keys(state.workoutSplits) as WorkoutSplit['id'][])
      .filter((id) => id !== state.activeSplitId)
      .map((id) => ({
        id: `split-${id}`,
        label: `Switch to ${state.workoutSplits[id].title}`,
        category: 'Workout',
        sublabel: state.workoutSplits[id].subtitle,
        icon: <Dumbbell className="w-4 h-4 text-on-surface-variant" />,
        action: close(() => {
          setActiveSplit(id);
          setActiveScreen('workout');
        }),
      }));

    const muscleItems: CommandItem[] = state.muscleRecovery.map((m) => ({
      id: `muscle-${m.id}`,
      label: `${m.name} Recovery`,
      category: `${m.recoveryPct}%`,
      sublabel: m.lastTrained,
      icon: <Activity className="w-4 h-4 text-on-surface-variant" />,
      action: close(() => setActiveScreen('recovery', { muscleId: m.id })),
    }));

    const foodItems: CommandItem[] = FOOD_LIBRARY.slice(0, 5).map((f) => ({
      id: `food-${f.id}`,
      label: `Quick log: ${f.name}`,
      category: `${f.calories} kcal`,
      sublabel: `${f.protein}g P · ${f.carbs}g C · ${f.fats}g F`,
      icon: <Utensils className="w-4 h-4 text-on-surface-variant" />,
      action: close(() => {
        addLoggedFood({
          name: f.name,
          slot: 'Pre / Post Workout',
          serving: f.defaultServing,
          servingsCount: 1,
          calories: f.calories,
          protein: f.protein,
          carbs: f.carbs,
          fats: f.fats,
        });
        setActiveScreen('nutrition');
      }),
    }));

    return [...primary, ...splitItems, ...muscleItems, ...foodItems];
  }, [state, setActiveScreen, setActiveSplit, addLoggedFood, setCommandOpen]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 6);
    return allItems
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          (item.sublabel && item.sublabel.toLowerCase().includes(q))
      )
      .slice(0, 8);
  }, [allItems, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!commandOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      filtered[activeIndex].action();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-surface/80 backdrop-blur-sm flex items-start justify-center p-gutter-lg pt-20"
      onClick={(e) => {
        if (e.target === e.currentTarget) setCommandOpen(false);
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Command search"
    >
      <div className="w-full max-w-md rounded-xl bg-surface-container border border-outline p-gutter-lg flex flex-col gap-gutter-md shadow-2xl">
        <div className="flex items-center gap-gutter-sm border-b border-outline-variant pb-gutter-md">
          <Search className="w-5 h-5 text-on-surface-variant shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Jump to screen, exercise, or calculator..."
            className="flex-1 bg-transparent border-none text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:outline-none p-0"
          />
          <button
            type="button"
            onClick={() => setCommandOpen(false)}
            className="font-mono text-mono-sm text-on-surface-variant px-gutter-sm py-gutter-xs rounded-sm bg-surface-container-high hover:text-on-surface transition-colors cursor-pointer"
          >
            Esc
          </button>
        </div>

        <div className="flex flex-col gap-gutter-xs max-h-80 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="py-gutter-xl text-center text-on-surface-variant font-body text-body-md">
              No matching screens, muscles, or foods.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={item.action}
                  className={`w-full flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm rounded-md text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-surface-container-high text-on-surface'
                      : 'text-on-surface hover:bg-surface-container-high'
                  }`}
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    {item.icon}
                    <div className="min-w-0">
                      <div className="font-label text-label-lg truncate">{item.label}</div>
                      {item.sublabel && (
                        <div className="font-body text-label-sm text-on-surface-variant truncate">
                          {item.sublabel}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-gutter-xs shrink-0">
                    <span
                      className={`font-mono text-mono-sm tabular-nums ${
                        item.category === 'Workout' ? 'text-primary' : 'text-on-surface-variant'
                      }`}
                    >
                      {item.category}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-on-surface-variant" aria-hidden="true" />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export const NAV_ITEMS: { id: ScreenId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'workout', label: 'Workout', icon: Dumbbell },
  { id: 'nutrition', label: 'Nutrition', icon: Utensils },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
  { id: 'tools', label: 'Tools', icon: Calculator },
];
