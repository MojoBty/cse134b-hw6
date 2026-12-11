// Defines the "projects" collection: one Markdown file per project in
// src/content/projects/. The schema lists the required front matter, so
// a missing title or summary fails the build with a clear error.
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    // One or two sentences shown on the index and under the page title.
    summary: z.string(),
    technologies: z.array(z.string()).min(1),
    // "owner/name" of a public GitHub repository. Leave it out when the
    // code isn't public; the detail page then skips the activity widget.
    repo: z
      .string()
      .regex(/^[\w.-]+\/[\w.-]+$/, 'Use the form "owner/name"')
      .optional(),
    // Lower numbers are listed first on the index and the homepage.
    order: z.number().int().default(100),
  }),
});

export const collections = { projects };
