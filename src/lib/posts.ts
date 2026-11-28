import { getCollection, type CollectionEntry } from "astro:content";

export type Post = CollectionEntry<"posts">;

export const TRACKS = {
  ai: { label: "Thoughts on AI", short: "AI" },
  bushwalks: { label: "Bushwalks", short: "Bushwalks" },
  "off-track": { label: "Off-track", short: "Off-track" },
} as const;

/** Published posts, newest first. Drafts show only in `npm run dev` and preview builds. */
export async function getPosts() {
  const showDrafts = import.meta.env.DEV || import.meta.env.PUBLIC_SHOW_DRAFTS === "1";
  const all = await getCollection("posts", (p) => showDrafts || !p.data.draft);
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** "Walking time": reading time at ~200 words a minute. */
export function walkingTime(body = "") {
  const words = body.replace(/<[^>]+>|[#*_>`\[\]()!-]/g, " ").split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min walk`;
}

export const fmtDate = (d: Date) =>
  d.toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric", timeZone: "Australia/Melbourne" });
