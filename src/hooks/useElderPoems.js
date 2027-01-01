import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

// The fathers' published ቅኔ (ቅኔ አበው), to link a verse on የቅኔ ቤቶች to its poem. Never
// anyone's private one.
export function useElderPoems(wanted) {
  const [posts, setPosts] = useState([]);
  useEffect(() => {
    if (!wanted) return undefined;
    let live = true;
    supabase
      .from("blog_posts")
      .select("id,title,content,is_published")
      .eq("is_public", true)
      .then(({ data }) => live && setPosts((data || []).filter((p) => p.is_published !== false)));
    return () => {
      live = false;
    };
  }, [wanted]);
  return posts;
}
