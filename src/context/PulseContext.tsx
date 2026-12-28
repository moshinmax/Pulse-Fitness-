import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_STATE, READINESS_CONFIG } from '../data/seedData';
import {
  LoggedFood,
  MacroTargets,
  PulseState,
  ReadinessLevel,
  ScreenId,
  SetLog,
  WorkoutSplit,
} from '../types';

const STORAGE_KEY = 'pulse_fitness_state_v1';

interface MacroTotals {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

interface PulseContextValue {
  state: PulseState;
  activeScreen: ScreenId;
  selectedMuscleId: string | null;
  commandOpen: boolean;
  setActiveScreen: (screen: ScreenId, options?: { muscleId?: string }) => void;
  setSelectedMuscleId: (id: string | null) => void;
  setCommandOpen: (open: boolean) => void;
  setReadiness: (level: ReadinessLevel) => void;
  setActiveSplit: (splitId: WorkoutSplit['id']) => void;
  toggleSetComplete: (splitId: WorkoutSplit['id'], exerciseId: string, setId: string) => void;
  updateSetField: (
    splitId: WorkoutSplit['id'],
    exerciseId: string,
    setId: string,
    field: 'weight' | 'reps' | 'rpe',
    value: number
  ) => void;
  addSet: (splitId: WorkoutSplit['id'], exerciseId: string) => void;
  removeSet: (splitId: WorkoutSplit['id'], exerciseId: string, setId: string) => void;
  finishWorkout: (splitId: WorkoutSplit['id'], elapsedMinutes: number) => void;
  addLoggedFood: (food: Omit<LoggedFood, 'id'>) => void;
  removeLoggedFood: (foodId: string) => void;
  updateFoodServings: (foodId: string, delta: number) => void;
  updateMacroTargets: (targets: MacroTargets) => void;
  updateMuscleRecovery: (muscleId: string, recoveryPct: number) => void;
  setUnit: (unit: 'kg' | 'lb') => void;
  macroTotals: MacroTotals;
  readyMusclesCount: number;
  toastMessage: string | null;
  showToast: (message: string) => void;
}

const PulseContext = createContext<PulseContextValue | null>(null);

function loadInitialState(): PulseState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<PulseState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.workoutSplits || !parsed.loggedFoods) {
      return INITIAL_STATE;
    }
    return { ...INITIAL_STATE, ...parsed };
  } catch {
    return INITIAL_STATE;
  }
}

export function PulseProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PulseState>(loadInitialState);
  const [activeScreen, setActiveScreenState] = useState<ScreenId>('home');
  const [selectedMuscleId, setSelectedMuscleId] = useState<string | null>('chest');
  const [commandOpen, setCommandOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const showToast = (message: string) => {
    setToastMessage(message);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const setActiveScreen = (screen: ScreenId, options?: { muscleId?: string }) => {
    setActiveScreenState(screen);
    if (options?.muscleId) {
      setSelectedMuscleId(options.muscleId);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const setReadiness = (level: ReadinessLevel) => {
    setState((prev) => ({ ...prev, readiness: level }));
  };

  const setActiveSplit = (splitId: WorkoutSplit['id']) => {
    setState((prev) => ({ ...prev, activeSplitId: splitId }));
  };

  const toggleSetComplete = (splitId: WorkoutSplit['id'], exerciseId: string, setId: string) => {
    setState((prev) => {
      const split = prev.workoutSplits[splitId];
      const exercises = split.exercises.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s) => (s.id === setId ? { ...s, completed: !s.completed } : s)),
        };
      });
      return {
        ...prev,
        workoutSplits: {
          ...prev.workoutSplits,
          [splitId]: { ...split, exercises },
        },
      };
    });
  };

  const updateSetField = (
    splitId: WorkoutSplit['id'],
    exerciseId: string,
    setId: string,
    field: 'weight' | 'reps' | 'rpe',
    value: number
  ) => {
    setState((prev) => {
      const split = prev.workoutSplits[splitId];
      const exercises = split.exercises.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s) =>
            s.id === setId ? { ...s, [field]: Number.isFinite(value) ? Math.max(0, value) : 0 } : s
          ),
        };
      });
      return {
        ...prev,
        workoutSplits: {
          ...prev.workoutSplits,
          [splitId]: { ...split, exercises },
        },
      };
    });
  };

  const addSet = (splitId: WorkoutSplit['id'], exerciseId: string) => {
    setState((prev) => {
      const split = prev.workoutSplits[splitId];
      const exercises = split.exercises.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        const last = ex.sets[ex.sets.length - 1];
        const newSet: SetLog = {
          id: `${exerciseId}-${Date.now()}`,
          weight: last ? last.weight : 20,
          reps: last ? last.reps : 10,
          rpe: last ? last.rpe : 8,
          completed: false,
        };
        return { ...ex, sets: [...ex.sets, newSet] };
      });
      return {
        ...prev,
        workoutSplits: {
          ...prev.workoutSplits,
          [splitId]: { ...split, exercises },
        },
      };
    });
  };

  const removeSet = (splitId: WorkoutSplit['id'], exerciseId: string, setId: string) => {
    setState((prev) => {
      const split = prev.workoutSplits[splitId];
      const exercises = split.exercises.map((ex) => {
        if (ex.id !== exerciseId || ex.sets.length <= 1) return ex;
        return { ...ex, sets: ex.sets.filter((s) => s.id !== setId) };
      });
      return {
        ...prev,
        workoutSplits: {
          ...prev.workoutSplits,
          [splitId]: { ...split, exercises },
        },
      };
    });
  };

  const finishWorkout = (splitId: WorkoutSplit['id'], elapsedMinutes: number) => {
    setState((prev) => {
      const split = prev.workoutSplits[splitId];
      const completedSets = split.exercises.flatMap((ex) =>
        ex.sets.filter((s) => s.completed).map((s) => ({ ex, s }))
      );
      const sourceSets =
        completedSets.length > 0
          ? completedSets
          : split.exercises.flatMap((ex) => ex.sets.slice(0, 1).map((s) => ({ ex, s })));
      const volumeKg = Math.round(sourceSets.reduce((acc, item) => acc + item.s.weight * item.s.reps, 0));
      const heaviest = sourceSets.reduce(
        (best, curr) => (curr.s.weight > best.s.weight ? curr : best),
        sourceSets[0]
      );
      const newSession = {
        id: `cs-${Date.now()}`,
        date: 'Dec 28',
        title: split.title,
        durationMinutes: Math.max(1, elapsedMinutes),
        setsCompleted: sourceSets.length,
        volumeKg,
        readinessRpe: READINESS_CONFIG[prev.readiness].rpe,
        topLift: `${heaviest.ex.name} ${heaviest.s.weight}×${heaviest.s.reps}`,
      };

      // Reset completion checkboxes on this split
      const resetExercises = split.exercises.map((ex) => ({
        ...ex,
        sets: ex.sets.map((s) => ({ ...s, completed: false })),
      }));

      // Update targeted muscles to fatigued state
      const updatedRecovery = prev.muscleRecovery.map((m) =>
        split.targetMuscles.includes(m.id)
          ? {
              ...m,
              recoveryPct: Math.max(32, Math.round(m.recoveryPct * 0.45)),
              lastTrained: 'Today',
              hoursRemaining: 40,
            }
          : m
      );

      return {
        ...prev,
        completedSessions: [newSession, ...prev.completedSessions],
        streakDays: prev.streakDays + 1,
        weeklySessionsDone: prev.weeklySessionsDone + 1,
        workoutSplits: {
          ...prev.workoutSplits,
          [splitId]: { ...split, exercises: resetExercises },
        },
        muscleRecovery: updatedRecovery,
      };
    });
    showToast('Session logged to Progress & Recovery.');
    setActiveScreen('progress');
  };

  const addLoggedFood = (food: Omit<LoggedFood, 'id'>) => {
    setState((prev) => ({
      ...prev,
      loggedFoods: [
        ...prev.loggedFoods,
        { ...food, id: `lf-${Date.now()}` },
      ],
    }));
    showToast(`Added ${food.name}`);
  };

  const removeLoggedFood = (foodId: string) => {
    setState((prev) => ({
      ...prev,
      loggedFoods: prev.loggedFoods.filter((f) => f.id !== foodId),
    }));
  };

  const updateFoodServings = (foodId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      loggedFoods: prev.loggedFoods
        .map((f) => {
          if (f.id !== foodId) return f;
          const nextCount = Math.max(0, Number((f.servingsCount + delta).toFixed(1)));
          if (nextCount === 0) return null;
          const ratio = nextCount / f.servingsCount;
          return {
            ...f,
            servingsCount: nextCount,
            calories: Math.round(f.calories * ratio),
            protein: Math.round(f.protein * ratio),
            carbs: Math.round(f.carbs * ratio),
            fats: Math.round(f.fats * ratio),
          };
        })
        .filter((item): item is LoggedFood => item !== null),
    }));
  };

  const updateMacroTargets = (targets: MacroTargets) => {
    setState((prev) => ({ ...prev, macroTargets: targets }));
    showToast('Daily macro targets updated.');
  };

  const updateMuscleRecovery = (muscleId: string, recoveryPct: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(recoveryPct)));
    setState((prev) => ({
      ...prev,
      muscleRecovery: prev.muscleRecovery.map((m) =>
        m.id === muscleId
          ? {
              ...m,
              recoveryPct: clamped,
              hoursRemaining: clamped >= 85 ? 0 : Math.round(((100 - clamped) / 100) * 56),
            }
          : m
      ),
    }));
  };

  const setUnit = (unit: 'kg' | 'lb') => {
    setState((prev) => ({ ...prev, unit }));
  };

  const macroTotals = useMemo<MacroTotals>(() => {
    return state.loggedFoods.reduce(
      (acc, f) => ({
        calories: acc.calories + f.calories,
        protein: acc.protein + f.protein,
        carbs: acc.carbs + f.carbs,
        fats: acc.fats + f.fats,
      }),
      { calories: 0, protein: 0, carbs: 0, fats: 0 }
    );
  }, [state.loggedFoods]);

  const readyMusclesCount = useMemo(() => {
    return state.muscleRecovery.filter((m) => m.recoveryPct >= 90).length;
  }, [state.muscleRecovery]);

  return (
    <PulseContext.Provider
      value={{
        state,
        activeScreen,
        selectedMuscleId,
        commandOpen,
        setActiveScreen,
        setSelectedMuscleId,
        setCommandOpen,
        setReadiness,
        setActiveSplit,
        toggleSetComplete,
        updateSetField,
        addSet,
        removeSet,
        finishWorkout,
        addLoggedFood,
        removeLoggedFood,
        updateFoodServings,
        updateMacroTargets,
        updateMuscleRecovery,
        setUnit,
        macroTotals,
        readyMusclesCount,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </PulseContext.Provider>
  );
}

export function usePulse() {
  const ctx = useContext(PulseContext);
  if (!ctx) throw new Error('usePulse must be used within PulseProvider');
  return ctx;
}
