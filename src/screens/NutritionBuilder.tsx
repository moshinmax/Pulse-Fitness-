import React, { useMemo, useState } from 'react';
import { Minus, Plus, Search, SlidersHorizontal, Trash2 } from 'lucide-react';
import { usePulse } from '../context/PulseContext';
import { FOOD_LIBRARY } from '../data/seedData';
import { MealSlot } from '../types';

const MEAL_SLOTS: MealSlot[] = ['Breakfast', 'Lunch', 'Dinner', 'Pre / Post Workout'];

export function NutritionBuilder() {
  const {
    state,
    macroTotals,
    addLoggedFood,
    removeLoggedFood,
    updateFoodServings,
    updateMacroTargets,
  } = usePulse();

  const [activeSlot, setActiveSlot] = useState<MealSlot>('Pre / Post Workout');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingTargets, setEditingTargets] = useState(false);

  // Target draft form
  const [draftCalories, setDraftCalories] = useState(String(state.macroTargets.calories));
  const [draftProtein, setDraftProtein] = useState(String(state.macroTargets.protein));
  const [draftCarbs, setDraftCarbs] = useState(String(state.macroTargets.carbs));
  const [draftFats, setDraftFats] = useState(String(state.macroTargets.fats));
  const [draftPhase, setDraftPhase] = useState(state.macroTargets.phaseLabel);

  // Custom food form
  const [customName, setCustomName] = useState('');
  const [customProtein, setCustomProtein] = useState('30');
  const [customCarbs, setCustomCarbs] = useState('45');
  const [customFats, setCustomFats] = useState('10');

  const remainingCalories = state.macroTargets.calories - macroTotals.calories;
  const circumference = 263.89;
  const calRatio = Math.min(1, Math.max(0, macroTotals.calories / Math.max(1, state.macroTargets.calories)));
  const dashOffset = circumference * (1 - calRatio);

  const filteredLibrary = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return FOOD_LIBRARY;
    return FOOD_LIBRARY.filter(
      (f) => f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleSaveTargets = (e: React.FormEvent) => {
    e.preventDefault();
    updateMacroTargets({
      phaseLabel: draftPhase.trim() || 'Lean Bulk +300 kcal',
      calories: Math.max(1000, parseInt(draftCalories, 10) || 3150),
      protein: Math.max(40, parseInt(draftProtein, 10) || 195),
      carbs: Math.max(40, parseInt(draftCarbs, 10) || 370),
      fats: Math.max(20, parseInt(draftFats, 10) || 85),
    });
    setEditingTargets(false);
  };

  const handleAddCustomFood = (e: React.FormEvent) => {
    e.preventDefault();
    const name = customName.trim();
    if (!name) return;
    const p = Math.max(0, parseInt(customProtein, 10) || 0);
    const c = Math.max(0, parseInt(customCarbs, 10) || 0);
    const f = Math.max(0, parseInt(customFats, 10) || 0);
    const kcal = p * 4 + c * 4 + f * 9;
    addLoggedFood({
      name,
      slot: activeSlot,
      serving: '1 custom serving',
      servingsCount: 1,
      calories: kcal,
      protein: p,
      carbs: c,
      fats: f,
    });
    setCustomName('');
  };

  const macroBar = (label: string, val: number, target: number, barClass: string) => {
    const pct = Math.min(100, Math.round((val / Math.max(1, target)) * 100));
    const rem = Math.max(0, target - val);
    return (
      <div className="flex flex-col gap-gutter-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label text-label-sm text-on-surface-variant">{label}</span>
          <span className="font-mono text-mono-sm text-on-surface tabular-nums">
            {val} / {target}g · {rem}g left
          </span>
        </div>
        <div className="h-2 rounded-full bg-surface-container-highest overflow-hidden">
          <div
            className={`h-full rounded-full ${barClass} transition-[width] duration-200`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
        <div>
          <p className="font-label text-label-sm text-on-surface-variant">
            {state.macroTargets.phaseLabel}
          </p>
          <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-surface">
            Meal &amp; Macro Builder
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setDraftCalories(String(state.macroTargets.calories));
            setDraftProtein(String(state.macroTargets.protein));
            setDraftCarbs(String(state.macroTargets.carbs));
            setDraftFats(String(state.macroTargets.fats));
            setDraftPhase(state.macroTargets.phaseLabel);
            setEditingTargets((v) => !v);
          }}
          className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-surface-container border border-outline-variant text-on-surface font-label text-label-sm hover:bg-surface-container-high transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
          <span>{editingTargets ? 'Close Targets' : 'Edit Targets'}</span>
        </button>
      </div>

      {/* Editable Targets Form */}
      {editingTargets && (
        <form
          onSubmit={handleSaveTargets}
          className="rounded-xl bg-surface-container border border-outline-variant p-gutter-xl grid grid-cols-2 lg:grid-cols-6 gap-gutter-md items-end"
        >
          <label className="col-span-2 flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">Phase Label</span>
            <input
              type="text"
              value={draftPhase}
              onChange={(e) => setDraftPhase(e.target.value)}
              className="px-gutter-md py-gutter-sm rounded-md bg-surface-container-low border border-outline-variant font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">Calories</span>
            <input
              type="number"
              value={draftCalories}
              onChange={(e) => setDraftCalories(e.target.value)}
              className="px-gutter-md py-gutter-sm rounded-md bg-surface-container-low border border-outline-variant font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">Protein (g)</span>
            <input
              type="number"
              value={draftProtein}
              onChange={(e) => setDraftProtein(e.target.value)}
              className="px-gutter-md py-gutter-sm rounded-md bg-surface-container-low border border-outline-variant font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">Carbs (g)</span>
            <input
              type="number"
              value={draftCarbs}
              onChange={(e) => setDraftCarbs(e.target.value)}
              className="px-gutter-md py-gutter-sm rounded-md bg-surface-container-low border border-outline-variant font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface-variant">Fats (g)</span>
            <input
              type="number"
              value={draftFats}
              onChange={(e) => setDraftFats(e.target.value)}
              className="px-gutter-md py-gutter-sm rounded-md bg-surface-container-low border border-outline-variant font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:outline-none"
            />
          </label>
          <button
            type="submit"
            className="col-span-2 lg:col-span-6 justify-self-end px-gutter-xl py-gutter-sm rounded-full bg-primary text-on-primary font-label text-label-lg hover:opacity-90 transition-opacity cursor-pointer"
          >
            Save Targets
          </button>
        </form>
      )}

      {/* Top Summary Card */}
      <section className="rounded-xl bg-surface-container border border-outline-variant p-gutter-xl flex flex-col md:flex-row items-center gap-gutter-xl">
        <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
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
              className="text-primary transition-[stroke-dashoffset] duration-300"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-mono text-mono-md text-on-surface tabular-nums">
              {macroTotals.calories.toLocaleString()}
            </span>
            <span className="font-label text-label-sm text-on-surface-variant">
              / {state.macroTargets.calories.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="flex-1 w-full flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-headline text-headline-sm text-on-surface">Daily Intake</h2>
            <span
              className={`font-mono text-mono-sm tabular-nums ${
                remainingCalories >= 0 ? 'text-primary' : 'text-error'
              }`}
            >
              {remainingCalories >= 0
                ? `${remainingCalories.toLocaleString()} kcal remaining`
                : `${Math.abs(remainingCalories).toLocaleString()} kcal over target`}
            </span>
          </div>
          {macroBar('Protein', macroTotals.protein, state.macroTargets.protein, 'bg-primary')}
          {macroBar('Carbs', macroTotals.carbs, state.macroTargets.carbs, 'bg-on-surface')}
          {macroBar('Fats', macroTotals.fats, state.macroTargets.fats, 'bg-on-surface-variant')}
        </div>
      </section>

      {/* Main 2-Column Split: Logged Meals | Quick Add Library */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        {/* Logged Meals */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-md">
          {MEAL_SLOTS.map((slot) => {
            const foods = state.loggedFoods.filter((f) => f.slot === slot);
            const slotKcal = foods.reduce((sum, f) => sum + f.calories, 0);
            return (
              <section
                key={slot}
                className="rounded-xl bg-surface-container border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
              >
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-headline text-title-md text-on-surface">{slot}</h3>
                  <div className="flex items-center gap-gutter-md">
                    <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      {slotKcal} kcal
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveSlot(slot)}
                      className={`font-label text-label-sm transition-colors cursor-pointer ${
                        activeSlot === slot
                          ? 'text-primary'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {activeSlot === slot ? 'Adding here' : 'Select slot'}
                    </button>
                  </div>
                </div>

                {foods.length === 0 ? (
                  <p className="font-body text-label-sm text-on-surface-variant py-gutter-sm">
                    No items logged for {slot.toLowerCase()} yet.
                  </p>
                ) : (
                  <div className="flex flex-col divide-y divide-outline-variant">
                    {foods.map((f) => (
                      <div
                        key={f.id}
                        className="py-gutter-sm flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm"
                      >
                        <div className="min-w-0">
                          <div className="font-label text-label-lg text-on-surface truncate">
                            {f.name}
                          </div>
                          <div className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                            {f.calories} kcal · {f.protein}g P · {f.carbs}g C · {f.fats}g F
                          </div>
                        </div>

                        <div className="flex items-center gap-gutter-xs shrink-0">
                          <button
                            type="button"
                            onClick={() => updateFoodServings(f.id, -0.5)}
                            aria-label={`Decrease servings for ${f.name}`}
                            className="w-7 h-7 rounded-md bg-surface-container-high border border-outline-variant flex items-center justify-center text-on-surface hover:border-primary cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="font-mono text-mono-sm text-on-surface tabular-nums w-8 text-center">
                            {f.servingsCount}×
                          </span>
                          <button
                            type="button"
                            onClick={() => updateFoodServings(f.id, 0.5)}
                            aria-label={`Increase servings for ${f.name}`}
                            className="w-7 h-7 rounded-md bg-surface-container-high border border-outline-variant flex items-center justify-center text-on-surface hover:border-primary cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeLoggedFood(f.id)}
                            aria-label={`Remove ${f.name}`}
                            className="p-1.5 text-on-surface-variant hover:text-error transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* Right Column: Quick Add Library + Custom Food */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-md">
          <section className="rounded-xl bg-surface-container border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <div>
              <h3 className="font-headline text-headline-sm text-on-surface">Quick Add</h3>
              <p className="font-body text-label-sm text-on-surface-variant">
                Adding to <span className="text-primary">{activeSlot}</span>
              </p>
            </div>

            <div className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-lg bg-surface-container-low border border-outline-variant">
              <Search className="w-4 h-4 text-on-surface-variant shrink-0" aria-hidden="true" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search meals or staples..."
                className="flex-1 bg-transparent text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs max-h-96 overflow-y-auto">
              {filteredLibrary.map((item) => (
                <div
                  key={item.id}
                  className="p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant flex items-center justify-between gap-gutter-sm"
                >
                  <div className="min-w-0">
                    <div className="font-label text-label-lg text-on-surface truncate">
                      {item.name}
                    </div>
                    <div className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      {item.calories} kcal · {item.protein}P {item.carbs}C {item.fats}F
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      addLoggedFood({
                        name: item.name,
                        slot: activeSlot,
                        serving: item.defaultServing,
                        servingsCount: 1,
                        calories: item.calories,
                        protein: item.protein,
                        carbs: item.carbs,
                        fats: item.fats,
                      })
                    }
                    aria-label={`Add ${item.name}`}
                    className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          <form
            onSubmit={handleAddCustomFood}
            className="rounded-xl bg-surface-container border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
          >
            <h3 className="font-headline text-title-md text-on-surface">Custom Entry</h3>
            <input
              type="text"
              required
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Meal name (e.g. Turkey Wrap)"
              className="px-gutter-md py-gutter-sm rounded-lg bg-surface-container-low border border-outline-variant font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
            />
            <div className="grid grid-cols-3 gap-gutter-sm">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">Protein</span>
                <input
                  type="number"
                  min="0"
                  value={customProtein}
                  onChange={(e) => setCustomProtein(e.target.value)}
                  className="px-gutter-sm py-gutter-sm rounded-md bg-surface-container-low border border-outline-variant font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">Carbs</span>
                <input
                  type="number"
                  min="0"
                  value={customCarbs}
                  onChange={(e) => setCustomCarbs(e.target.value)}
                  className="px-gutter-sm py-gutter-sm rounded-md bg-surface-container-low border border-outline-variant font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-surface-variant">Fats</span>
                <input
                  type="number"
                  min="0"
                  value={customFats}
                  onChange={(e) => setCustomFats(e.target.value)}
                  className="px-gutter-sm py-gutter-sm rounded-md bg-surface-container-low border border-outline-variant font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:outline-none"
                />
              </label>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                Est.{' '}
                {(parseInt(customProtein, 10) || 0) * 4 +
                  (parseInt(customCarbs, 10) || 0) * 4 +
                  (parseInt(customFats, 10) || 0) * 9}{' '}
                kcal
              </span>
              <button
                type="submit"
                className="px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary font-label text-label-sm hover:opacity-90 transition-opacity cursor-pointer"
              >
                Add Entry
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
