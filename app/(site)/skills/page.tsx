import type { Metadata } from "next";
import { TechList } from "@/components/shared/PortfolioIcons";
import { getContentFromDb } from "@/lib/content/server";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Skills & Tech Stack — Ishan Savaliya",
  description:
    "Ishan Savaliya's technical skills: React, Next.js, TypeScript, Java, Spring Boot, Node.js, PostgreSQL, MongoDB, Docker, AWS, and more.",
  alternates: { canonical: "/skills" },
};

export default async function SkillsPage() {
  const c = await getContentFromDb();
  return (
    <article className="mx-auto max-w-5xl">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", url: "/" },
          { name: "Skills", url: "/skills" },
        ])}
      />
      <h1 className="text-3xl font-bold tracking-tight">Skills & Tech Stack</h1>
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        {c.skills.map((cat) => (
          <section key={cat.id}>
            <h2 className="mb-4 text-lg font-semibold text-[var(--copper)]">
              {cat.label}
            </h2>
            <TechList names={cat.skills.map(skill => skill.name)} />
          </section>
        ))}
      </div>
    </article>
  );
}
