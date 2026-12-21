-- Sound-alike letters (Samuel, 2026-12-21): a word the app spells with one of the letters
-- that sound alike (ሀ/ሐ/ኀ, ሰ/ሠ, አ/ዐ, ጸ/ፀ) finds the book's word spelled with the other, e.g.
-- ሐበነ finds ኀበነ. Only when there is no exact match: an exact spelling always wins. The data
-- keeps the books' spellings. Run after lexicon_open.sql; running it again is safe.
create or replace function public.lexicon_fold(p text)
returns text
language sql
immutable strict parallel safe
as $$
  select translate(p, 'ሐሑሒሓሔሕሖሗኀኁኂኃኄኅኆሠሡሢሣሤሥሦሧዐዑዒዓዔዕዖፀፁፂፃፄፅፆኇፇ', 'ሀሁሂሃሄህሆሇሀሁሂሃሄህሆሰሱሲሳሴስሶሷአኡኢኣኤእኦጸጹጺጻጼጽጾሇጿ')
$$;

create or replace function public.lexicon_word(p_spelling text)
returns table (lex_id text, headword text, spellings text[], heads jsonb, senses jsonb, open_questions jsonb, forms jsonb)
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  s text := nullif(btrim(p_spelling), '');
begin
  if s is null then
    return;
  end if;
  if auth.uid() is not null then
    perform public.lexicon_spend(1);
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
  where w.headword = s or w.spellings @> array[s]
  order by w.lex_id
  limit 3;
  if found then
    return;
  end if;
  -- No exact match: try again with the sound-alike letters folded together.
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
  where public.lexicon_fold(w.headword) = public.lexicon_fold(s)
     or exists (select 1 from unnest(w.spellings) x where public.lexicon_fold(x) = public.lexicon_fold(s))
  order by w.lex_id
  limit 3;
end;
$$;

grant execute on function public.lexicon_word(text) to anon, authenticated;
revoke execute on function public.lexicon_fold(text) from public, anon, authenticated;
