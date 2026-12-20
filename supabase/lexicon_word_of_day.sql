-- The word of the day on the Dictionary home page, for everyone. Run after
-- lexicon_lockdown.sql (it uses lexicon_spend); running it again is safe.
--
-- One lexicon word a day, the same for everyone. It is drawn from the current release's words
-- that have a meaning in Tigrinya, Amharic and English, no open questions, and at least one
-- example whose Bible passage matched in full (Tigrinya or Amharic text). The pool is walked in
-- a fixed shuffled order (md5 of lex_id), one word a day, so no word comes back until the pool
-- runs out (580 words in data-v0.6.0).
--
-- Returns what lexicon_word returns for that word's headword (its homographs too, at most 3),
-- the day's word first, so the word card needs no second call. p_day is the user's local date;
-- a date more than a day from the server's counts as today, so the function can't be walked
-- through the pool. Open to signed-out visitors too (Samuel, 2026-12-20, until subscriptions);
-- a signed-in user's call counts as 1 against the daily cap.
drop function if exists public.lexicon_word_of_day(date);
create function public.lexicon_word_of_day(p_day date default null)
returns table (lex_id text, headword text, spellings text[], heads jsonb, senses jsonb, open_questions jsonb, forms jsonb)
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  d date := coalesce(p_day, current_date);
  chosen_id text;
  chosen_head text;
begin
  if auth.uid() is not null then
    perform public.lexicon_spend(1);
  end if;
  if d < current_date - 1 or d > current_date + 1 then
    d := current_date;
  end if;

  with pool as (
    select w.lex_id as id, w.headword as head
    from public.lexicon_words w
    join public.lexicon_releases r on r.tag = w.release_tag and r.is_current
    where coalesce(jsonb_array_length(w.open_questions), 0) = 0
      and exists (select 1 from jsonb_array_elements(w.senses) s
                  where jsonb_array_length(coalesce(s->'gloss'->'ti', '[]'::jsonb)) > 0)
      and exists (select 1 from jsonb_array_elements(w.senses) s
                  where jsonb_array_length(coalesce(s->'gloss'->'am', '[]'::jsonb)) > 0)
      and exists (select 1 from jsonb_array_elements(w.senses) s
                  where jsonb_array_length(coalesce(s->'gloss'->'en', '[]'::jsonb)) > 0)
      and exists (
        select 1
        from jsonb_array_elements(w.senses) s,
             jsonb_array_elements(coalesce(s->'examples', '[]'::jsonb)) x
        where x->'bible'->>'match' = 'full'
          and (nullif(btrim(x->'bible'->'ti'->>'text'), '') is not null
               or nullif(btrim(x->'bible'->'am'->>'text'), '') is not null))
  ), ordered as (
    select p.id, p.head,
           row_number() over (order by md5(p.id) collate "C") - 1 as i,
           count(*) over () as n
    from pool p
  )
  select o.id, o.head into chosen_id, chosen_head
  from ordered o
  where o.i = (d - date '2026-01-01') % o.n;

  if chosen_id is null then
    return;
  end if;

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
  where w.lex_id = chosen_id or w.headword = chosen_head or w.spellings @> array[chosen_head]
  order by (w.lex_id = chosen_id) desc, w.lex_id
  limit 3;
end;
$$;

revoke execute on function public.lexicon_word_of_day(date) from public, anon, authenticated;
grant execute on function public.lexicon_word_of_day(date) to anon, authenticated;
