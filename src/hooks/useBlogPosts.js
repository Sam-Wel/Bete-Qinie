import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { supabase } from "../lib/supabaseClient";
import { isEldersPost, isOwnPost, pickBlogView, postsInView } from "../util/blogPostScope";

const PAGE_SIZE = 9;

// includeDrafts: true for the admin list (shows everything), false for
// public-facing views (hides unpublished posts). Filtering happens
// client-side after fetch, rather than in the query, so this keeps working
// even before the is_published column migration has been run (an
// unmigrated row simply has post.is_published === undefined, which passes
// the "!== false" check below).
//
// view: "all" for the admin list. On ቅኔ አበው: "mine" (the signed-in person's own ቅኔ),
// "elders" (the fathers' examples), or null to let pickBlogView choose. userId is the
// signed-in account: what the database returns depends on it, so the posts are
// fetched again when it changes.
export function useBlogPosts({ includeDrafts = false, view = "all", userId = null } = {}) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterContentType, setFilterContentType] = useState("");
  // The page number belongs to one view, search and type; another starts at page 1.
  const [paging, setPaging] = useState({ key: "", page: 1 });
  const latestRequest = useRef(0);

  const fetchPosts = useCallback(async () => {
    const request = ++latestRequest.current;
    setLoading(true);
    setFetchError(null);

    const { data, error } = await supabase
      .from("blog_posts")
      .select("*")
      .order("created_date", { ascending: false });

    // A newer fetch has started (someone signed in or out): its answer is the one to keep.
    if (request !== latestRequest.current) return;

    if (error) {
      console.error("Error fetching blog posts:", error);
      setFetchError("Failed to load blog posts.");
    } else {
      setPosts(includeDrafts ? data : data.filter((post) => post.is_published !== false));
    }
    setLoading(false);
  }, [includeDrafts]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts, userId]);

  const mineCount = useMemo(() => posts.filter((post) => isOwnPost(post, userId)).length, [posts, userId]);
  const eldersCount = useMemo(() => posts.filter(isEldersPost).length, [posts]);
  const activeView = view === "all" ? "all" : pickBlogView({ userId, chosen: view, mineCount });

  const filteredPosts = useMemo(() => {
    let filtered = postsInView(posts, activeView, userId);

    if (searchQuery) {
      filtered = filtered.filter(
        (post) =>
          (post.title || "").toLowerCase().includes(searchQuery) ||
          (post.content || "").toLowerCase().includes(searchQuery) ||
          (post.written_by || "").toLowerCase().includes(searchQuery)
      );
    }

    if (filterContentType) {
      filtered = filtered.filter((post) => post.content_type === filterContentType);
    }

    return filtered;
  }, [posts, activeView, userId, searchQuery, filterContentType]);

  // Takes raw values (not DOM events) since callers are RN TextInput/Picker.
  const handleSearch = (value) => setSearchQuery(value.toLowerCase());
  const handleFilterContentType = (value) => setFilterContentType(value);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / PAGE_SIZE));
  const pagingKey = [activeView, searchQuery, filterContentType].join("\u0000");
  // After a delete the last page can be gone; show the one before it.
  const currentPage = Math.min(paging.key === pagingKey ? paging.page : 1, totalPages);
  const paginatedPosts = filteredPosts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const nextPage = () => setPaging({ key: pagingKey, page: Math.min(currentPage + 1, totalPages) });
  const prevPage = () => setPaging({ key: pagingKey, page: Math.max(currentPage - 1, 1) });

  const deletePost = async (id) => {
    const { error } = await supabase.from("blog_posts").delete().eq("id", id);
    if (error) {
      console.error("Error deleting blog post:", error);
      return false;
    }
    setPosts((prev) => prev.filter((post) => post.id !== id));
    return true;
  };

  return {
    posts,
    filteredPosts,
    paginatedPosts,
    page: currentPage,
    totalPages,
    nextPage,
    prevPage,
    loading,
    fetchError,
    searchQuery,
    filterContentType,
    handleSearch,
    handleFilterContentType,
    deletePost,
    view: activeView,
    mineCount,
    eldersCount,
  };
}
