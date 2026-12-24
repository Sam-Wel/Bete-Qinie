-- ቤተ ቅኔ: the day's note, one opt-in web push a day (src/app/(app)/day-note.jsx, api/day-note.mjs).
-- Run in the Supabase SQL editor. Safe to run again.
--
-- One row per push subscription (a browser on a device), owned by the signed-in user. The app
-- reads and writes only its own rows; the sender (api/day-note.mjs) uses the service role key,
-- which bypasses these policies, to pick who is due and to mark last_sent_on.

create table if not exists public.day_note_subscriptions (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  endpoint     text not null unique check (endpoint like 'https://%' and length(endpoint) <= 2048),
  p256dh       text not null,
  auth         text not null,
  send_at      time not null default '07:00',
  tz           text not null default 'UTC',          -- the browser's IANA time zone, e.g. Africa/Addis_Ababa
  show_word    boolean not null default true,        -- the word of the day
  show_saints  boolean not null default true,        -- who the Church remembers
  show_fathers boolean not null default false,       -- a line from the fathers' ቅኔ
  lang         text not null default 'en' check (lang in ('en', 'ti', 'am')),
  last_sent_on date,                                  -- the user's local day of the last note: never two a day
  created_at   timestamptz not null default now()
);

create index if not exists day_note_subscriptions_user_idx on public.day_note_subscriptions (user_id);

alter table public.day_note_subscriptions enable row level security;

drop policy if exists "day note: read own" on public.day_note_subscriptions;
create policy "day note: read own" on public.day_note_subscriptions
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "day note: add own" on public.day_note_subscriptions;
create policy "day note: add own" on public.day_note_subscriptions
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "day note: change own" on public.day_note_subscriptions;
create policy "day note: change own" on public.day_note_subscriptions
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "day note: delete own" on public.day_note_subscriptions;
create policy "day note: delete own" on public.day_note_subscriptions
  for delete to authenticated using (auth.uid() = user_id);

-- The app never changes last_sent_on (only the sender does), so a user cannot reset it to get a
-- second note, and cannot change who owns a row.
revoke update on public.day_note_subscriptions from authenticated;
grant update (send_at, tz, show_word, show_saints, show_fathers, lang, p256dh, auth)
  on public.day_note_subscriptions to authenticated;
grant select, insert, delete on public.day_note_subscriptions to authenticated;

-- The sender asks for the day's word the way the app does.
grant execute on function public.lexicon_word_of_day(date) to service_role;

-- ---------------------------------------------------------------------------------------------
-- THE SCHEDULE (run this part by hand once the app is deployed with its environment variables)
--
-- Supabase calls the sender every 15 minutes. It sends only to people whose own local time has
-- reached their chosen time and who have not had a note that local day.
--   1. Database > Extensions: enable pg_cron and pg_net.
--   2. Replace <CRON_SECRET> with the same value as the CRON_SECRET environment variable on
--      Vercel, and <SITE> with the site's address (e.g. https://bete-qinie.vercel.app).
--   3. Remove the leading "-- " of the lines below and run them.
--   To stop it:  select cron.unschedule('day-note');
--
-- select cron.schedule(
--   'day-note',
--   '*/15 * * * *',
--   $cron$
--   select net.http_post(
--     url := '<SITE>/api/day-note',
--     headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', '<CRON_SECRET>'),
--     body := '{}'::jsonb,
--     timeout_milliseconds := 20000
--   );
--   $cron$
-- );
