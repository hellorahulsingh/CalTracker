# Cal Tracker

Cal AI–style Expo app: photograph meals, get AI calorie/macro estimates, adjust and log, track daily goals with rewards, charts, and meal reminders.

## Get started

```bash
npm install
npm start
```

## Screens (5 surfaces)

1. **Home** — daily calories, macros, meal log, “Log meal” FAB  
2. **Log meal** — camera or photo library → AI analysis  
3. **Review** — tweak name, meal type, calories, P/C/F, then save  
4. **Progress** — 7-day chart, calendar, history  
5. **Settings** — goals, breakfast/lunch/dinner reminders, haptics/sound  

Onboarding sets your daily targets (shown after sign-up). Data is cached locally per user and synced to Supabase in the background.

**Backend setup:** see [SUPABASE_SETUP.md](./SUPABASE_SETUP.md).

## Product layers

| Layer | What |
|-------|------|
| Core function | Photo → `lib/analyze-food.ts` (mock) → log macros |
| Core loop | Hit calorie/macro goals + reward overlay on each log |
| Accessory | Charts, calendar, full history |
| Retention | Meal push notifications + logging/goal streaks |

See [CLAUDE.md](./CLAUDE.md) for architecture. Swap `lib/analyze-food.ts` for a real vision API when ready.
