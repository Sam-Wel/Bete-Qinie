// Whose ቅኔ a post is (supabase/blog_post_ownership.sql). A public post (is_public) is one
// of the ቅኔ አበው examples, the church fathers' and elders', with no owner. A private post
// belongs to the account in user_id. Editors can read everyone's posts, so "mine" checks
// the owner, never only is_public.
export const BLOG_VIEWS = ["mine", "elders"];

export const isEldersPost = (post) => post.is_public === true;
export const isOwnPost = (post, userId) => Boolean(userId) && post.user_id === userId;

// The view ቅኔ አበው shows. Signed out there are only the fathers' ቅኔ. Signed in, the view
// last chosen, or else the person's own ቅኔ when they have any.
export function pickBlogView({ userId, chosen, mineCount }) {
  if (!userId) return "elders";
  if (BLOG_VIEWS.includes(chosen)) return chosen;
  return mineCount > 0 ? "mine" : "elders";
}

// view: "all" (the admin list), "mine" or "elders".
export function postsInView(posts, view, userId) {
  if (view === "elders") return posts.filter(isEldersPost);
  if (view === "mine") return posts.filter((post) => isOwnPost(post, userId));
  return posts;
}
