import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

// "Off the trail" on the About page. One Markdown file per item; write as much as you like in the body.
const offTrail = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/off-trail" }),
  schema: z.object({
    title: z.string(),
    teaser: z.string(),
    order: z.number().default(99),
    plant: z.enum(["gum", "wattle", "grasstree", "saltbush", "banksia"]).optional(),
  }),
});

// Trail Log posts. One Markdown file per post.
const walk = z.object({
  place: z.string(),
  distanceKm: z.number(),
  elevationM: z.number(),
  movingTime: z.string(),
  difficulty: z.enum(["Easy", "Moderate", "Hard"]),
  rating: z.number().min(1).max(5).optional(),
  gpx: z.string().optional(), // file name in src/data/gpx
  alltrails: z.string().url().optional(),
  gettingThere: z.string().optional(),
  notes: z.array(z.string()).default([]), // "Trail notes" tips
});

const posts = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/posts" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      date: z.coerce.date(),
      track: z.enum(["ai", "bushwalks", "off-track"]),
      draft: z.boolean().default(false),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      photos: z.array(z.object({ src: image(), alt: z.string(), caption: z.string().optional() })).default([]),
      walk: walk.optional(),
    }),
});

const sideTrails = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/side-trails" }),
  schema: z.object({
    name: z.string(),
    teaser: z.string(),
    order: z.number().default(99),
    links: z.array(z.object({ label: z.string(), url: z.string() })).default([]),
  }),
});

export const collections = { "off-trail": offTrail, posts, "side-trails": sideTrails };
