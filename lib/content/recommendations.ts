import type { BlogSummary } from "@/types/blog";

function topics(post: BlogSummary) {
  return new Set([post.category, ...post.tags].map(topic => topic.trim().toLowerCase()).filter(Boolean));
}

export function recommendArticles(current: BlogSummary, newestFirst: readonly BlogSummary[]) {
  const interests = topics(current);
  // Stable sorting keeps recent posts first for ties, including posts with no shared topics.
  return newestFirst
    .filter(post => post.slug !== current.slug)
    .map(post => ({ post, score: [...topics(post)].filter(topic => interests.has(topic)).length }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ post }) => post);
}
