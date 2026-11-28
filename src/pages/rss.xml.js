import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { TRACKS } from "../lib/posts";

// The feed never includes drafts, even in a preview build.
export async function GET(context) {
  const posts = (await getCollection("posts", ({ data }) => !data.draft)).sort((a, b) => b.data.date - a.data.date);
  return rss({
    title: "Nilesh Jain · Trail Log",
    description: "Thoughts on AI, bushwalks around Melbourne, and things off the track.",
    site: context.site,
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.date,
      link: `/trail-log/${p.id}/`,
      categories: [TRACKS[p.data.track].label],
    })),
  });
}
