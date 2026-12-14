import assert from "node:assert/strict";
import test from "node:test";
import { recommendArticles } from "./recommendations.ts";

const current = { slug: "current", category: "AI", tags: ["Agents", "Routing"] };

test("ranks unique shared topics first, preserving newest-first order for ties", () => {
  const recent = { slug: "recent", category: "Web", tags: [] };
  const category = { slug: "category", category: "ai", tags: ["AI"] };
  const tag = { slug: "tag", category: "Backend", tags: [" Agents "] };
  const both = { slug: "both", category: "AI", tags: ["routing"] };
  const posts = Object.freeze([current, recent, category, tag, both]);
  assert.deepEqual(recommendArticles(current, posts), [both, category, tag]);
});

test("fills remaining places with recent articles and never recommends the current slug", () => {
  const recent = { slug: "recent", category: "Web", tags: [] };
  const older = { slug: "older", category: "Web", tags: [] };
  const match = { slug: "match", category: "AI", tags: [] };
  assert.deepEqual(recommendArticles(current, [recent, { ...current }, older, match]), [match, recent, older]);
  assert.deepEqual(recommendArticles(current, [current]), []);
  assert.deepEqual(recommendArticles(current, []), []);
});
