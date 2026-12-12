import { SITE_URL } from "@/lib/seo";
import { getAllPosts } from "@/lib/content/blog";

export const revalidate = 60;

export async function GET() {
  const posts = await getAllPosts();
  const items = posts
    .map(
      (p) => `    <item>
      <title>${escapeXml(p.title)}</title>
      <link>${escapeXml(SITE_URL)}/blog/${escapeXml(encodeURIComponent(p.slug))}</link>
      <guid>${escapeXml(SITE_URL)}/blog/${escapeXml(encodeURIComponent(p.slug))}</guid>
      <pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>
      <description>${escapeXml(p.excerpt)}</description>
      ${p.tags.map((t) => `<category>${escapeXml(t)}</category>`).join("")}
    </item>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Ishan Savaliya — Blog</title>
    <link>${escapeXml(SITE_URL)}/blog</link>
    <description>Articles on AI, agents, MCP, Next.js and full-stack engineering.</description>
    <language>en</language>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=60, s-maxage=60",
    },
  });
}

function escapeXml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
