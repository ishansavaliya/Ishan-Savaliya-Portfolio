"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Search, Trash2 } from "lucide-react";
import { deleteBlog, togglePublish } from "../actions";
import styles from "../Admin.module.css";

export interface Blog {
  id: string;
  slug: string;
  title: string;
  published: boolean;
}

export function PostList({ posts, draftsOnly }: { posts: Blog[]; draftsOnly: boolean }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState(draftsOnly ? "Drafts" : "All");
  const drafts = posts.filter((post) => !post.published).length;
  const filters = { All: posts.length, Drafts: drafts, Published: posts.length - drafts };
  const term = query.trim().toLowerCase();
  const matches = posts.filter((post) =>
    (status === "All" || post.published === (status === "Published")) &&
    (post.title + " " + post.slug).toLowerCase().includes(term)
  );
  return (
    <>
      <div className={styles.filters}>
        <div role="group" aria-label="Post status">
          {Object.entries(filters).map(([key, count]) => (
            <button key={key} aria-pressed={status === key} onClick={() => setStatus(key)}>
              {key} <small>{count}</small>
            </button>
          ))}
        </div>
        <label>
          <Search size={17} />
          <input type="search" placeholder="Search posts" aria-label="Search posts"
            value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
      </div>
      <div className={styles.posts}>
        {matches.map((post) => (
          <article key={post.id}>
            <Link href={"/is-control-portal/blogs/" + post.id} prefetch={false}>
              <strong>{post.title}</strong>
              <small>/blog/{post.slug}</small>
            </Link>
            <span className={styles.status} data-live={post.published}>
              {post.published ? "Published" : "Draft"}
            </span>
            <div>
              {post.published && (
                <>
                  <Link href={"/blog/" + encodeURIComponent(post.slug)} target="_blank" rel="noopener"
                    aria-label={"View " + post.title}><ExternalLink size={16} /></Link>
                  <form action={togglePublish.bind(null, post.id, false)}>
                    <button aria-label={"Unpublish " + post.title}>Unpublish</button>
                  </form>
                </>
              )}
              <Link href={"/is-control-portal/blogs/" + post.id} prefetch={false}
                aria-label={(post.published ? "Edit " : "Review ") + post.title}>
                {post.published ? "Edit" : "Review"}
              </Link>
              <form action={deleteBlog.bind(null, post.id)}
                onSubmit={(event) => {
                  if (!window.confirm(`Delete “${post.title}”? This cannot be undone.`)) event.preventDefault();
                }}>
                <button aria-label={"Delete " + post.title}><Trash2 size={16} /></button>
              </form>
            </div>
          </article>
        ))}
        {matches.length === 0 && (
          <p role="status">{posts.length ? "No matching posts. Try another title or filter." : "Your first draft will appear here."}</p>
        )}
      </div>
    </>
  );
}
