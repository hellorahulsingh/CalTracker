# Cal Tracker

Cal AI–style Expo SDK 54 app: photo → mock AI nutrition estimate → adjust → log. Local-first (AsyncStorage); Supabase optional later.

## Product framework

| Layer | Implementation |
|-------|----------------|
| **Core function** | `app/log-meal.tsx` → `lib/analyze-food.ts` → `app/review-meal.tsx` → add to daily totals |
| **Core loop** | Hit calorie/macro goals; `triggerReward` on log and goal hit |
| **Accessory** | `app/(tabs)/progress.tsx` — 7-day chart, calendar strip, history log |
| **Surface area** | Home, Log meal (modal), Review (modal), Progress tab, Settings (modal), Onboarding |
| **Retention** | Breakfast/lunch/dinner push reminders + streak notifications (`lib/notifications.ts`) |

## Architecture

- **Routing:** Expo Router (`app/`)
- **State:** `contexts/nutrition-context.tsx` (entries, goals, streaks), `contexts/app-context.tsx` (onboarding, notifications, rewards)
- **Persistence:** `@cal-tracker/v2/entries`, `@cal-tracker/v2/app`
- **Styling:** NativeWind v4 + `constants/theme.ts`

## Screen map

| Route | Purpose |
|-------|---------|
| `app/onboarding.tsx` | Welcome + set daily goals |
| `app/(tabs)/index.tsx` | Home — calories, macros, today’s log, FAB |
| `app/log-meal.tsx` | Camera / library → AI analysis |
| `app/review-meal.tsx` | Adjust macros, save entry |
| `app/(tabs)/progress.tsx` | Chart, calendar, history |
| `app/settings.tsx` | Goals, meal reminders, feedback |

## Commands

```bash
npm start
npm run ios
npm run android
npm run web
npm run lint
```

Replace `lib/analyze-food.ts` with a real vision API when ready.
