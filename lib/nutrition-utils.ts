import { addDays, todayKey } from '@/lib/date-utils';
import type { DailyGoals, Macros, MealEntry, MealType } from '@/types/nutrition';
import { EMPTY_MACROS } from '@/types/nutrition';

export function sumMacros(entries: MealEntry[]): Macros {
  return entries.reduce(
    (acc, entry) => ({
      calories: acc.calories + entry.macros.calories,
      protein: acc.protein + entry.macros.protein,
      carbs: acc.carbs + entry.macros.carbs,
      fat: acc.fat + entry.macros.fat,
    }),
    { ...EMPTY_MACROS },
  );
}

export function macroProgress(current: number, goal: number): number {
  if (goal <= 0) return 0;
  return Math.min(Math.round((current / goal) * 100), 999);
}

export function isGoalMet(current: number, goal: number, tolerance = 0.05): boolean {
  if (goal <= 0) return false;
  const low = goal * (1 - tolerance);
  const high = goal * (1 + tolerance);
  return current >= low && current <= high;
}

export function allMacrosMet(totals: Macros, goals: DailyGoals): boolean {
  return (
    isGoalMet(totals.calories, goals.calories) &&
    isGoalMet(totals.protein, goals.protein) &&
    isGoalMet(totals.carbs, goals.carbs) &&
    isGoalMet(totals.fat, goals.fat)
  );
}

export function caloriesGoalMet(totals: Macros, goals: DailyGoals): boolean {
  return isGoalMet(totals.calories, goals.calories);
}

export function getEntriesForDate(entries: MealEntry[], dateKey: string): MealEntry[] {
  return entries
    .filter((e) => e.dateKey === dateKey)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function computeLoggingStreak(entries: MealEntry[]): number {
  const loggedDays = new Set(entries.map((e) => e.dateKey));
  if (loggedDays.size === 0) return 0;

  let streak = 0;
  let cursor = todayKey();

  while (loggedDays.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

export function computeGoalStreak(entries: MealEntry[], goals: DailyGoals): number {
  const byDay = new Map<string, Macros>();
  entries.forEach((entry) => {
    const prev = byDay.get(entry.dateKey) ?? { ...EMPTY_MACROS };
    byDay.set(entry.dateKey, {
      calories: prev.calories + entry.macros.calories,
      protein: prev.protein + entry.macros.protein,
      carbs: prev.carbs + entry.macros.carbs,
      fat: prev.fat + entry.macros.fat,
    });
  });

  let streak = 0;
  let cursor = todayKey();

  while (true) {
    const totals = byDay.get(cursor);
    if (!totals || !caloriesGoalMet(totals, goals)) break;
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

export function inferMealType(): MealType {
  const hour = new Date().getHours();
  if (hour < 11) return 'breakfast';
  if (hour < 15) return 'lunch';
  if (hour < 21) return 'dinner';
  return 'snack';
}
