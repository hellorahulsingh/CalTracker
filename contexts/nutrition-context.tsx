import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AppState, type AppStateStatus } from 'react-native';

import { useAuth } from '@/contexts/auth-context';
import { todayKey } from '@/lib/date-utils';
import {
  allMacrosMet,
  caloriesGoalMet,
  computeGoalStreak,
  computeLoggingStreak,
  getEntriesForDate,
  sumMacros,
} from '@/lib/nutrition-utils';
import { entriesCacheKey } from '@/lib/storage-migration';
import {
  deleteMealFromSupabase,
  mergeMeals,
  pullMealsFromSupabase,
  pushMealsToSupabase,
} from '@/lib/sync';
import type { DailyGoals, Macros, MealEntry } from '@/types/nutrition';
import { DEFAULT_DAILY_GOALS } from '@/types/nutrition';

type CachedNutrition = {
  entries: MealEntry[];
  goals: DailyGoals;
};

type NutritionContextValue = {
  loading: boolean;
  entries: MealEntry[];
  goals: DailyGoals;
  todayEntries: MealEntry[];
  todayTotals: Macros;
  loggingStreak: number;
  goalStreak: number;
  setGoals: (goals: DailyGoals) => void;
  addEntry: (entry: Omit<MealEntry, 'id' | 'createdAt' | 'dateKey'> & { dateKey?: string }) => MealEntry;
  removeEntry: (id: string) => void;
  clearAllEntries: () => void;
};

const NutritionContext = createContext<NutritionContextValue | null>(null);

export function NutritionProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [entries, setEntries] = useState<MealEntry[]>([]);
  const [goals, setGoalsState] = useState<DailyGoals>(DEFAULT_DAILY_GOALS);
  const [loading, setLoading] = useState(true);
  const mealsSyncRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userIdRef = useRef<string | null>(null);
  const goalsRef = useRef(goals);
  goalsRef.current = goals;

  const persistCache = useCallback(
    async (data: CachedNutrition) => {
      if (!user) return;
      await AsyncStorage.setItem(entriesCacheKey(user.id), JSON.stringify(data));
    },
    [user],
  );

  const syncFromRemote = useCallback(async () => {
    if (!user) return;

    const remote = await pullMealsFromSupabase(user.id);
    if (!remote) return;

    setEntries((local) => {
      const merged = mergeMeals(local, remote);
      persistCache({ entries: merged, goals: goalsRef.current });
      return merged;
    });
  }, [user, persistCache]);

  useEffect(() => {
    if (!user) {
      setEntries([]);
      setGoalsState(DEFAULT_DAILY_GOALS);
      setLoading(false);
      userIdRef.current = null;
      return;
    }

    if (userIdRef.current === user.id) return;
    userIdRef.current = user.id;
    setLoading(true);

    (async () => {
      try {
        const raw = await AsyncStorage.getItem(entriesCacheKey(user.id));
        if (raw) {
          const parsed = JSON.parse(raw) as CachedNutrition;
          setEntries(Array.isArray(parsed.entries) ? parsed.entries : []);
          if (parsed.goals) setGoalsState(parsed.goals);
        } else {
          setEntries([]);
        }
      } catch {
        setEntries([]);
      } finally {
        setLoading(false);
      }

      await syncFromRemote();
    })();
  }, [user, syncFromRemote]);

  useEffect(() => {
    if (loading || !user) return;

    persistCache({ entries, goals });

    if (mealsSyncRef.current) clearTimeout(mealsSyncRef.current);
    mealsSyncRef.current = setTimeout(() => {
      pushMealsToSupabase(entries, user.id).catch(() => {});
    }, 1500);
  }, [entries, goals, loading, user, persistCache]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state: AppStateStatus) => {
      if (state === 'active') syncFromRemote();
    });
    return () => sub.remove();
  }, [syncFromRemote]);

  const setGoals = useCallback((next: DailyGoals) => {
    setGoalsState(next);
  }, []);

  const addEntry = useCallback(
    (input: Omit<MealEntry, 'id' | 'createdAt' | 'dateKey'> & { dateKey?: string }) => {
      const entry: MealEntry = {
        ...input,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        dateKey: input.dateKey ?? todayKey(),
        createdAt: new Date().toISOString(),
      };
      setEntries((prev) => [entry, ...prev]);
      if (user) {
        pushMealsToSupabase([entry], user.id).catch(() => {});
      }
      return entry;
    },
    [user],
  );

  const removeEntry = useCallback(
    (id: string) => {
      setEntries((prev) => prev.filter((e) => e.id !== id));
      if (user) deleteMealFromSupabase(id, user.id).catch(() => {});
    },
    [user],
  );

  const clearAllEntries = useCallback(() => {
    setEntries([]);
  }, []);

  const todayEntries = useMemo(() => getEntriesForDate(entries, todayKey()), [entries]);
  const todayTotals = useMemo(() => sumMacros(todayEntries), [todayEntries]);
  const loggingStreak = useMemo(() => computeLoggingStreak(entries), [entries]);
  const goalStreak = useMemo(() => computeGoalStreak(entries, goals), [entries, goals]);

  const value = useMemo(
    () => ({
      loading,
      entries,
      goals,
      todayEntries,
      todayTotals,
      loggingStreak,
      goalStreak,
      setGoals,
      addEntry,
      removeEntry,
      clearAllEntries,
    }),
    [
      loading,
      entries,
      goals,
      todayEntries,
      todayTotals,
      loggingStreak,
      goalStreak,
      setGoals,
      addEntry,
      removeEntry,
      clearAllEntries,
    ],
  );

  return <NutritionContext.Provider value={value}>{children}</NutritionContext.Provider>;
}

export function useNutrition() {
  const ctx = useContext(NutritionContext);
  if (!ctx) throw new Error('useNutrition must be used within NutritionProvider');
  return ctx;
}

export { allMacrosMet, caloriesGoalMet };
