-- Search the lexicon (Samuel, 2026-12-25): the dictionary page also shows words from the books,
-- found by spelling (sound-alike letters count as one) or by meaning (a Tigrinya, Amharic or
-- English gloss), and a verb's page lists the words of its root. Run after lexicon_open.sql and
-- lexicon_sound_alike.sql (it uses lexicon_fold); running it again is safe. Only the current
-- release. Open to everyone like lexicon_word; a signed-in call counts 1 against the daily cap.
-- No new index: the lexicon is a few thousand rows, a scan is quick.

-- lexicon_search(q, limit): spelling hits first (the exact spelling, then spellings that begin
-- with it, shorter headwords first), then meaning hits (a gloss, or one ";,፤፡፣"-separated piece
-- of it, equal to q, then a gloss that contains q). `match` is 'spelling' or 'meaning'.
create or replace function public.lexicon_search(p_q text, p_limit int default 30)
returns table (lex_id text, headword text, spellings text[], heads jsonb, senses jsonb, "match" text)
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  q text := nullif(btrim(p_q), '');
  f text;
  lo text;
  n int := least(greatest(coalesce(p_limit, 30), 1), 100);
begin
  if q is null then
    return;
  end if;
  -- Free: no lexicon_spend, so search and family never use up the daily limit.
  f := public.lexicon_fold(q);
  lo := lower(q);
  return query
  with cur as (
    select w.lex_id, w.headword, w.spellings, w.heads, w.senses
    from public.lexicon_words w
    join public.lexicon_releases r on r.tag = w.release_tag and r.is_current
  ),
  spell as (
    select c.lex_id,
           min(case when public.lexicon_fold(s.x) = f then 0 else 1 end) as rk
    from cur c
    cross join lateral unnest(array_append(c.spellings, c.headword)) as s(x)
    where left(public.lexicon_fold(s.x), char_length(f)) = f
    group by c.lex_id
  ),
  gl as (
    select c.lex_id, g.t
    from cur c
    cross join lateral (
      select lower(v #>> '{}') as t
      from jsonb_path_query(c.senses, '$[*].gloss.*[*].text') as v
    ) g
    where char_length(q) >= 2 and g.t is not null
  ),
  mean as (
    select gl.lex_id,
           min(case
                 when gl.t = lo
                   or exists (select 1 from regexp_split_to_table(gl.t, '\s*[;,፤፡፣]\s*') p where p = lo)
                 then 2 else 3 end) as rk
    from gl
    where position(lo in gl.t) > 0
    group by gl.lex_id
  ),
  hit as (
    select lex_id, rk from spell
    union all
    select lex_id, rk from mean
  ),
  best as (
    select hit.lex_id, min(hit.rk) as rk from hit group by hit.lex_id
  )
  select c.lex_id, c.headword, c.spellings, c.heads, c.senses,
         case when b.rk < 2 then 'spelling' else 'meaning' end
  from best b
  join cur c on c.lex_id = b.lex_id
  order by b.rk, char_length(c.headword), c.lex_id
  limit n;
end;
$$;

-- lexicon_family(lex_id): the words of a verb's root (the words whose senses name that verb as
-- their root) and the verb itself first: lex_id, headword, pos, the first Tigrinya, Amharic and
-- English meaning. At most 200.
create or replace function public.lexicon_family(p_lex_id text)
returns table (lex_id text, headword text, pos text, gloss_ti text, gloss_am text, gloss_en text, is_self boolean)
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  id text := nullif(btrim(p_lex_id), '');
begin
  if id is null then
    return;
  end if;
  -- Free: no lexicon_spend, so search and family never use up the daily limit.
  return query
  select w.lex_id, w.headword,
         w.senses #>> '{0,pos}',
         jsonb_path_query_first(w.senses, '$[*].gloss.ti[*].text') #>> '{}',
         jsonb_path_query_first(w.senses, '$[*].gloss.am[*].text') #>> '{}',
         jsonb_path_query_first(w.senses, '$[*].gloss.en[*].text') #>> '{}',
         w.lex_id = id
  from public.lexicon_words w
  join public.lexicon_releases r on r.tag = w.release_tag and r.is_current
  where w.lex_id = id
     or w.senses @> jsonb_build_array(jsonb_build_object('root', jsonb_build_array(jsonb_build_object('id', id))))
  order by (w.lex_id = id) desc, w.headword, w.lex_id
  limit 200;
end;
$$;

revoke execute on function public.lexicon_search(text, int) from public, anon, authenticated;
revoke execute on function public.lexicon_family(text) from public, anon, authenticated;
grant execute on function public.lexicon_search(text, int) to anon, authenticated;
grant execute on function public.lexicon_family(text) to anon, authenticated;
