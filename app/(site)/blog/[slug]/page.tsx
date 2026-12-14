import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllPosts, getPostBySlug, staticSlugs, getCommentsBySlug } from "@/lib/content/blog";
import { recommendArticles } from "@/lib/content/recommendations";
import { ArticleOutline } from "@/components/blog/ArticleOutline";
import { BlogCover } from "@/components/blog/BlogCover";
import { BlogList } from "@/components/blog/BlogList";
import { ArticlePlayer } from "@/components/blog/ArticlePlayer";
import { Markdown, articleOutline } from "@/components/blog/Markdown";
import { BlogEngagement } from "@/components/blog/BlogEngagement";
import { JsonLd, breadcrumbJsonLd, postAuthor, SITE_NAME, SITE_URL } from "@/lib/seo";
import styles from "@/components/blog/Blog.module.css";

export const revalidate = 60;

export function generateStaticParams() {
  return staticSlugs();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Post not found" };
  return {
    title: `${post.title} · ${postAuthor(post).name}`,
    description: post.excerpt,
    keywords: post.tags,
    alternates: { canonical: `/blog/${encodeURIComponent(post.slug)}` },
    openGraph: {
      type: "article",
      url: `/blog/${encodeURIComponent(post.slug)}`,
      authors: [postAuthor(post).name],
      title: post.title,
      description: post.excerpt,
      images: post.coverImage ? [post.coverImage] : undefined,
      publishedTime: post.publishedAt,
      tags: post.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: post.coverImage ? [post.coverImage] : undefined,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, comments, recent] = await Promise.all([
    getPostBySlug(slug),
    getCommentsBySlug(slug).catch(() => []),
    getAllPosts(50).catch(() => []),
  ]);
  if (!post) notFound();
  const recommendations = recommendArticles(post, recent);
  const sections = articleOutline(post.body);
  const author = postAuthor(post);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    keywords: post.tags.join(", "),
    articleSection: post.category,
    url: `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`,
    image: post.coverImage ? [new URL(post.coverImage, SITE_URL).href] : undefined,
    author,
    publisher: { "@type": "Person", "@id": `${SITE_URL}/#person`, name: SITE_NAME },
    mainEntityOfPage: `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`,
  };

  return (
    <article className={styles.article} data-blog>
      <JsonLd data={articleSchema} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", url: "/" },
          { name: "Blog", url: "/blog" },
          { name: post.title, url: `/blog/${encodeURIComponent(post.slug)}` },
        ])}
      />

      <Link href="/blog" className={styles.back}>← All articles</Link>
      <header className={styles.header}>
        <div>
          <div className={styles.meta}>
            <span>{post.category}</span>
            <time dateTime={post.publishedAt}>
              {new Date(post.publishedAt).toLocaleDateString("en-GB", {
                year: "numeric", month: "long", day: "numeric", timeZone: "Asia/Kolkata",
              })}
            </time>
            <span>{post.readingTime} min read</span>
          </div>
          <h1>{post.title}</h1>
          {post.excerpt && <p>{post.excerpt}</p>}
          <div className={styles.byline}>
            {author.name === SITE_NAME ? (
              <Link href="/about" rel="author">{author.name}</Link>
            ) : author.url ? (
              <a href={author.url} rel="author noopener noreferrer">{author.name} ↗</a>
            ) : author.name}
          </div>
        </div>
        <BlogCover slug={post.slug} coverImage={post.coverImage} lead />
      </header>
      <div className={styles.reader}>
        <aside className={styles.rail} aria-label="Reading tools">
          <ArticlePlayer key={post.slug} title={post.title} />
          <ArticleOutline key={post.slug} sections={sections} />
        </aside>
        <div>
          <div id="article-content" className={styles.body}>
            <Markdown source={post.body} />
          </div>
          <div className={styles.tags}>
            {post.tags.map((tag) => <span key={tag}>#{tag}</span>)}
          </div>
          <BlogEngagement key={post.slug}
            slug={post.slug}
            initialLikes={post.likes ?? 0}
            initialComments={comments}
          />
        </div>
      </div>
      {recommendations.length > 0 && (
        <section className="mt-14" aria-labelledby="recommended-articles">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="recommended-articles" className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Recommended articles
            </h2>
            <Link href="/blog" className={styles.back}>All articles →</Link>
          </div>
          <BlogList posts={recommendations} compact />
        </section>
      )}
    </article>
  );
}
