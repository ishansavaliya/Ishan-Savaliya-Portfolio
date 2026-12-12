import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { SEED } from "@/lib/content/seed";
import { getAllPosts } from "@/lib/content/blog";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getAllPosts();

  const staticRoutes = [
    "",
    "/about",
    "/projects",
    "/experience",
    "/skills",
    "/blog",
    "/contact",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: path === "/blog" || path === "" ? "daily" as const : "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));

  const projectRoutes = SEED.projects.map((p) => ({
    url: `${SITE_URL}/projects/${p.id}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const blogRoutes = posts.map((p) => ({
    url: `${SITE_URL}/blog/${encodeURIComponent(p.slug)}`,
    lastModified: new Date(p.publishedAt),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...projectRoutes, ...blogRoutes];
}
