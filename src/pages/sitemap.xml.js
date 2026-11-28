import { getCollection } from "astro:content";

// Hand-rolled sitemap: the handful of pages plus every published post.
export async function GET({ site }) {
  const posts = await getCollection("posts", ({ data }) => !data.draft);
  const pages = ["/", "/trail-log/", "/waypoints/", "/about/", "/say-hi/"].map((loc) => ({ loc }));
  const entries = [...pages, ...posts.map((p) => ({ loc: `/trail-log/${p.id}/`, lastmod: p.data.date }))];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((e) => `  <url><loc>${new URL(e.loc, site)}</loc>${e.lastmod ? `<lastmod>${e.lastmod.toISOString().slice(0, 10)}</lastmod>` : ""}</url>`).join("\n")}
</urlset>
`;
  return new Response(body, { headers: { "Content-Type": "application/xml" } });
}
