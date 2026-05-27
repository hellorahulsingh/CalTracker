export const APP_STORAGE_KEY = '@cal-tracker/v2/app';
export const ENTRIES_STORAGE_KEY = '@cal-tracker/v2/entries';

export function appCacheKey(userId: string): string {
  return `${APP_STORAGE_KEY}/${userId}`;
}

export function entriesCacheKey(userId: string): string {
  return `${ENTRIES_STORAGE_KEY}/${userId}`;
}
