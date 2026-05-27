-- Run in Supabase Dashboard → SQL Editor → New query

-- Meal log entries
create table if not exists public.meal_entries (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  date_key text not null,
  name text not null,
  image_uri text,
  calories integer not null default 0,
  protein integer not null default 0,
  carbs integer not null default 0,
  fat integer not null default 0,
  meal_type text not null default 'snack'
    check (meal_type in ('breakfast', 'lunch', 'dinner', 'snack')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Per-user app settings (onboarding, goals, notifications)
create table if not exists public.app_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  has_onboarded boolean not null default false,
  daily_goals jsonb not null default '{"calories":2000,"protein":150,"carbs":200,"fat":65}',
  notifications jsonb not null default '{"enabled":true,"breakfastHour":8,"breakfastMinute":0,"lunchHour":12,"lunchMinute":30,"dinnerHour":18,"dinnerMinute":30}',
  rewards jsonb not null default '{"soundEnabled":true,"hapticsEnabled":true}',
  updated_at timestamptz not null default now()
);

create index if not exists idx_meal_entries_user_id on public.meal_entries (user_id);
create index if not exists idx_meal_entries_user_date on public.meal_entries (user_id, date_key);

alter table public.meal_entries enable row level security;
alter table public.app_settings enable row level security;

-- meal_entries policies
create policy "Users read own meals"
  on public.meal_entries for select
  using (auth.uid() = user_id);

create policy "Users insert own meals"
  on public.meal_entries for insert
  with check (auth.uid() = user_id);

create policy "Users update own meals"
  on public.meal_entries for update
  using (auth.uid() = user_id);

create policy "Users delete own meals"
  on public.meal_entries for delete
  using (auth.uid() = user_id);

-- app_settings policies
create policy "Users read own settings"
  on public.app_settings for select
  using (auth.uid() = user_id);

create policy "Users insert own settings"
  on public.app_settings for insert
  with check (auth.uid() = user_id);

create policy "Users update own settings"
  on public.app_settings for update
  using (auth.uid() = user_id);

-- updated_at trigger
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists meal_entries_updated_at on public.meal_entries;
create trigger meal_entries_updated_at
  before update on public.meal_entries
  for each row execute function public.handle_updated_at();

drop trigger if exists app_settings_updated_at on public.app_settings;
create trigger app_settings_updated_at
  before update on public.app_settings
  for each row execute function public.handle_updated_at();
