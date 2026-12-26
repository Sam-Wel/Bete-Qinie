-- Faster dictionary search (2026-12-26). Run once in the Supabase SQL editor, after lexicon_search.sql.
-- Every word keeps its search keys ready in three stored columns (filled by Postgres on insert, so the
-- import script needs no change): the sound-alike spellings, the consonant-only spellings, and all its
-- meanings as one lower-case text. lexicon_search then compares stored text instead of re-reading every
-- word's JSON on each keystroke. Same results and order as before, plus consonant-only prefixes
-- (ገበ finds ገብረ). It returns up to p_limit spelling matches and up to p_limit meaning matches.

create or replace function public.lexicon_fold_all(p_spellings text[], p_headword text)
returns text[] language sql immutable parallel safe
as $$ select array(select distinct public.lexicon_fold(x) from unnest(array_append(p_spellings, p_headword)) x where x is not null) $$;

create or replace function public.lexicon_skel_all(p_spellings text[], p_headword text)
returns text[] language sql immutable parallel safe
as $$ select array(select distinct public.lexicon_skeleton(x) from unnest(array_append(p_spellings, p_headword)) x where x is not null) $$;

-- '¦piece¦piece¦…¦': every gloss text, and each part of it split at ; , ፤ ፡ ፣ (for "exact meaning" ranking).
create or replace function public.lexicon_gloss_text(p_senses jsonb)
returns text language sql immutable parallel safe
as $$
  select '¦' || coalesce(string_agg(p, '¦'), '') || '¦'
  from (
    select distinct btrim(p) as p
    from jsonb_path_query(coalesce(p_senses, '[]'::jsonb), '$[*].gloss.*[*].text') v
    cross join lateral (select lower(v #>> '{}') as t) g
    cross join lateral (select g.t union all select regexp_split_to_table(g.t, '\s*[;,፤፡፣]\s*')) s(p)
    where btrim(p) <> ''
  ) x
$$;

alter table public.lexicon_words
  add column if not exists search_fold text[] generated always as (public.lexicon_fold_all(spellings, headword)) stored,
  add column if not exists search_skel text[] generated always as (public.lexicon_skel_all(spellings, headword)) stored,
  add column if not exists search_gloss text generated always as (public.lexicon_gloss_text(senses)) stored;

create or replace function public.lexicon_search(p_q text, p_limit int default 30)
returns table (lex_id text, headword text, spellings text[], heads jsonb, senses jsonb, "match" text)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
#variable_conflict use_column
declare
  q text := nullif(btrim(p_q), '');
  f text;
  sk text;
  lo text;
  n int := least(greatest(coalesce(p_limit, 30), 1), 100);
begin
  if q is null then
    return;
  end if;
  -- Free: no lexicon_spend, so search never uses up the daily limit.
  f := public.lexicon_fold(q);
  sk := public.lexicon_skeleton(q);
  lo := lower(q);
  return query
  select h.lex_id, h.headword, h.spellings, h.heads, h.senses, h.m
  from (
    select t.*, row_number() over (partition by t.m order by t.o) as k
    from (
  select z.*, row_number() over (order by z.rk, z.near, char_length(z.headword), z.lex_id) as o from (
  with cur as (
    select w.*
    from public.lexicon_words w
    join public.lexicon_releases r on r.tag = w.release_tag and r.is_current
  ),
  scored as (
    select c.lex_id,
           case
             when f = any (c.search_fold) then 0
             when exists (select 1 from unnest(c.search_fold) x where left(x, char_length(f)) = f) then 1
             when char_length(q) >= 2 and exists (select 1 from unnest(c.search_skel) x where left(x, char_length(sk)) = sk) then 2
             when char_length(q) >= 2 and position('¦' || lo || '¦' in c.search_gloss) > 0 then 3
             when char_length(q) >= 2 and position(lo in c.search_gloss) > 0 then 4
           end as rk
    from cur c
  )
  select c.lex_id, c.headword, c.spellings, c.heads, c.senses,
         case when s.rk < 3 then 'spelling' else 'meaning' end as m, s.rk, d.near
  from scored s
  join cur c on c.lex_id = s.lex_id
  -- near (consonant matches only, worked out for the hits alone): length gap, then letters that differ,
  -- so ገብረ comes before ገባር for ገበረ.
  cross join lateral (
    select case when s.rk <> 2 then 0 else
      (select min(abs(char_length(x) - char_length(f)) * 100
         + (select count(*) from generate_series(1, least(char_length(x), char_length(f))) i
            where substr(x, i, 1) <> substr(f, i, 1)))
       from unnest(c.search_fold) x) end as near
  ) d
  where s.rk is not null
  ) z
    ) t
  ) h
  -- Up to n of each kind, spellings first: a Tigrinya/Amharic word typed is matched by meaning too.
  where h.k <= n
  order by h.m desc, h.o;
end;
$$;

revoke execute on function public.lexicon_search(text, int) from public, anon, authenticated;
grant execute on function public.lexicon_search(text, int) to anon, authenticated;
