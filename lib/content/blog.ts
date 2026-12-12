// SERVER-ONLY: reads blog posts from Supabase, falling back to the bundled
// file-based posts only when the database is unconfigured.
import { cache } from "react";
import type { BlogPost, BlogComment, BlogSummary } from "@/types/blog";
import { POSTS as FILE_POSTS } from "@/content/posts";
import { createPublicClient } from "./public";
import { createServerSupabase } from "@/lib/supabase/server";

interface BlogRow {
  slug: string;
  title: string;
  excerpt: string | null;
  body: string | null;
  tags: string[] | null;
  cover_image: string | null;
  reading_time: number | null;
  created_at: string;
  published_at: string | null;
  author_name: string | null;
  author_url: string | null;
  likes: number | null;
}

const FALLBACK_GRADIENT =
  "radial-gradient(120% 120% at 70% 20%, #3a2b6b 0%, #1b1d4e 40%, #0a0c1f 100%)";

/** cover_image can hold a CSS gradient OR an image URL/path — tell them apart. */
function isImageUrl(v: string | null | undefined): v is string {
  if (!v) return false;
  if (v.startsWith("/")) return !v.startsWith("//");
  if (!/^https?:\/\//i.test(v)) return false;
  try {
    return Boolean(new URL(v).hostname);
  } catch {
    return false;
  }
}

function summary(r: Omit<BlogRow, "body" | "author_url">): BlogSummary {
  return {
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt ?? "",
    tags: r.tags ?? [],
    category: r.tags?.[0] ?? "Article",
    publishedAt: r.published_at ?? r.created_at,
    readingTime: r.reading_time ?? 5,
    coverImage: isImageUrl(r.cover_image) ? r.cover_image : undefined,
    authorName: r.author_name ?? undefined,
    likes: r.likes ?? 0,
  };
}

export async function getAllPosts(limit?: number): Promise<BlogSummary[]> {
  const supabase = createPublicClient();
  if (!supabase) {
    return sortByDate(FILE_POSTS).slice(0, limit).map((p) => ({
      slug: p.slug, title: p.title, excerpt: p.excerpt, tags: p.tags,
      category: p.category, publishedAt: p.publishedAt, readingTime: p.readingTime,
      coverImage: p.coverImage, authorName: p.authorName, likes: p.likes,
    }));
  }

  const query = supabase
    .from("blogs")
    .select("slug,title,excerpt,tags,cover_image,reading_time,published_at,created_at,author_name,likes")
    .eq("published", true)
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  const { data, error } = await (limit === undefined ? query : query.limit(limit));
  if (error) throw new Error("Could not load published articles");
  return (data ?? []).map(summary);
}

// Share the published article between metadata and page rendering in this request.
export const getPostBySlug = cache(async (slug: string): Promise<BlogPost | null> => {
  const supabase = await createServerSupabase();
  if (!supabase) return FILE_POSTS.find((p) => p.slug === slug) ?? null;

  const { data, error } = await supabase
    .from("blogs")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (error) throw new Error("Could not load article");
  if (!data) return null;
  const row = data as BlogRow;
  return {
    ...summary(row),
    body: row.body ?? "",
    authorUrl: row.author_url ?? undefined,
    coverGradient: isImageUrl(row.cover_image) ? FALLBACK_GRADIENT : row.cover_image ?? FALLBACK_GRADIENT,
  };
});

/** Slugs for generateStaticParams — uses file posts so the build never needs DB. */
export function staticSlugs() {
  return FILE_POSTS.map((p) => ({ slug: p.slug }));
}

function sortByDate(posts: BlogPost[]) {
  return [...posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

/** Comments for a post (newest first). Empty when DB is unconfigured. */
export async function getCommentsBySlug(slug: string): Promise<BlogComment[]> {
  const supabase = await createServerSupabase();
  if (!supabase) return [];
  const { data } = await supabase
    .from("comments")
    .select("*")
    .eq("post_slug", slug)
    .order("created_at", { ascending: false });
  return (data ?? []).map((r) => ({
    id: r.id,
    postSlug: r.post_slug,
    name: r.name,
    body: r.body,
    createdAt: r.created_at,
  }));
}
