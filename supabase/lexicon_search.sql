-- Search the lexicon (Samuel, 2026-12-25): the dictionary page also shows words from the books,
-- found by spelling (sound-alike letters count as one) or by meaning (a Tigrinya, Amharic or
-- English gloss), and a verb's page lists the words of its root. Run after lexicon_open.sql and
-- lexicon_sound_alike.sql (it uses lexicon_fold); running it again is safe. Only the current
-- release. Open to everyone like lexicon_word; a signed-in call counts 1 against the daily cap.
-- No new index: the lexicon is a few thousand rows, a scan is quick.

-- lexicon_search(q, limit): spelling hits first (the exact spelling, then spellings that begin
-- with it, shorter headwords first), then meaning hits (a gloss, or one ";,፤፡፣"-separated piece
-- of it, equal to q, then a gloss that contains q). `match` is 'spelling' or 'meaning'.
-- lexicon_skeleton(text): the sound-alike fold, then every letter in its first order (ገበረ = ገብረ = ገቡሩ,
-- ተኣምር = ተአምር). A last spelling match in lexicon_search when the exact spelling finds nothing.
create or replace function public.lexicon_skeleton(p text)
returns text
language sql
immutable strict parallel safe
as $$
  select translate(public.lexicon_fold(p), 'ሁሂሃሄህሆሇሉሊላሌልሎሏሑሒሓሔሕሖሗሙሚማሜምሞሟሡሢሣሤሥሦሧሩሪራሬርሮሯሱሲሳሴስሶሷሹሺሻሼሽሾሿቁቂቃቄቅቆቇቊቋቌቍቑቒቓቔቕቖቚቛቜቝቡቢባቤብቦቧቩቪቫቬቭቮቯቱቲታቴትቶቷቹቺቻቼችቾቿኁኂኃኄኅኆኇኊኋኌኍኑኒናኔንኖኗኙኚኛኜኝኞኟኡኢኣኤእኦኧኩኪካኬክኮኯኲኳኴኵኹኺኻኼኽኾዂዃዄዅዉዊዋዌውዎዏዑዒዓዔዕዖዙዚዛዜዝዞዟዡዢዣዤዥዦዧዩዪያዬይዮዯዱዲዳዴድዶዷዹዺዻዼዽዾዿጁጂጃጄጅጆጇጉጊጋጌግጎጏጒጓጔጕጙጚጛጜጝጞጟጡጢጣጤጥጦጧጩጪጫጬጭጮጯጱጲጳጴጵጶጷጹጺጻጼጽጾጿፁፂፃፄፅፆፇፉፊፋፌፍፎፏፑፒፓፔፕፖፗፙፚ', 'ሀሀሀሀሀሀሀለለለለለለለሐሐሐሐሐሐሐመመመመመመመሠሠሠሠሠሠሠረረረረረረረሰሰሰሰሰሰሰሸሸሸሸሸሸሸቀቀቀቀቀቀቀቈቈቈቈቐቐቐቐቐቐቘቘቘቘበበበበበበበቨቨቨቨቨቨቨተተተተተተተቸቸቸቸቸቸቸኀኀኀኀኀኀኀኈኈኈኈነነነነነነነኘኘኘኘኘኘኘአአአአአአአከከከከከከከኰኰኰኰኸኸኸኸኸኸዀዀዀዀወወወወወወወዐዐዐዐዐዐዘዘዘዘዘዘዘዠዠዠዠዠዠዠየየየየየየየደደደደደደደዸዸዸዸዸዸዸጀጀጀጀጀጀጀገገገገገገገጐጐጐጐጘጘጘጘጘጘጘጠጠጠጠጠጠጠጨጨጨጨጨጨጨጰጰጰጰጰጰጰጸጸጸጸጸጸጸፀፀፀፀፀፀፀፈፈፈፈፈፈፈፐፐፐፐፐፐፐፘፘ')
$$;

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
  sk text;
  lo text;
  n int := least(greatest(coalesce(p_limit, 30), 1), 100);
begin
  if q is null then
    return;
  end if;
  -- Free: no lexicon_spend, so search and family never use up the daily limit.
  f := public.lexicon_fold(q);
  sk := public.lexicon_skeleton(q);
  lo := lower(q);
  return query
  with cur as (
    select w.lex_id, w.headword, w.spellings, w.heads, w.senses
    from public.lexicon_words w
    join public.lexicon_releases r on r.tag = w.release_tag and r.is_current
  ),
  spell as (
    select c.lex_id,
           min(case when public.lexicon_fold(s.x) = f then 0 else 1 end) as rk, 0 as near
    from cur c
    cross join lateral unnest(array_append(c.spellings, c.headword)) as s(x)
    where left(public.lexicon_fold(s.x), char_length(f)) = f
    group by c.lex_id
  ),
  skel as (
    -- near: how far the spelling is from the typed one (length gap, then letters that differ), so ገብረ comes
    -- before ገባር for ገበረ.
    select c.lex_id, 2 as rk,
           min(abs(char_length(s.x) - char_length(q)) * 100
               + (select count(*) from generate_series(1, least(char_length(s.x), char_length(q))) i
                  where substr(public.lexicon_fold(s.x), i, 1) <> substr(f, i, 1)))::int as near
    from cur c
    cross join lateral unnest(array_append(c.spellings, c.headword)) as s(x)
    where char_length(q) >= 3 and public.lexicon_skeleton(s.x) = sk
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
                 then 3 else 4 end) as rk, 0 as near
    from gl
    where position(lo in gl.t) > 0
    group by gl.lex_id
  ),
  hit as (
    select lex_id, rk, near from spell
    union all
    select lex_id, rk, near from skel
    union all
    select lex_id, rk, near from mean
  ),
  best as (
    select distinct on (hit.lex_id) hit.lex_id, hit.rk, hit.near from hit order by hit.lex_id, hit.rk, hit.near
  )
  select c.lex_id, c.headword, c.spellings, c.heads, c.senses,
         case when b.rk < 3 then 'spelling' else 'meaning' end
  from best b
  join cur c on c.lex_id = b.lex_id
  order by b.rk, b.near, char_length(c.headword), c.lex_id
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
