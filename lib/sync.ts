import { supabase } from '@/lib/supabase';
import type { NotificationSettings, RewardSettings } from '@/types/app-settings';
import {
  DEFAULT_NOTIFICATION_SETTINGS,
  DEFAULT_REWARD_SETTINGS,
} from '@/types/app-settings';
import type { DailyGoals, MealEntry } from '@/types/nutrition';
import { DEFAULT_DAILY_GOALS } from '@/types/nutrition';

export type RemoteAppSettings = {
  hasOnboarded: boolean;
  dailyGoals: DailyGoals;
  notifications: NotificationSettings;
  rewards: RewardSettings;
};

function entryToRow(entry: MealEntry, userId: string) {
  return {
    id: entry.id,
    user_id: userId,
    date_key: entry.dateKey,
    name: entry.name,
    image_uri: entry.imageUri ?? null,
    calories: entry.macros.calories,
    protein: entry.macros.protein,
    carbs: entry.macros.carbs,
    fat: entry.macros.fat,
    meal_type: entry.mealType,
    created_at: entry.createdAt,
    updated_at: new Date().toISOString(),
  };
}

function rowToEntry(row: Record<string, unknown>): MealEntry {
  return {
    id: String(row.id),
    dateKey: String(row.date_key),
    name: String(row.name),
    imageUri: row.image_uri ? String(row.image_uri) : undefined,
    macros: {
      calories: Number(row.calories) || 0,
      protein: Number(row.protein) || 0,
      carbs: Number(row.carbs) || 0,
      fat: Number(row.fat) || 0,
    },
    mealType: row.meal_type as MealEntry['mealType'],
    createdAt: String(row.created_at),
  };
}

export async function pushMealsToSupabase(
  entries: MealEntry[],
  userId: string,
): Promise<void> {
  if (!userId || entries.length === 0) return;

  const rows = entries.map((e) => entryToRow(e, userId));
  const { error } = await supabase.from('meal_entries').upsert(rows, { onConflict: 'id' });
  if (error) console.warn('[sync] pushMeals:', error.message);
}

export async function deleteMealFromSupabase(
  entryId: string,
  userId: string,
): Promise<void> {
  if (!userId) return;
  const { error } = await supabase
    .from('meal_entries')
    .delete()
    .eq('id', entryId)
    .eq('user_id', userId);
  if (error) console.warn('[sync] deleteMeal:', error.message);
}

export async function pullMealsFromSupabase(userId: string): Promise<MealEntry[] | null> {
  if (!userId) return null;

  const { data, error } = await supabase
    .from('meal_entries')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    console.warn('[sync] pullMeals:', error.message);
    return null;
  }

  return (data ?? []).map((row) => rowToEntry(row as Record<string, unknown>));
}

export function mergeMeals(local: MealEntry[], remote: MealEntry[]): MealEntry[] {
  const merged = new Map<string, MealEntry>();
  for (const entry of remote) merged.set(entry.id, entry);
  for (const entry of local) {
    if (!merged.has(entry.id)) merged.set(entry.id, entry);
  }
  return Array.from(merged.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export async function pushSettingsToSupabase(
  settings: RemoteAppSettings,
  userId: string,
): Promise<void> {
  if (!userId) return;

  const { error } = await supabase.from('app_settings').upsert(
    {
      user_id: userId,
      has_onboarded: settings.hasOnboarded,
      daily_goals: settings.dailyGoals,
      notifications: settings.notifications,
      rewards: settings.rewards,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' },
  );

  if (error) console.warn('[sync] pushSettings:', error.message);
}

export async function pullSettingsFromSupabase(
  userId: string,
): Promise<RemoteAppSettings | null> {
  if (!userId) return null;

  const { data, error } = await supabase
    .from('app_settings')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    console.warn('[sync] pullSettings:', error.message);
    return null;
  }

  if (!data) return null;

  const dailyGoals = (data.daily_goals as DailyGoals | null) ?? DEFAULT_DAILY_GOALS;

  return {
    hasOnboarded: Boolean(data.has_onboarded),
    dailyGoals,
    notifications: {
      ...DEFAULT_NOTIFICATION_SETTINGS,
      ...(data.notifications as NotificationSettings),
    },
    rewards: {
      ...DEFAULT_REWARD_SETTINGS,
      ...(data.rewards as RewardSettings),
    },
  };
}

export async function ensureUserSettingsRow(userId: string): Promise<void> {
  const existing = await pullSettingsFromSupabase(userId);
  if (existing) return;

  await pushSettingsToSupabase(
    {
      hasOnboarded: false,
      dailyGoals: DEFAULT_DAILY_GOALS,
      notifications: DEFAULT_NOTIFICATION_SETTINGS,
      rewards: DEFAULT_REWARD_SETTINGS,
    },
    userId,
  );
}
