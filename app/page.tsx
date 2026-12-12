import type { Metadata } from "next";
import { Landing } from "@/components/landing/Landing";
import { JsonLd, websiteJsonLd, personJsonLd } from "@/lib/seo";
import { getActiveAnnouncement } from "@/lib/content/server";
import { getAllPosts } from "@/lib/content/blog";

export const metadata: Metadata = {
  title: "Ishan Savaliya — Software Development Engineer at EMGAGE",
  description:
    "Ishan Savaliya is a software development engineer at EMGAGE in Surat, India. Explore his Java and React projects, freelance work and latest writing.",
  alternates: { canonical: "/" },
};

// Both queries are anonymous, so the homepage can be served from the route cache.
export const revalidate = 60;

export default async function Home() {
  const [announcement, posts] = await Promise.all([
    getActiveAnnouncement(),
    getAllPosts(3).catch(() => []),
  ]);
  return (
    <>
      <JsonLd data={personJsonLd()} />
      <JsonLd data={websiteJsonLd()} />
      <Landing announcement={announcement} posts={posts} />
    </>
  );
}
