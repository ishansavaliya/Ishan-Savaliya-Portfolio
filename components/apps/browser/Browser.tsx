"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Lock,
  Home,
  ExternalLink,
} from "lucide-react";
import { getContent } from "@/lib/content";

const c = getContent();

interface BookmarkPost { title: string; path: string }

interface Bookmark {
  label: string;
  /** External link opens in a new browser tab. */
  url: string;
  color: string;
  initial: string;
}

/** External profiles — open in a real new tab (these block iframing). */
const EXTERNAL: Bookmark[] = [
  { label: "GitHub", url: "https://github.com/ishansavaliya", color: "#24292e", initial: "GH" },
  { label: "LinkedIn", url: "https://linkedin.com/in/iamishansavaliya", color: "#0a66c2", initial: "in" },
  { label: "LeetCode", url: "https://leetcode.com/u/ishansavaliya", color: "#ffa116", initial: "LC" },
  { label: "Codolio", url: "https://codolio.com/profile/ishansavaliya", color: "#6366f1", initial: "Co" },
  { label: "Farmzy", url: "https://www.farmzy.studio", color: "#16a34a", initial: "Fz" },
];

/** Internal site pages — these CAN be embedded in the in-OS browser iframe. */
const INTERNAL = [
  { label: "About", path: "/about" },
  { label: "Projects", path: "/projects" },
  { label: "Experience", path: "/experience" },
  { label: "Skills", path: "/skills" },
  { label: "Blog", path: "/blog" },
  { label: "Contact", path: "/contact" },
];

export function Browser() {
  // path: internal site page (iframe). external: proxied URL. null: start page.
  const [path, setPath] = useState<string | null>(null);
  const [external, setExternal] = useState<string | null>(null);
  const [omnibox, setOmnibox] = useState("");
  const [recent, setRecent] = useState<BookmarkPost[]>([]);

  // Use the public feed so the OS never ships a stale copy of article bodies.
  useEffect(() => {
    const controller = new AbortController();
    async function loadRecent() {
      const response = await fetch("/rss.xml", { signal: controller.signal });
      if (!response.ok) return;
      const feed = new DOMParser().parseFromString(await response.text(), "application/xml");
      const items = Array.from(feed.querySelectorAll("item")).slice(0, 3);
      setRecent(items.flatMap((item) => {
        const title = item.querySelector("title")?.textContent;
        const link = item.querySelector("link")?.textContent;
        if (!title || !link) return [];
        const path = new URL(link, window.location.origin).pathname;
        return path.startsWith("/blog/") ? [{ title, path }] : [];
      }));
    }
    // The Blog shortcut is always available, including when the feed is offline.
    loadRecent().catch(() => {});
    return () => controller.abort();
  }, []);

  function navigate(input: string) {
    const q = input.trim();
    if (!q) return;
    const looksLikeUrl =
      /^https?:\/\//i.test(q) || /^[\w-]+\.[a-z]{2,}/i.test(q);
    // Searches use DuckDuckGo's no-JS HTML endpoint — it proxies cleanly
    // in-window with real, clickable results (Google blocks framing).
    const url = looksLikeUrl
      ? q.startsWith("http")
        ? q
        : `https://${q}`
      : `https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`;

    setPath(null);
    setExternal(`/api/proxy?url=${encodeURIComponent(url)}`);
    setOmnibox(looksLikeUrl ? url : q);
  }

  function goHome() {
    setPath(null);
    setExternal(null);
    setOmnibox("");
  }

  const displayUrl = external
    ? omnibox
    : path
      ? `ishansavaliya.me${path}`
      : "ishan://start";

  return (
    <div className="relative flex h-full flex-col">
      {/* chrome */}
      <div className="flex h-14 shrink-0 items-center gap-2 border-b border-glass-border px-3">
        <div className="flex gap-1 text-os-muted">
          <button
            onClick={goHome}
            className="rounded p-1 hover:bg-white/10"
            aria-label="Back"
          >
            <ArrowLeft size={18} />
          </button>
          <ArrowRight size={18} className="opacity-40" />
          <button
            onClick={() => external && setExternal(external + "&_=" + Date.now())}
            className="rounded p-1 hover:bg-white/10"
            aria-label="Reload"
          >
            <RotateCw size={15} />
          </button>
          <button
            onClick={goHome}
            className="rounded p-1 hover:bg-white/10"
            aria-label="Home"
          >
            <Home size={16} />
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            navigate(omnibox);
          }}
          className="flex flex-1 items-center gap-2 rounded-full bg-white/8 px-3 py-1.5 text-sm text-os-fg/80"
        >
          <Lock size={12} className="text-accent-green" />
          <input
            aria-label="Search or enter a URL"
            value={omnibox}
            onChange={(e) => setOmnibox(e.target.value)}
            placeholder={path || "Search or type a URL"}
            className="selectable w-full bg-transparent outline-none placeholder:text-os-muted"
          />
        </form>
        {(path || external) && (
          <a
            href={external ? new URLSearchParams(external.split("?")[1]).get("url") ?? "/" : path!}
            target="_blank"
            rel="noreferrer"
            className="rounded p-1 text-os-muted hover:bg-white/10"
            title="Open in new tab"
          >
            <ExternalLink size={15} />
          </a>
        )}
      </div>

      {external ? (
        // Real external site via the best-effort proxy.
        <iframe
          key={external}
          src={external}
          title="Web"
          className="flex-1 border-0 bg-white"
          sandbox="allow-same-origin allow-forms"
        />
      ) : path ? (
        // In-OS browsing of our own crawlable pages.
        <iframe
          src={path}
          title={displayUrl}
          className="flex-1 border-0 bg-white"
        />
      ) : (
        // Start page.
        <div className="os-scroll flex-1 overflow-y-auto p-8">
          <div className="mx-auto max-w-2xl">
            <h1 className="mb-1 text-center text-3xl font-semibold tracking-tight">
              {c.profile.name}
            </h1>
            <p className="mb-8 text-center text-sm text-os-muted">
              {c.profile.title}
            </p>

            {/* internal pages — open in iframe */}
            <div className="mb-8">
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-os-muted">
                Portfolio
              </h2>
              <div className="grid grid-cols-3 gap-2 @min-[780px]:grid-cols-6">
                {INTERNAL.map((p) => (
                  <button
                    key={p.path}
                    onClick={() => { setOmnibox(""); setPath(p.path); }}
                    className="rounded-xl bg-white/5 px-2 py-3 text-sm ring-1 ring-glass-border hover:text-accent"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* external profiles — open in a new tab */}
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-os-muted">
              Around the web
            </h2>
            <div className="grid grid-cols-3 gap-4 @min-[580px]:grid-cols-5">
              {EXTERNAL.map((b) => (
                <a
                  key={b.label}
                  href={b.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex flex-col items-center gap-2"
                >
                  <span
                    className="flex h-16 w-16 items-center justify-center rounded-2xl text-lg font-bold text-white ring-1 ring-white/15 transition group-hover:scale-105"
                    style={{ background: b.color }}
                  >
                    {b.initial}
                  </span>
                  <span className="text-xs text-os-fg/80">{b.label}</span>
                </a>
              ))}
            </div>

            {/* Public blog shortcuts are read-only. */}
            {recent.length > 0 && (
              <section className="mt-8">
                <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-os-muted">
                  AI &amp; Technology News
                </h2>
                {recent.map((post) => (
                  <button
                    key={post.path}
                    onClick={() => { setOmnibox(""); setPath(post.path); }}
                    className="flex w-full items-center justify-between gap-4 border-t border-glass-border py-3 text-left text-sm hover:text-accent"
                  >
                    {post.title}
                    <ArrowRight size={16} className="shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </section>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
