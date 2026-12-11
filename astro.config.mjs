// @ts-check
import { defineConfig } from "astro/config";

export default defineConfig({
  // Keep the whitespace between words and inline links as written.
  compressHTML: false,
  // Each page is written as a folder with an index.html
  // (e.g. /projects/riffed/), so URLs end in a trailing slash.
  build: {
    format: "directory",
  },
});
