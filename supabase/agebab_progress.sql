-- Bete Qinie: the አገባብ quiz's progress (missed questions + best score per lesson), one row per learner.
-- Run this in the Supabase SQL editor. It is safe to run more than once.
-- Until it has been run, the app keeps this progress on the device only.

create table if not exists public.agebab_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb, -- { mistakes: [...], best: { lesson: { score, total, at } } }
  updated_at timestamptz not null default now()
);

alter table public.agebab_progress enable row level security;

drop policy if exists "Users read their own agebab progress" on public.agebab_progress;
create policy "Users read their own agebab progress"
  on public.agebab_progress for select
  using (auth.uid() = user_id);

drop policy if exists "Users insert their own agebab progress" on public.agebab_progress;
create policy "Users insert their own agebab progress"
  on public.agebab_progress for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users update their own agebab progress" on public.agebab_progress;
create policy "Users update their own agebab progress"
  on public.agebab_progress for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
