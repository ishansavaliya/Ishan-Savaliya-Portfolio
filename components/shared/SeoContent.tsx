import Link from "next/link";
import { SEED } from "@/lib/content/seed";

/**
 * Server-rendered, visually-hidden semantic content.
 * The desktop UI is canvas-like and client-only, so this gives search engines
 * and screen readers real, indexable text about Ishan Savaliya.
 */
export function SeoContent() {
  const { profile } = SEED;
  return (
    <div className="sr-only focus-within:not-sr-only focus-within:fixed focus-within:inset-x-0 focus-within:top-0 focus-within:z-[9999] focus-within:bg-os-bg focus-within:p-5 focus-within:text-os-fg">
      <h1>{profile.name} — {profile.title}</h1>
      <p>{profile.summary}</p>
      <nav aria-label="Portfolio pages">
        <ul className="mt-3 flex flex-wrap gap-4 underline">
          <li><Link href="/about">About</Link></li>
          <li><Link href="/experience">Experience</Link></li>
          <li><Link href="/projects">Projects</Link></li>
          <li><Link href="/skills">Skills</Link></li>
          <li><Link href="/blog">Blog</Link></li>
          <li><a href={profile.resumeUrl}>CV (PDF)</a></li>
          <li><Link href="/contact">Contact</Link></li>
        </ul>
      </nav>
    </div>
  );
}
