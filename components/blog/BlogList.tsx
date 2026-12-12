"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Heart, Search } from "lucide-react";
import type { BlogSummary } from "@/types/blog";
import { BlogCover } from "./BlogCover";
import { TopicPicker } from "./TopicPicker";
import styles from "./Blog.module.css";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata",
});

export function BlogList({ posts, compact = false }: { posts: BlogSummary[]; compact?: boolean }) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");
  const term = query.trim().toLowerCase();
  const topics = Array.from(new Set(posts.map((p) => p.category)));
  const filtered = posts.filter((p) =>
    (!topic || p.category === topic) &&
    (!term || [p.title, p.excerpt, p.category, ...p.tags, p.authorName ?? "Ishan Savaliya"]
      .join(" ").toLowerCase().includes(term))
  );
  const Heading = compact ? "h3" : "h2";

  if (!posts.length) return <p className="mt-6 text-os-muted">No articles available yet.</p>;
  return (
    <div className={styles.list}>
      {!compact && (
        <div className={styles.toolbar} role="search" aria-label="Blog">
          <label className={styles.search}>
            <Search size={18} aria-hidden="true" />
            <input type="search" aria-label="Search articles" placeholder="Search articles"
              value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          {topics.length > 1 && (
            <TopicPicker value={topic} topics={topics} onChange={setTopic} />
          )}
          <span role="status">{filtered.length} {filtered.length === 1 ? "article" : "articles"}</span>
        </div>
      )}
      {filtered.length === 0 && (
        <p className={styles.empty}>
          No matching articles.{" "}
          <button onClick={() => { setQuery(""); setTopic(""); }}>Clear filters</button>
        </p>
      )}
      {filtered.map((post, index) => {
        const lead = !compact && !term && !topic && index === 0;
        return (
          <article key={post.slug}>
            <Link href={`/blog/${encodeURIComponent(post.slug)}`} prefetch={false}
              className={styles.row} data-lead={lead} data-compact={compact}>
              {!compact && <BlogCover slug={post.slug} coverImage={post.coverImage} lead={lead} />}
              <div className={styles.copy}>
                <div className={styles.meta}>
                  {lead && <strong>Latest</strong>}
                  <span>{post.category}</span>
                  <time dateTime={post.publishedAt}>{dateFormat.format(new Date(post.publishedAt))}</time>
                  <span>{post.readingTime} min read</span>
                </div>
                <Heading>{post.title}</Heading>
                {!compact && post.excerpt && <p>{post.excerpt}</p>}
                {(post.authorName || !!post.likes) && (
                  <div className={styles.credit}>
                    {post.authorName && <span>By {post.authorName}</span>}
                    {!!post.likes && <span><Heart size={14} aria-label="Likes" /> {post.likes}</span>}
                  </div>
                )}
                {lead && (
                  <span className={styles.readLink}>Read article <ArrowUpRight size={18} aria-hidden="true" /></span>
                )}
              </div>
              {!lead && <ArrowUpRight className={styles.arrow} size={23} aria-hidden="true" />}
            </Link>
          </article>
        );
      })}
    </div>
  );
}
