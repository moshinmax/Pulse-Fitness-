export type ScreenId = 'home' | 'workout' | 'nutrition' | 'progress' | 'tools' | 'recovery';

export type ReadinessLevel = 1 | 2 | 3;

export interface ReadinessConfig {
  level: ReadinessLevel;
  label: string;
  badge: string;
  rpe: number;
  loadMultiplier: number;
  recommendation: string;
}

export interface SetLog {
  id: string;
  weight: number;
  reps: number;
  rpe: number;
  completed: boolean;
}

export interface ExerciseTemplate {
  id: string;
  name: string;
  muscleGroup: string;
  equipment: string;
  targetReps: string;
  restSeconds: number;
  sets: SetLog[];
}

export interface WorkoutSplit {
  id: 'push' | 'pull' | 'legs' | 'upper';
  title: string;
  subtitle: string;
  estMinutes: number;
  targetMuscles: string[];
  exercises: ExerciseTemplate[];
}

export interface CompletedSession {
  id: string;
  date: string;
  title: string;
  durationMinutes: number;
  setsCompleted: number;
  volumeKg: number;
  readinessRpe: number;
  topLift: string;
}

export type MealSlot = 'Breakfast' | 'Lunch' | 'Dinner' | 'Pre / Post Workout';

export interface LoggedFood {
  id: string;
  name: string;
  slot: MealSlot;
  serving: string;
  servingsCount: number;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

export interface FoodLibraryItem {
  id: string;
  name: string;
  defaultServing: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  category: string;
}

export interface MacroTargets {
  phaseLabel: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

export interface MuscleRecoveryItem {
  id: string;
  name: string;
  shortLabel: string;
  recoveryPct: number;
  lastTrained: string;
  hoursRemaining: number;
  region: 'front' | 'back' | 'both';
  tip: string;
  suggestedExercises: string[];
}

export interface StrengthDataPoint {
  date: string;
  value: number;
}

export interface LiftProgressSeries {
  id: string;
  name: string;
  unit: string;
  current1RM: number;
  delta4W: number;
  history: StrengthDataPoint[];
}

export interface WeeklyVolumeBar {
  label: string;
  volumeKg: number;
  sessions: number;
}

export interface PulseState {
  readiness: ReadinessLevel;
  activeSplitId: WorkoutSplit['id'];
  workoutSplits: Record<WorkoutSplit['id'], WorkoutSplit>;
  completedSessions: CompletedSession[];
  streakDays: number;
  weeklySessionsDone: number;
  weeklySessionsTarget: number;
  sparklinePoints: number[];
  loggedFoods: LoggedFood[];
  macroTargets: MacroTargets;
  muscleRecovery: MuscleRecoveryItem[];
  unit: 'kg' | 'lb';
}
