-- ቤተ ቅኔ: the day's note, version 2 (default 6:00, signed-out devices). Run AFTER supabase/day_note.sql.
-- Safe to run again. Does not touch existing rows.
--
-- Signed-out devices get no table access at all: they use the three functions below, which check
-- their input themselves. Changing or removing a row needs the endpoint AND its auth secret (both
-- only the device that subscribed knows). The sender (service role) reads every row as before.

alter table public.day_note_subscriptions alter column send_at set default '06:00';
alter table public.day_note_subscriptions alter column user_id drop not null;
-- user_id null = a signed-out device. The "own rows" policies (auth.uid() = user_id) never match it.

-- Subscribe, or change the time/language of this device's subscription (called again with the same keys).
-- Returns 'ok', or 'conflict' (endpoint belongs to someone else) / 'full' (too many signed-out rows).
create or replace function public.day_note_subscribe_anon(
  p_endpoint text, p_p256dh text, p_auth text, p_tz text, p_send_at time, p_lang text
) returns text
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_row public.day_note_subscriptions;
  v_local timestamp;
begin
  if p_endpoint is null or p_endpoint not like 'https://%' or length(p_endpoint) > 2048
     or p_endpoint ~ '^https://[^/]*@' then
    raise exception 'bad endpoint';
  end if;
  if p_p256dh is null or length(p_p256dh) not between 20 and 200
     or p_auth is null or length(p_auth) not between 8 and 64 then
    raise exception 'bad keys';
  end if;
  if p_send_at is null then raise exception 'bad time'; end if;
  if p_lang is null or p_lang not in ('en', 'ti', 'am') then p_lang := 'en'; end if;
  if p_tz is null or length(p_tz) not between 1 and 64
     or not exists (select 1 from pg_timezone_names where name = p_tz) then
    p_tz := 'UTC';
  end if;

  select * into v_row from public.day_note_subscriptions where endpoint = p_endpoint;
  if found then
    if v_row.user_id is not null or v_row.auth <> p_auth then return 'conflict'; end if;
    update public.day_note_subscriptions
       set send_at = p_send_at, tz = p_tz, lang = p_lang, p256dh = p_p256dh
     where id = v_row.id;
    return 'ok';
  end if;

  if (select count(*) from public.day_note_subscriptions where user_id is null) >= 20000 then
    return 'full';
  end if;
  -- turned on after today's time has passed: the first note is tomorrow's
  v_local := now() at time zone p_tz;
  insert into public.day_note_subscriptions (user_id, endpoint, p256dh, auth, send_at, tz, lang, last_sent_on)
  values (null, p_endpoint, p_p256dh, p_auth, p_send_at, p_tz, p_lang,
          case when v_local::time >= p_send_at then v_local::date end);
  return 'ok';
end $$;

-- Turn the note off for a signed-out device. True when a row was removed.
create or replace function public.day_note_unsubscribe_anon(p_endpoint text, p_auth text)
returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
declare n int;
begin
  delete from public.day_note_subscriptions
   where endpoint = p_endpoint and auth = p_auth and user_id is null;
  get diagnostics n = row_count;
  return n > 0;
end $$;

-- A device that subscribed signed out, then signs in: the row becomes the user's (needs endpoint + auth).
create or replace function public.day_note_attach(p_endpoint text, p_auth text)
returns boolean
language plpgsql security definer set search_path = public, pg_temp as $$
declare n int;
begin
  if auth.uid() is null then return false; end if;
  update public.day_note_subscriptions set user_id = auth.uid()
   where endpoint = p_endpoint and auth = p_auth and user_id is null
     and not exists (select 1 from public.day_note_subscriptions where user_id = auth.uid() and endpoint = p_endpoint);
  get diagnostics n = row_count;
  return n > 0;
end $$;

revoke all on function public.day_note_subscribe_anon(text, text, text, text, time, text) from public;
revoke all on function public.day_note_unsubscribe_anon(text, text) from public;
revoke all on function public.day_note_attach(text, text) from public;
grant execute on function public.day_note_subscribe_anon(text, text, text, text, time, text) to anon, authenticated;
grant execute on function public.day_note_unsubscribe_anon(text, text) to anon, authenticated;
grant execute on function public.day_note_attach(text, text) to authenticated;
