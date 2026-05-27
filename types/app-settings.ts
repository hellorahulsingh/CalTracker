export type NotificationSettings = {
  enabled: boolean;
  breakfastHour: number;
  breakfastMinute: number;
  lunchHour: number;
  lunchMinute: number;
  dinnerHour: number;
  dinnerMinute: number;
};

export type RewardSettings = {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
};

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  enabled: true,
  breakfastHour: 8,
  breakfastMinute: 0,
  lunchHour: 12,
  lunchMinute: 30,
  dinnerHour: 18,
  dinnerMinute: 30,
};

export const DEFAULT_REWARD_SETTINGS: RewardSettings = {
  soundEnabled: true,
  hapticsEnabled: true,
};
