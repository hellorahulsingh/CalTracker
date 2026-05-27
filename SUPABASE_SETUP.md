# Supabase setup for Cal Tracker

## 1. Create a Supabase project

1. Go to [https://supabase.com](https://supabase.com) and create a project.
2. Wait for the database to finish provisioning.

## 2. Run the database schema

1. Open **SQL Editor** in your Supabase dashboard.
2. Paste the contents of [`lib/supabase-schema.sql`](./lib/supabase-schema.sql).
3. Click **Run**.

This creates:

- `meal_entries` — logged meals per user (RLS enabled)
- `app_settings` — onboarding flag, daily goals, notifications, rewards (RLS enabled)

## 3. Configure authentication (email + password)

1. Go to **Authentication → Providers → Email**.
2. Enable **Email** provider.
3. For development, you may disable **Confirm email** so sign-up signs users in immediately and onboarding can start right away.
4. For production, keep email confirmation on and handle the “check your email” message on the auth screen.

## 4. Add environment variables

Copy `.env.example` to `.env` in the project root:

```bash
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Find these under **Project Settings → API**.

Restart Expo after changing `.env`:

```bash
npm start
```

## 5. How the app uses Supabase

| Layer | Behavior |
|-------|----------|
| **Local cache** | AsyncStorage per user (`@cal-tracker/v2/.../{userId}`) — instant reads |
| **Writes** | Update UI + cache immediately, sync to Supabase in the background (~1.5s debounce) |
| **Launch / resume** | Load cache first, then pull from Supabase and merge |
| **Auth** | Email/password via Supabase Auth; session stored in SecureStore (native) or localStorage (web) |

## 6. User flows

1. **Sign up** → account created → **onboarding** (set daily goals) → home
2. **Sign in** (returning user) → home directly if already onboarded
3. **Sign out** → returns to auth screen; cache remains for that user on device

## 7. Troubleshooting

- **“Invalid API key”** — check `.env` and restart Metro.
- **RLS errors** — ensure you ran `supabase-schema.sql` and are signed in.
- **Stuck on loading** — confirm URL/key are set; check Metro logs for `[sync]` warnings.
- **Sign up doesn’t continue** — enable “Confirm email” off in Supabase for dev, or confirm email then sign in.
