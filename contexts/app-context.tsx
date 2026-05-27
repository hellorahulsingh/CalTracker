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

import { useAuth } from '@/contexts/auth-context';
import { useNutrition } from '@/contexts/nutrition-context';
import { scheduleMealReminders } from '@/lib/notifications';
import { appCacheKey, entriesCacheKey } from '@/lib/storage-migration';
import {
  ensureUserSettingsRow,
  pullSettingsFromSupabase,
  pushSettingsToSupabase,
} from '@/lib/sync';
import {
  DEFAULT_NOTIFICATION_SETTINGS,
  DEFAULT_REWARD_SETTINGS,
  type NotificationSettings,
  type RewardSettings,
} from '@/types/app-settings';
import type { DailyGoals } from '@/types/nutrition';
import { DEFAULT_DAILY_GOALS } from '@/types/nutrition';

type AppStorage = {
  hasOnboarded: boolean;
  notifications: NotificationSettings;
  rewards: RewardSettings;
};

const DEFAULT_STORAGE: AppStorage = {
  hasOnboarded: false,
  notifications: DEFAULT_NOTIFICATION_SETTINGS,
  rewards: DEFAULT_REWARD_SETTINGS,
};

type AppContextValue = {
  loading: boolean;
  hasOnboarded: boolean;
  notifications: NotificationSettings;
  rewards: RewardSettings;
  completeOnboarding: (goals: DailyGoals) => Promise<void>;
  updateNotifications: (settings: Partial<NotificationSettings>) => void;
  updateRewards: (settings: Partial<RewardSettings>) => void;
  resetAll: () => Promise<void>;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { setGoals, goals, clearAllEntries, loggingStreak } = useNutrition();
  const [storage, setStorage] = useState<AppStorage>(DEFAULT_STORAGE);
  const [loading, setLoading] = useState(true);
  const settingsSyncRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userIdRef = useRef<string | null>(null);

  const pushRemote = useCallback(
    async (patch: AppStorage, dailyGoals: DailyGoals) => {
      if (!user) return;
      await pushSettingsToSupabase(
        {
          hasOnboarded: patch.hasOnboarded,
          dailyGoals,
          notifications: patch.notifications,
          rewards: patch.rewards,
        },
        user.id,
      );
    },
    [user],
  );

  useEffect(() => {
    if (!user) {
      setStorage(DEFAULT_STORAGE);
      setLoading(false);
      userIdRef.current = null;
      return;
    }

    if (userIdRef.current === user.id) return;
    userIdRef.current = user.id;
    setLoading(true);

    (async () => {
      try {
        let nextStorage = DEFAULT_STORAGE;

        const cached = await AsyncStorage.getItem(appCacheKey(user.id));
        if (cached) {
          nextStorage = { ...DEFAULT_STORAGE, ...JSON.parse(cached) };
        }

        await ensureUserSettingsRow(user.id);
        const remote = await pullSettingsFromSupabase(user.id);

        if (remote) {
          nextStorage = {
            hasOnboarded: remote.hasOnboarded,
            notifications: remote.notifications,
            rewards: remote.rewards,
          };
          setGoals(remote.dailyGoals);
        }

        setStorage(nextStorage);
        await AsyncStorage.setItem(appCacheKey(user.id), JSON.stringify(nextStorage));
      } catch {
        setStorage(DEFAULT_STORAGE);
      } finally {
        setLoading(false);
      }
    })();
  }, [user, setGoals]);

  useEffect(() => {
    if (loading || !user) return;
    AsyncStorage.setItem(appCacheKey(user.id), JSON.stringify(storage)).catch(() => {});

    if (settingsSyncRef.current) clearTimeout(settingsSyncRef.current);
    settingsSyncRef.current = setTimeout(() => {
      pushRemote(storage, goals).catch(() => {});
    }, 1500);
  }, [storage, goals, loading, user, pushRemote]);

  useEffect(() => {
    if (loading || !storage.hasOnboarded) return;
    scheduleMealReminders(storage.notifications, loggingStreak).catch(() => {});
  }, [storage.notifications, storage.hasOnboarded, loading, loggingStreak]);

  const persist = useCallback((patch: Partial<AppStorage>) => {
    setStorage((prev) => ({ ...prev, ...patch }));
  }, []);

  const completeOnboarding = useCallback(
    async (dailyGoals: DailyGoals) => {
      setGoals(dailyGoals);
      const next = { ...storage, hasOnboarded: true };
      persist({ hasOnboarded: true });
      await pushRemote(next, dailyGoals);
      await scheduleMealReminders(storage.notifications, 0);
    },
    [setGoals, persist, storage, pushRemote],
  );

  const updateNotifications = useCallback(
    (settings: Partial<NotificationSettings>) => {
      const next = { ...storage.notifications, ...settings };
      persist({ notifications: next });
      scheduleMealReminders(next, loggingStreak).catch(() => {});
    },
    [storage.notifications, persist, loggingStreak],
  );

  const updateRewards = useCallback(
    (settings: Partial<RewardSettings>) => {
      persist({ rewards: { ...storage.rewards, ...settings } });
    },
    [storage.rewards, persist],
  );

  const resetAll = useCallback(async () => {
    if (user) {
      await AsyncStorage.multiRemove([appCacheKey(user.id), entriesCacheKey(user.id)]);
    }
    clearAllEntries();
    setGoals(DEFAULT_DAILY_GOALS);
    const reset = { ...DEFAULT_STORAGE, hasOnboarded: false };
    setStorage(reset);
    if (user) {
      await pushRemote(reset, DEFAULT_DAILY_GOALS);
    }
  }, [user, clearAllEntries, setGoals, pushRemote]);

  const value = useMemo(
    () => ({
      loading,
      hasOnboarded: storage.hasOnboarded,
      notifications: storage.notifications,
      rewards: storage.rewards,
      completeOnboarding,
      updateNotifications,
      updateRewards,
      resetAll,
    }),
    [
      loading,
      storage,
      completeOnboarding,
      updateNotifications,
      updateRewards,
      resetAll,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

/** Bootstrap gate for root layout — keep Stack mounted while this is true. */
export function useAuthBootstrap() {
  const { user, loading: authLoading } = useAuth();
  const { loading: appLoading } = useApp();

  const isBootstrapping = authLoading || (Boolean(user) && appLoading);

  return { isBootstrapping };
}
