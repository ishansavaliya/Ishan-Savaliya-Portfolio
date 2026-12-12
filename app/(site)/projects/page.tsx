import type { Metadata } from "next";
import Link from "next/link";
import { TechList } from "@/components/shared/PortfolioIcons";
import { ProjectPreview } from "@/components/landing/ProjectPreview";
import styles from "@/components/landing/Portfolio.module.css";
import { SEED } from "@/lib/content";
import { getContentFromDb } from "@/lib/content/server";
import { JsonLd, breadcrumbJsonLd, itemListJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Projects — Ishan Savaliya | Full-Stack & AI Projects",
  description:
    "Explore Selfheal, InterviewReady and freelance software projects built by Ishan Savaliya.",
  alternates: { canonical: "/projects" },
  openGraph: {
    type: "website",
    title: "Projects — Ishan Savaliya",
    description: "Production apps, freelance client work, and AI/ML projects.",
    url: "/projects",
  },
  twitter: {
    card: "summary_large_image",
    title: "Projects — Ishan Savaliya",
    description: "Production apps, freelance client work, and AI/ML projects.",
  },
};

export default async function ProjectsPage() {
  const db = await getContentFromDb();
  const localIds = new Set(SEED.projects.map((p) => p.id));
  const projects = [
    ...SEED.projects,
    ...db.projects.filter((p) => p.id !== "wire2web" && !localIds.has(p.id)),
  ];
  return (
    <article>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", url: "/" },
          { name: "Projects", url: "/projects" },
        ])}
      />
      <JsonLd
        data={itemListJsonLd(
          "Projects by Ishan Savaliya",
          projects.map((p) => ({ name: p.name, url: `/projects/${p.id}` }))
        )}
      />
      <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
      <p className="mt-2 text-os-muted">
        Production apps, freelance client work, and AI/ML projects.
      </p>
      <div className={styles.archive}>
        {projects.map((p) => (
          <Link
            key={p.id}
            href={`/projects/${p.id}`}
            prefetch={false}
          >
            <ProjectPreview id={p.id} />
            <h2 className="font-semibold">{p.name}</h2>
            <p className={styles.tagline}>{p.tagline}</p>
            <p className="mt-2 line-clamp-3 text-sm text-os-fg/75">
              {p.description}
            </p>
            <TechList names={p.stack} />
          </Link>
        ))}
      </div>
    </article>
  );
}
