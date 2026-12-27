-- The stored search columns on lexicon_words (lexicon_search_fast.sql) call these
-- helpers on every insert, so the admin import (role: authenticated) must be able
-- to run them. They only fold text; they read and write nothing.
grant execute on function public.lexicon_fold(text) to authenticated;
grant execute on function public.lexicon_skeleton(text) to authenticated;
grant execute on function public.lexicon_fold_all(text[], text) to authenticated;
grant execute on function public.lexicon_skel_all(text[], text) to authenticated;
grant execute on function public.lexicon_gloss_text(jsonb) to authenticated;
