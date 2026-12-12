import type { Metadata } from "next";
import Link from "next/link";
import { Rss } from "lucide-react";
import { BlogList } from "@/components/blog/BlogList";
import styles from "@/components/blog/Blog.module.css";
import { getAllPosts } from "@/lib/content/blog";
import { JsonLd, breadcrumbJsonLd, blogJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "AI & Technology News — Ishan Savaliya",
  description:
    "Articles on AI agents, the Model Context Protocol (MCP), Next.js, React Server Components and modern full-stack engineering by Ishan Savaliya.",
  alternates: { canonical: "/blog" },
  openGraph: {
    type: "website",
    title: "AI & Technology News — Ishan Savaliya",
    description:
      "Writing on AI, agents, MCP, Next.js and modern full-stack engineering.",
    url: "/blog",
  },
  twitter: {
    card: "summary_large_image",
    title: "AI & Technology News — Ishan Savaliya",
    description:
      "Writing on AI, agents, MCP, Next.js and modern full-stack engineering.",
  },
};

// Revalidate so new posts published in the admin appear without a redeploy.
export const revalidate = 60;

export default async function BlogIndex() {
  const posts = await getAllPosts().catch(() => null);

  return (
    <div data-blog>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", url: "/" },
          { name: "Blog", url: "/blog" },
        ])}
      />
      {posts && posts.length > 0 && <JsonLd data={blogJsonLd(posts)} />}

      <header className={styles.masthead}>
        <div>
          <h1>AI &amp; Technology News</h1>
          <p>Model releases, developer tools and web technology explained by <Link href="/about">Ishan Savaliya</Link>.</p>
        </div>
        <a href="/rss.xml"><Rss size={16} aria-hidden="true" /> RSS</a>
      </header>
      {posts ? <BlogList posts={posts} /> : (
        <p role="status" className="mt-8 text-os-muted">
          Articles are temporarily unavailable. Please reload this page in a moment.
        </p>
      )}
    </div>
  );
}
