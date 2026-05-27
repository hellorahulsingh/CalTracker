import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { NotificationSettings } from '@/types/app-settings';

/** Local scheduled notifications are iOS/Android only — not supported on web. */
export function areNotificationsSupported(): boolean {
  return Platform.OS === 'ios' || Platform.OS === 'android';
}

if (areNotificationsSupported()) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

export async function requestNotificationPermissions(): Promise<boolean> {
  if (!areNotificationsSupported()) return false;

  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

type MealReminder = {
  title: string;
  body: string;
  hour: number;
  minute: number;
};

export async function scheduleMealReminders(
  settings: NotificationSettings,
  streakDays = 0,
): Promise<void> {
  if (!areNotificationsSupported()) return;

  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    return;
  }

  if (!settings.enabled) return;

  const granted = await requestNotificationPermissions();
  if (!granted) return;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('meals', {
      name: 'Meal reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const reminders: MealReminder[] = [
    {
      title: 'Good morning ☀️',
      body: 'Have you tracked your breakfast yet?',
      hour: settings.breakfastHour,
      minute: settings.breakfastMinute,
    },
    {
      title: 'Lunch check-in',
      body: 'Snap a photo to log your lunch calories.',
      hour: settings.lunchHour,
      minute: settings.lunchMinute,
    },
    {
      title: 'Dinner reminder',
      body: 'Log dinner before the day ends — keep your streak alive!',
      hour: settings.dinnerHour,
      minute: settings.dinnerMinute,
    },
  ];

  for (const reminder of reminders) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: reminder.title,
        body: reminder.body,
        data: { screen: 'home' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: reminder.hour,
        minute: reminder.minute,
      },
    });
  }

  if (streakDays >= 2) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `🔥 ${streakDays}-day streak!`,
        body: "You're on a roll — log a meal to keep it going.",
        data: { screen: 'home' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: 21,
        minute: 0,
      },
    });
  }
}
