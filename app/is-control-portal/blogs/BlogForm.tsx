"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
  FilePenLine, Loader2,
  UploadCloud,
  Eye,
  Save,
  X,
} from "lucide-react";
import { unstable_rethrow } from "next/navigation";
import { saveBlog } from "../actions";
import {
  COVER_FORMAT_ERROR, COVER_LIMIT, COVER_TYPES, POST_SIZE_ERROR,
  coverMatchesType, coverSizeError, validatePost,
} from "./validation";
import { Skeleton } from "@/components/shared/Skeleton";
import { CopyPrompt } from "./PostActions";
import { parseDraft, type ReviewedDraft, type Research } from "./draft";
import { generateDraft } from "./generate";
import styles from "../Admin.module.css";
import { Markdown } from "@/components/blog/Markdown";

interface BlogData {
  id?: string;
  slug?: string;
  title?: string;
  excerpt?: string;
  body?: string;
  tags?: string[];
  published?: boolean;
  authorName?: string;
  authorUrl?: string;
  coverImage?: string;
  publishedAt?: string; // ISO or yyyy-mm-dd
  readingTime?: number;
  likes?: number;
}

const field =
  "w-full rounded-lg bg-white/6 px-3 py-2.5 text-[15px] outline-none ring-1 ring-white/10 focus:ring-2 focus:ring-accent placeholder:text-os-muted";
const labelCls = "mb-1 block text-sm text-os-muted";

export function BlogForm({ blog }: { blog?: BlogData }) {
  const [slug, setSlug] = useState(blog?.slug ?? "");
  const [research, setResearch] = useState<Research>();
  const [coverBrief, setCoverBrief] = useState("");
  const [title, setTitle] = useState(blog?.title ?? "");
  const [excerpt, setExcerpt] = useState(blog?.excerpt ?? "");
  const [tags, setTags] = useState(blog?.tags?.join(", ") ?? "");
  const [body, setBody] = useState(blog?.body ?? "");
  const [authorName, setAuthorName] = useState(blog?.authorName ?? "Ishan Savaliya");
  const [authorUrl, setAuthorUrl] = useState(
    blog?.authorUrl ?? "https://www.ishansavaliya.me"
  );
  const [coverImage, setCoverImage] = useState(blog?.coverImage ?? "");
  const [publishedAt, setPublishedAt] = useState(
    blog?.publishedAt ? blog.publishedAt.slice(0, 10) : ""
  );
  const [readingTime, setReadingTime] = useState(
    blog?.readingTime ? String(blog.readingTime) : ""
  );
  const [likes, setLikes] = useState(
    blog?.likes != null ? String(blog.likes) : ""
  );
  const [saveError, setSaveError] = useState("");
  const [preview, setPreview] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState("");
  const [uploadedName, setUploadedName] = useState("");
  const [pending, startTransition] = useTransition();

  async function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file || uploading || pending) return;
    input.value = "";
    setUploadedName("");
    if (!file.size) return setUploadErr("This file is empty. Choose another cover.");
    if (file.size > COVER_LIMIT) return setUploadErr(coverSizeError(file.size));
    if (!COVER_TYPES.includes(file.type)) return setUploadErr(COVER_FORMAT_ERROR);

    setUploadErr("");
    setUploading(true);
    try {
      const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
      if (!coverMatchesType(header, file.type)) return setUploadErr(COVER_FORMAT_ERROR);
      const response = await fetch("/api/blog-image/admin", {
        method: "POST", body: file, headers: { "Content-Type": file.type },
      });
      if (response.status === 413) {
        setUploadErr("The server rejected this image’s size. Compress it or choose a smaller cover.");
        return;
      }
      const result = await response.json().catch(() => null);
      if (!response.ok || typeof result?.url !== "string" || !result.url) {
        setUploadErr(typeof result?.error === "string" ? result.error : "Could not upload the cover. Try again.");
        return;
      }
      setCoverImage(result.url);
      setUploadedName(file.name);
    } catch {
      setUploadErr("Upload failed. Check your connection and try again.");
    } finally {
      setUploading(false);
    }
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const submitter = (e.nativeEvent as SubmitEvent).submitter;
    const intent = submitter?.getAttribute("value");
    if (pending || uploading) return;
    if (intent === "publish" || (blog?.published && intent !== "draft")) {
      fd.set("published", "on");
    }
    const issue = validatePost(fd);
    if (issue) return setSaveError(issue);
    setSaveError("");
    startTransition(async () => {
      try {
        const result = await saveBlog(fd);
        if (result?.error) setSaveError(result.error);
      } catch (error) {
        // A successful save redirects to the list. Let Next handle that navigation.
        unstable_rethrow(error);
        const tooLarge = error instanceof Error && /413|exceeded .*limit|too large/i.test(error.message);
        setSaveError(tooLarge ? POST_SIZE_ERROR : "Could not confirm the save. Your edits are still here. Check your connection and retry.");
      }
    });
  }

  const tagList = tags.split(",").map((t) => t.trim()).filter(Boolean);

  return (
    <form
      onSubmit={onSubmit}
      className={styles.editor}
      data-preview={preview}
    >
      {/* hidden id */}
      {blog?.id && <input type="hidden" name="id" value={blog.id} />}
      <input type="hidden" name="coverImage" value={coverImage} />
      {blog?.coverImage && !coverImage && <input type="hidden" name="removeCover" value="yes" />}

      <div className={styles.editorBar}>
        <Link href="/is-control-portal/blogs">All posts</Link>
        <button type="button" className={styles.previewButton} aria-pressed={preview}
          onClick={() => setPreview(!preview)}>{preview ? "Edit" : "Preview"}</button>
        <button type="submit" value={blog?.published ? "publish" : "draft"} disabled={pending || uploading}
          className={blog?.published ? styles.primary : styles.secondary}>
          {pending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {blog?.published ? "Save changes" : "Save draft"}
        </button>
        {blog?.published ? (
          <button type="submit" value="draft" disabled={pending || uploading} className={styles.secondary}>
            Unpublish
          </button>
        ) : (
          <button type="submit" value="publish" disabled={pending || uploading} className={styles.primary}>
            Publish
          </button>
        )}
        {saveError && <p className="w-full text-accent-red" role="alert">{saveError}</p>}
      </div>
      <div className={styles.fields} onInvalidCapture={() => setPreview(false)}>
        <DraftTools key={blog?.id ?? "new"} onApply={draft => {
          setTitle(draft.title);
          setExcerpt(draft.excerpt);
          setBody(draft.body);
          setTags(draft.tags.join(", "));
          setReadingTime(String(draft.readingTime));
          setCoverBrief(draft.coverBrief);
          setResearch(draft.research);
          if (!slug.trim()) setSlug(draft.slug);
        }} />
        {research && <ResearchNotes research={research} />}
        <div>
          <label htmlFor="post-title" className={labelCls}>
            Title <span className="text-os-muted/70">({title.length}/160)</span>
          </label>
          <input
            id="post-title" name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={field}
            maxLength={160}
            required
          />
        </div>

        <div>
          <label htmlFor="post-excerpt" className={labelCls}>
            Excerpt <span className="text-os-muted/70">({excerpt.length}/300)</span>
          </label>
          <textarea
            id="post-excerpt" name="excerpt"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            rows={2}
            maxLength={300}
            className={`${field} resize-none`}
          />
        </div>

        <div>
          <label htmlFor="post-body" className={labelCls}>
            Article body (Markdown)
          </label>
          <textarea
            id="post-body" name="body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={16}
            className={`${field} os-scroll resize-y font-mono text-[13px] leading-relaxed`}
            required
          />
        </div>

        <div>
          <label htmlFor="post-slug" className={labelCls}>Slug (leave blank to auto-generate)</label>
          <input
            id="post-slug" name="slug"
            value={slug}
            onChange={e => setSlug(e.target.value)}
            className={field}
            placeholder="my-post-slug"
          />
        </div>

        {/* author credit — required */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="post-authorName" className={labelCls}>Author name *</label>
            <input
              id="post-authorName" name="authorName"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              className={field}
              required
            />
          </div>
          <div>
            <label htmlFor="post-authorUrl" className={labelCls}>Author link (social / site) *</label>
            <input
              id="post-authorUrl" name="authorUrl"
              type="url"
              value={authorUrl}
              onChange={(e) => setAuthorUrl(e.target.value)}
              className={field}
              placeholder="https://linkedin.com/in/…"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="post-tags" className={labelCls}>Tags (comma-separated)</label>
          <input
            id="post-tags" name="tags"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            className={field}
            maxLength={200}
            placeholder="AI, Next.js, Career"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="post-publishedAt" className={labelCls}>Publish date</label>
            <input
              id="post-publishedAt" name="publishedAt"
              type="date"
              value={publishedAt}
              onChange={(e) => setPublishedAt(e.target.value)}
              className={field}
            />
          </div>
          <div>
            <label htmlFor="post-readingTime" className={labelCls}>Read (min)</label>
            <input
              id="post-readingTime" name="readingTime"
              type="number"
              min={1}
              max={120}
              value={readingTime}
              onChange={(e) => setReadingTime(e.target.value)}
              className={field}
              placeholder="auto"
            />
          </div>
          <div>
            <label htmlFor="post-likes" className={labelCls}>Likes</label>
            <input
              id="post-likes" name="likes"
              type="number"
              min={0}
              value={likes}
              onChange={(e) => setLikes(e.target.value)}
              className={field}
              placeholder="0"
            />
          </div>
        </div>

        {/* cover image upload */}
        <div>
          <span className={labelCls}>Cover image</span>
          <div className="flex flex-wrap items-center gap-3">
            <label className={styles.filePicker + " flex items-center gap-2 rounded-lg bg-white/8 px-3 py-2.5 text-sm hover:bg-white/12"}>
              {uploading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <UploadCloud size={16} />
              )}
              {uploading ? "Uploading…" : "Upload image"}
              <input
                type="file"
                accept={COVER_TYPES.join(",")}
                aria-invalid={!!uploadErr}
                aria-describedby={uploadErr ? "cover-error" : "cover-help"}
                onChange={onPickFile}
                disabled={uploading || pending}
              />
            </label>
            {coverImage && (
              <button
                type="button"
                disabled={uploading || pending}
                onClick={() => { setCoverImage(""); setUploadErr(""); setUploadedName(""); }}
                className="flex items-center gap-1 rounded-lg px-2 py-2 text-xs text-accent-red hover:bg-white/8"
              >
                <X size={14} /> Remove
              </button>
            )}
            <span id="cover-help" className="text-xs text-os-muted">JPG, PNG or WebP · Up to 5 MB</span>
          </div>
          {uploadErr && (
            <p id="cover-error" role="alert" className="mt-2 text-sm text-accent-red">
              {uploadErr} {coverImage && "Your current cover is unchanged."}
            </p>
          )}
          {uploading && <Skeleton variant="inline" label="Uploading cover" />}
          <div id="cover-status" role="status" className={styles.coverStatus}>
            {uploadedName && <>Uploaded {uploadedName}. Save the post to keep this cover.</>}
          </div>
          {coverBrief && <p className="mt-3 text-sm text-os-muted">Image prompt · {coverBrief}</p>}
        </div>

      </div>

      {/* ---------- right: live preview ---------- */}
      <div className={styles.preview} aria-busy={pending}>
        {pending && <Skeleton variant="inline" label="Saving post" />}
        <div className="mb-2 flex items-center gap-1.5 text-sm text-os-muted">
          <Eye size={14} /> Live preview
        </div>
        <div className="os-scroll">
          {coverImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverImage}
              alt=""
              className="mb-4 h-44 w-full rounded-xl object-cover"
            />
          ) : null}
          {tagList.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-1.5">
              {tagList.map((t) => (
                <span
                  key={t}
                  className="rounded-md bg-white/8 px-2 py-0.5 text-[11px] text-os-muted"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
          <h2 className="text-2xl font-bold leading-tight tracking-tight">
            {title || "Untitled post"}
          </h2>
          {excerpt && <p className="mt-2 text-os-fg/70">{excerpt}</p>}
          <div className="mt-3 flex items-center gap-2 text-xs text-os-muted">
            <span>By {authorName || "—"}</span>
          </div>
          <div className="mt-5 border-t border-white/10 pt-5">
            {body.trim() ? (
              <Markdown source={body} />
            ) : (
              <p className="text-os-muted">Start writing — preview renders here.</p>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}

function ResearchNotes({ research }: { research: Research }) {
  return (
    <details className={styles.assistant}>
      <summary>{research.trendName} · SEO and image notes</summary>
      <div>
        <p>{research.trendDetails}</p>
        <p>Search terms · {research.keywords.join(", ")}</p>
        <p>Suggested alt text · {research.imageAlt}</p>
        <p>Review notes stay in this session. The published page uses your title, excerpt and tags for SEO.</p>
      </div>
    </details>
  );
}

function DraftTools({ onApply }: { onApply: (draft: ReviewedDraft) => void }) {
  const [topic, setTopic] = useState("");
  const [sources, setSources] = useState("");
  const [task, setTask] = useState<"import" | "generate" | null>(null);
  const busy = task !== null;
  const [feedback, setFeedback] = useState("");
  const [suggestion, setSuggestion] = useState<ReviewedDraft | null>(null);
  const [manual, setManual] = useState("");

  const tools = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (window.location.hash !== "#draft-topic" || !tools.current) return;
    tools.current.open = true;
    const topicField = tools.current.querySelector<HTMLInputElement>("#draft-topic");
    topicField?.focus({ preventScroll: true });
    topicField?.scrollIntoView({ block: "center" });
  }, []);

  function review(text: string) {
    if (text.length > 60000) return setFeedback("The response exceeds 60,000 characters. Shorten it and retry.");
    const parsed = parseDraft(text);
    if (!parsed) {
      setFeedback("Could not import this response. Check the JSON fields, lowercase slug, six-tag limit and 1,000-character cover prompt limit.");
      return;
    }
    setSuggestion(parsed);
    setFeedback("");
  }

  async function importFile(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file || busy) return;
    input.value = "";
    if (!/\.json$/i.test(file.name)) return setFeedback("Choose a .json file.");
    if (!file.size) return setFeedback("This JSON file is empty.");
    // UTF-8 can use up to three bytes per UTF-16 code unit.
    if (file.size > 180000) return setFeedback("The file is too large. Import up to 60,000 characters.");
    setTask("import");
    setFeedback("");
    try {
      review(await file.text());
    } catch {
      setFeedback("Could not read the file. Select it again or paste the JSON below.");
    } finally {
      setTask(null);
    }
  }

  async function prepare() {
    if (!topic.trim()) {
      setFeedback("Add a topic first.");
      return;
    }
    setFeedback("");
    setTask("generate");
    try {
      const result = await generateDraft({ topic, sources });
      if (result.draft) setSuggestion(result.draft);
      else setFeedback(result.error ?? "No draft returned.");
    } catch {
      setFeedback("Generation failed. Your article is unchanged.");
    } finally {
      setTask(null);
    }
  }

  return (
    <details ref={tools} className={styles.assistant}>
      <summary>Import JSON or draft with AI</summary>
      <div>
        {!suggestion && (
          <label className={styles.secondary + " " + styles.filePicker}>
            <UploadCloud size={16} aria-hidden="true" /> Import JSON file
            <input type="file" accept=".json,application/json"
              disabled={busy} onChange={importFile} />
          </label>
        )}
        {feedback && <p role="status">{feedback}</p>}
        {busy && <Skeleton variant="inline" label="Preparing article" />}
        {!suggestion && (
          <>
            <p>Choose a local JSON file or paste a response below. Review it before applying. For Gemini, enter a topic and sources.</p>
            <label htmlFor="draft-topic">Topic or angle</label>
            <input id="draft-topic" className={field} value={topic} maxLength={500} disabled={busy}
              placeholder="How React handles form submissions"
              onKeyDown={e => { if (e.key === "Enter") e.preventDefault(); }}
              onChange={e => { setTopic(e.target.value); setFeedback(""); }} />
            <label htmlFor="draft-feeds">Source notes and feed excerpts</label>
            <textarea id="draft-feeds" className={field} value={sources} rows={3} disabled={busy}
              maxLength={12000} placeholder="Paste facts, release dates, RSS excerpts and source URLs. Links aren’t fetched."
              onChange={e => { setSources(e.target.value); setFeedback(""); }} />
            <div className={styles.draftButtons}>
              <CopyPrompt />
              <button type="button" className={styles.primary} disabled={busy || !!suggestion} onClick={prepare}>
                <FilePenLine size={15} aria-hidden="true" /> {task === "generate" ? "Generating…" : "Generate with AI"}
              </button>
            </div>
          </>
        )}
        {!busy && !suggestion && (
          <details>
            <summary>Paste a response from another AI</summary>
            <textarea className={field} aria-label="JSON response" placeholder="Paste the JSON response"
              value={manual} rows={5} maxLength={60000} onChange={e => setManual(e.target.value)} />
            <button type="button" className={styles.secondary} onClick={() => review(manual)}>
              Review response
            </button>
          </details>
        )}
        {suggestion && (
          <section aria-label="Review proposed draft">
            {suggestion.research && <ResearchNotes research={suggestion.research} />}
            <h3>{suggestion.title}</h3>
            <p>{suggestion.excerpt}</p>
            <p>{suggestion.tags.join(" · ")} · {suggestion.readingTime} min</p>
            <p>Suggested slug · {suggestion.slug}</p>
            <p>Image prompt · {suggestion.coverBrief}</p>
            <div className={styles.draftBody}><Markdown source={suggestion.body} /></div>
            <p>Apply replaces the title, excerpt, body, tags and reading time. A filled slug stays unchanged.</p>
            <div className={styles.draftButtons}>
              <button type="button" className={styles.primary} onClick={() => {
                onApply(suggestion);
                setSuggestion(null);
                setManual("");
                setFeedback("Applied to the editor. Review your changes before saving.");
              }}>Apply to editor</button>
              <button type="button" className={styles.secondary} onClick={() => setSuggestion(null)}>Discard</button>
            </div>
          </section>
        )}
      </div>
    </details>
  );
}
