import Link from "next/link";
import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import { JsonLd, breadcrumbJsonLd, personJsonLd, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: "About Ishan Savaliya — Software Development Engineer in Surat, India",
  description:
    "Ishan Savaliya is a software development engineer at EMGAGE and an IT graduate of A. D. Patel Institute of Technology.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  const c = getContent();
  return (
    <article className="mx-auto max-w-3xl">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", url: "/" },
          { name: "About", url: "/about" },
        ])}
      />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        url: `${SITE_URL}/about`,
        mainEntity: personJsonLd(),
      }} />
      <h1 className="text-3xl font-bold tracking-tight">
        About {c.profile.name}
      </h1>
      <p className="mt-2 text-accent-pink">
        {c.profile.title} · {c.profile.location}
      </p>
      <p className="mt-5 text-[17px] leading-relaxed text-os-fg/85">
        {c.profile.summary}
      </p>
      <div className="mt-5 space-y-3">
        {c.profile.about.map((p, i) => (
          <p key={i} className="leading-relaxed text-os-fg/80">
            {p}
          </p>
        ))}
      </div>

      <h2 className="mt-10 text-xl font-semibold">Education</h2>
      <p className="mt-3">{c.education[0].degree} · {c.education[0].institution}</p>
      <p className="mt-1 text-os-muted">{c.education[0].start}–{c.education[0].end} · {c.education[0].grade}</p>
      <nav aria-label="Explore more" className="mt-6 flex flex-wrap gap-6 text-accent underline underline-offset-4">
        <Link href="/experience">Work experience</Link>
        <Link href="/projects">Projects</Link>
        <Link href="/blog">Latest articles</Link>
      </nav>

      <h2 className="mt-10 text-xl font-semibold">Find me online</h2>
      <ul className="mt-3 space-y-1.5">
        {c.profile.socials.map((s) => (
          <li key={s.label}>
            <a
              href={s.url}
              className="text-accent hover:underline"
              rel="noopener"
            >
              {s.label}: {s.handle}
            </a>
          </li>
        ))}
      </ul>
    </article>
  );
}
