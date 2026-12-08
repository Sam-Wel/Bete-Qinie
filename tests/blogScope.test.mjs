import test from "node:test";
import assert from "node:assert/strict";
import { isEldersPost, isOwnPost, pickBlogView, postsInView } from "../src/util/blogPostScope.js";

const ME = "user-me";
const OTHER = "user-other";
const POSTS = [
  { id: 1, is_public: true, user_id: null }, // the fathers' example
  { id: 2, is_public: false, user_id: ME }, // mine
  { id: 3, is_public: false, user_id: ME },
  { id: 4, is_public: false, user_id: OTHER }, // someone else's: an editor can read it, but it is not shown
  { id: 5, is_public: undefined, user_id: null }, // before the ownership migration: neither
];
const ids = (posts) => posts.map((p) => p.id);

test("the fathers' ቅኔ are the public posts", () => {
  assert.deepEqual(ids(postsInView(POSTS, "elders", ME)), [1]);
  assert.equal(isEldersPost({ is_public: false }), false);
});

test("your ቅኔ are the posts you own, never someone else's", () => {
  assert.deepEqual(ids(postsInView(POSTS, "mine", ME)), [2, 3]);
  assert.deepEqual(ids(postsInView(POSTS, "mine", OTHER)), [4]);
  assert.deepEqual(ids(postsInView(POSTS, "mine", null)), [], "signed out owns nothing, not the ownerless posts");
  assert.equal(isOwnPost({ user_id: null }, null), false);
});

test("the admin list shows every post", () => {
  assert.deepEqual(ids(postsInView(POSTS, "all", ME)), [1, 2, 3, 4, 5]);
});

test("signed out, only the fathers' ቅኔ", () => {
  assert.equal(pickBlogView({ userId: null, chosen: "mine", mineCount: 3 }), "elders");
  assert.equal(pickBlogView({ userId: null, chosen: null, mineCount: 0 }), "elders");
});

test("signed in, your own ቅኔ first when you have any; a choice is kept", () => {
  assert.equal(pickBlogView({ userId: ME, chosen: null, mineCount: 2 }), "mine");
  assert.equal(pickBlogView({ userId: ME, chosen: null, mineCount: 0 }), "elders");
  assert.equal(pickBlogView({ userId: ME, chosen: "elders", mineCount: 2 }), "elders");
  assert.equal(pickBlogView({ userId: ME, chosen: "mine", mineCount: 0 }), "mine");
  assert.equal(pickBlogView({ userId: ME, chosen: "bogus", mineCount: 2 }), "mine");
});
