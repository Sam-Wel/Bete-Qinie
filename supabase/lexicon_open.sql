-- For now the word lookups (lexicon_word: a word's ርባታ and ምሳሌ, with the Bible passages) are
-- open to everyone, signed out too. Samuel, 2026-12-20: "the ርባታ and ምሳሌ should be public for
-- now"; a subscription will lock them later. Run after lexicon_lockdown.sql; running it again
-- is safe.
--
-- A signed-in user's call still counts against the daily cap; a signed-out call can't be
-- counted (there is no user). The ርእስ game's functions (lexicon_head_quiz, lexicon_links)
-- stay signed-in only. To lock the lookups again: run lexicon_lockdown.sql once more, and
-- revoke execute on lexicon_word_of_day(date) from anon.
create or replace function public.lexicon_word(p_spelling text)
returns table (lex_id text, headword text, spellings text[], heads jsonb, senses jsonb, open_questions jsonb, forms jsonb)
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
begin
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
  where nullif(btrim(p_spelling), '') is not null
    and (w.headword = btrim(p_spelling) or w.spellings @> array[btrim(p_spelling)])
  order by w.lex_id
  limit 3;
end;
$$;

grant execute on function public.lexicon_word(text) to anon, authenticated;
