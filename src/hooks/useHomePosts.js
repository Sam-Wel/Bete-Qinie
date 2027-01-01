import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { fathersPick } from "../lib/homeWeek";

const DAY = 864e5;
const HISTORY_DAYS = 100; // a little more than the longest days chart (84)

// What the home page needs from blog_posts, and no more:
//  - ownPosts: the signed-in user's own posts, only id, user_id and date, for the last
//    HISTORY_DAYS days ("Written today" and the days chart/streak). Never anyone else's private post.
//  - fathers: today's pick from the public ቅኔ አበው. Only the ids of the public, published posts are
//    listed; the one picked is then fetched whole.
// { ownPosts: null when signed out, fathers: post | null, loading }
export function useHomePosts(userId, now) {
  const [state, setState] = useState({ ownPosts: null, ownReadFor: null, ids: null, loading: true });
  const [father, setFather] = useState({ id: null, post: null });

  useEffect(() => {
    let live = true;
    (async () => {
      const since = new Date(Date.now() - HISTORY_DAYS * DAY).toISOString();
      const [own, pub] = await Promise.all([
        userId
          ? supabase.from("blog_posts").select("id,user_id,created_date").eq("user_id", userId).gte("created_date", since)
          : Promise.resolve({ data: null }),
        supabase.from("blog_posts").select("id,is_public,is_published").eq("is_public", true),
      ]);
      if (!live) return;
      setState({
        ownPosts: userId ? (own.error ? [] : own.data || []) : null,
        ownReadFor: userId && !own.error ? userId : null,
        ids: pub.error ? [] : (pub.data || []).filter((p) => p.is_published !== false),
        loading: false,
      });
    })();
    return () => {
      live = false;
    };
  }, [userId]);

  const pickId = state.ids ? fathersPick(state.ids, now)?.id ?? null : null;
  useEffect(() => {
    if (pickId == null) {
      setFather({ id: null, post: null });
      return undefined;
    }
    let live = true;
    supabase
      .from("blog_posts")
      .select("id,title,content,content_type,is_public")
      .eq("id", pickId)
      .eq("is_public", true)
      .maybeSingle()
      .then(({ data }) => live && setFather({ id: pickId, post: data || null }));
    return () => {
      live = false;
    };
  }, [pickId]);

  return { ownPosts: state.ownPosts, ownRead: Boolean(userId) && state.ownReadFor === userId, fathers: father.id === pickId ? father.post : null, loading: state.loading };
}
