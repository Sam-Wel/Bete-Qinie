-- Bete Qinie: stop everyone downloading the whole Ge'ez lexicon
--
-- Run AFTER supabase/lexicon.sql. Idempotent: safe to run again.
--
-- Before: any visitor could read every word through the two views. After: only
-- admins read the tables and views directly; everyone else gets what a screen
-- needs through four small functions (each returns a handful of rows, never the
-- whole lexicon). The word, quiz and links functions are for signed-in users only, count each
-- call against a daily cap per user (admins exempt), and the quiz draws from a fixed daily
-- pool of 200 words.
--
-- Run it in TWO steps, in this order:
--   PART 1 first, any time. It only adds functions; the old app keeps working.
--   PART 2 only AFTER the new app (which calls these functions) is deployed.
--   Running it earlier would break the old app's lexicon screens.

-- =====================================================================
-- PART 1: limited read functions (safe while the old app is live)
-- =====================================================================
-- SECURITY DEFINER so they can read the tables once the public policies are
-- gone. Each one reads the current release only and caps what it returns.

-- Internal helper: the heads a quiz/link needs (class, form, book mark), 8 head classes only.
create or replace function public.lexicon_min_heads(p_heads jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select coalesce(jsonb_agg(jsonb_build_object('form', h->>'form', 'class', h->>'class', 'book_label', h->>'book_label')), '[]'::jsonb)
  from jsonb_array_elements(coalesce(p_heads, '[]'::jsonb)) h
  where h->>'class' in ('ቀተለ', 'ቀደሰ', 'ተንበለ', 'ማህረከ', 'ባረከ', 'ሴሰየ', 'ክህለ', 'ጦመረ');
$$;

-- Internal helper: only the first Amharic and Tigrinya gloss, as one sense.
create or replace function public.lexicon_min_senses(p_senses jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select jsonb_build_array(jsonb_build_object('n', 1, 'gloss', jsonb_strip_nulls(jsonb_build_object(
    'am', (select jsonb_build_array(jsonb_build_object('text', s->'gloss'->'am'->0->>'text'))
             from jsonb_array_elements(coalesce(p_senses, '[]'::jsonb)) with ordinality as t(s, i)
            where s->'gloss'->'am'->0->>'text' is not null order by i limit 1),
    'ti', (select jsonb_build_array(jsonb_build_object('text', s->'gloss'->'ti'->0->>'text'))
             from jsonb_array_elements(coalesce(p_senses, '[]'::jsonb)) with ordinality as t(s, i)
            where s->'gloss'->'ti'->0->>'text' is not null order by i limit 1)
  ))));
$$;

revoke execute on function public.lexicon_min_heads(jsonb) from public, anon, authenticated;
revoke execute on function public.lexicon_min_senses(jsonb) from public, anon, authenticated;

-- Daily use per signed-in user. Only the SECURITY DEFINER functions below touch it.
create table if not exists public.lexicon_usage (
  user_id uuid not null,
  day date not null,
  calls int not null default 0,
  primary key (user_id, day)
);
alter table public.lexicon_usage enable row level security;
revoke all on public.lexicon_usage from public, anon, authenticated;

-- THE DAILY CAP: calls per user per day. Change the number here and re-run this file.
create or replace function public.lexicon_daily_cap()
returns int
language sql
immutable
set search_path = public, pg_temp
as $$ select 300 $$;

-- Every word/quiz/links call goes through here first: signed-in only, then counts p_calls
-- against the user's day. Admins are exempt. Over the cap it raises 'lexicon_daily_limit'
-- (the failed call is rolled back with the error, so it is not counted).
create or replace function public.lexicon_spend(p_calls int)
returns void
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  uid uuid := auth.uid();
  used int;
begin
  if uid is null then
    raise exception 'lexicon_sign_in_required' using errcode = 'P0001';
  end if;
  if public.lexicon_is_admin() then
    return;
  end if;
  insert into public.lexicon_usage as u (user_id, day, calls)
  values (uid, current_date, greatest(p_calls, 1))
  on conflict (user_id, day) do update set calls = u.calls + excluded.calls
  returning u.calls into used;
  if used > public.lexicon_daily_cap() then
    raise exception 'lexicon_daily_limit' using errcode = 'P0001';
  end if;
end;
$$;
revoke execute on function public.lexicon_daily_cap() from public, anon, authenticated;
revoke execute on function public.lexicon_spend(int) from public, anon, authenticated;

-- 1. The current release: tag, version, date, counts and the 8 head tables. No word data.
--    Open to signed-out visitors (it only says whether a release exists).
drop function if exists public.lexicon_release();
create function public.lexicon_release()
returns table (tag text, version text, released_on date, words int, forms int, heads jsonb)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select r.tag, r.version, r.released_on, r.words, r.forms, r.heads
  from public.lexicon_releases r
  where r.is_current
  limit 1;
$$;

-- 2. One word by headword or any spelling (a spelling can belong to two homographs): max 3 words,
--    each with its printed forms in order. Signed-in only; 1 call.
drop function if exists public.lexicon_word(text);
create function public.lexicon_word(p_spelling text)
returns table (lex_id text, headword text, spellings text[], heads jsonb, senses jsonb, open_questions jsonb, forms jsonb)
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
begin
  perform public.lexicon_spend(1);
  return query
  select w.lex_id, w.headword, w.spellings, w.heads, w.senses, w.open_questions,
         coalesce((
           select jsonb_agg(jsonb_build_object(
                    'n', f.n, 'form', f.form, 'slot', f.slot,
                    'traditional_name', f.traditional_name, 'book_label', f.book_label, 'book', f.book)
                  order by f.n)
           from public.lexicon_forms f
           where f.release_tag = w.release_tag and f.lex_id = w.lex_id
         ), '[]'::jsonb) as forms
  from public.lexicon_words w
  join public.lexicon_releases r on r.tag = w.release_tag and r.is_current
  where nullif(btrim(p_spelling), '') is not null
    and (w.headword = btrim(p_spelling) or w.spellings @> array[btrim(p_spelling)])
  order by w.lex_id
  limit 3;
end;
$$;

-- 3. Random questions for the ርእስ game: p_n words (at most 30), the rarer heads favoured
--    (a head's chance goes with the square root of its size, as pickBalanced does), words with
--    open questions left out. Only heads, spellings and the first Amharic/Tigrinya gloss.
--    Signed-in only; 1 call. Draws ONLY from today's fixed pool of at most 200 words (the same
--    for everyone, new each day, spread evenly over the heads), so looping the game all day
--    shows at most 200 headwords.
drop function if exists public.lexicon_head_quiz(int);
create function public.lexicon_head_quiz(p_n int default 10)
returns table (lex_id text, headword text, spellings text[], heads jsonb, senses jsonb, open_questions jsonb)
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
begin
  perform public.lexicon_spend(1);
  return query
  with eligible as (
    select w.lex_id, w.headword, w.spellings,
           public.lexicon_min_heads(w.heads) as heads,
           public.lexicon_min_senses(w.senses) as senses,
           md5(w.lex_id || current_date::text) as daykey
    from public.lexicon_words w
    join public.lexicon_releases r on r.tag = w.release_tag and r.is_current
    where jsonb_array_length(coalesce(w.open_questions, '[]'::jsonb)) = 0
  ), headed as (
    select e.*, e.heads->0->>'class' as first_class
    from eligible e
    where jsonb_array_length(e.heads) > 0
  ), ranked as (
    select h.*, row_number() over (partition by h.first_class order by h.daykey) as rn
    from headed h
  ), pool as (
    -- round-robin over the heads, so each head is as present as the pool allows
    select r.* from ranked r order by r.rn, r.daykey limit 200
  ), weighted as (
    select p.*, count(*) over (partition by p.first_class) as n_class
    from pool p
  )
  select x.lex_id, x.headword, x.spellings, x.heads, x.senses, '[]'::jsonb as open_questions
  from weighted x
  order by power(random(), sqrt(x.n_class)) desc
  limit greatest(1, least(coalesce(p_n, 10), 30));
end;
$$;

-- 4. The lexicon words behind up to 400 spellings (to link the app's verbs to their heads).
--    Signed-in only; counts 1 call per 25 spellings, rounded up.
drop function if exists public.lexicon_links(text[]);
create function public.lexicon_links(p_spellings text[])
returns table (lex_id text, headword text, spellings text[], heads jsonb, senses jsonb, open_questions jsonb)
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
begin
  perform public.lexicon_spend(ceil(least(coalesce(cardinality(p_spellings), 0), 400) / 25.0)::int);
  return query
  select w.lex_id, w.headword, w.spellings,
         public.lexicon_min_heads(w.heads), public.lexicon_min_senses(w.senses), w.open_questions
  from public.lexicon_words w
  join public.lexicon_releases r on r.tag = w.release_tag and r.is_current
  where (coalesce(p_spellings, '{}'::text[]))[1:400] && w.spellings
  order by w.lex_id
  limit 400;
end;
$$;

revoke execute on function public.lexicon_release() from public, anon, authenticated;
revoke execute on function public.lexicon_word(text) from public, anon, authenticated;
revoke execute on function public.lexicon_head_quiz(int) from public, anon, authenticated;
revoke execute on function public.lexicon_links(text[]) from public, anon, authenticated;
grant execute on function public.lexicon_release() to anon, authenticated;
grant execute on function public.lexicon_word(text) to authenticated;
grant execute on function public.lexicon_head_quiz(int) to authenticated;
grant execute on function public.lexicon_links(text[]) to authenticated;

-- =====================================================================
-- PART 2: admin-only tables and views (run ONLY AFTER the new app is deployed)
-- =====================================================================
-- The "managed by admins" policies (for all) already let admins read. The views are
-- security_invoker, so they follow the table policies: signed-in admins still see every row,
-- everyone else sees none. releases.jsx and scripts/import-lexicon.mjs keep working
-- (admin session / service role).

drop policy if exists "Lexicon releases are viewable by everyone" on public.lexicon_releases;
drop policy if exists "Lexicon words are viewable by everyone" on public.lexicon_words;
drop policy if exists "Lexicon forms are viewable by everyone" on public.lexicon_forms;

drop policy if exists "Lexicon releases are readable by admins" on public.lexicon_releases;
create policy "Lexicon releases are readable by admins"
  on public.lexicon_releases for select using (public.lexicon_is_admin());
drop policy if exists "Lexicon words are readable by admins" on public.lexicon_words;
create policy "Lexicon words are readable by admins"
  on public.lexicon_words for select using (public.lexicon_is_admin());
drop policy if exists "Lexicon forms are readable by admins" on public.lexicon_forms;
create policy "Lexicon forms are readable by admins"
  on public.lexicon_forms for select using (public.lexicon_is_admin());

-- Signed-out visitors can't even query; signed-in users can, but RLS returns them nothing unless admin.
revoke select on public.lexicon_current_words, public.lexicon_current_forms from anon;
revoke select on public.lexicon_releases, public.lexicon_words, public.lexicon_forms from anon;
grant select on public.lexicon_current_words, public.lexicon_current_forms to authenticated;
