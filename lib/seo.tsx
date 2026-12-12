import type { BlogSummary, BlogPost } from "@/types/blog";
import { SEED } from "@/lib/content/seed";

export const SITE_URL =
  (process.env.NEXT_PUBLIC_SITE_URL || "https://www.ishansavaliya.me").replace(/\/+$/, "");

export const SITE_NAME = "Ishan Savaliya";

export const KEYWORDS = [
  SITE_NAME,
  SEED.profile.fullName,
  SEED.profile.title,
  "Full-stack developer",
  "Surat, Gujarat",
  "Java",
  "Spring Boot",
  "PostgreSQL",
  "React",
  "TypeScript",
  "Next.js",
];

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: SITE_NAME,
  alternateName: SEED.profile.fullName,
  jobTitle: SEED.profile.title,
  email: `mailto:${SEED.profile.email}`,
  telephone: SEED.profile.phone,
  url: `${SITE_URL}/about`,
  image: `${SITE_URL}/brand/Ishan.jpeg`,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Surat",
    addressRegion: "Gujarat",
    addressCountry: "IN",
  },
  worksFor: {
    "@type": "Organization",
    name: "EMGAGE",
  },
  alumniOf: [...new Set(SEED.education.map((e) => e.institution))].map((name) => ({
    "@type": "EducationalOrganization",
    name,
  })),
  knowsAbout: SEED.skills.flatMap((s) => s.skills.map((k) => k.name)),
  sameAs: SEED.profile.socials.filter((s) => s.label !== "Portfolio").map((s) => s.url),
  description: SEED.profile.summary,
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE_URL,
  publisher: { "@id": `${SITE_URL}/#person` },
};

export function postAuthor(post: Pick<BlogPost, "authorName" | "authorUrl">) {
  if (!post.authorName || post.authorName === SITE_NAME) {
    return { "@type": "Person", "@id": personSchema["@id"], name: SITE_NAME, url: personSchema.url };
  }
  const url = post.authorUrl && /^https?:\/\//i.test(post.authorUrl) ? post.authorUrl : undefined;
  return { "@type": "Person", name: post.authorName, url };
}

export function personJsonLd() {
  return personSchema;
}
export function websiteJsonLd() {
  return websiteSchema;
}

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${SITE_URL}${it.url}`,
    })),
  };
}

/** ItemList schema for collection pages (blog index, projects index). */
export function itemListJsonLd(
  name: string,
  items: { name: string; url: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      url: `${SITE_URL}${it.url}`,
    })),
  };
}

/** Blog schema for the blog index page. */
export function blogJsonLd(posts: BlogSummary[]) {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: `${SITE_NAME} — Blog`,
    url: `${SITE_URL}/blog`,
    publisher: { "@id": personSchema["@id"] },
    blogPost: posts.map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      datePublished: p.publishedAt,
      author: postAuthor(p),
      url: `${SITE_URL}/blog/${encodeURIComponent(p.slug)}`,
    })),
  };
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
