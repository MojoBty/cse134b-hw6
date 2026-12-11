# Mojo Batey — Software Engineering Portfolio (CSE 134B HW6)

A portfolio for **recruiters hiring for software engineering roles**. It
is built with [Astro](https://astro.build) from one project at the
repository root: one build produces the whole site.

- **Deployed site:** [https://mojobatey.netlify.app/](https://mojobatey.netlify.app/)
- **Projects index:** [https://mojobatey.netlify.app/projects](https://mojobatey.netlify.app/projects)
- **Web Component page:** [https://mojobatey.netlify.app/projects/iot-analytics](https://mojobatey.netlify.app/projects/iot-analytics)

## Build and preview

Tested with **Node 22.23.5** and npm 10.

```sh
npm ci            # install the exact versions in package-lock.json
npm run build     # generate the site into dist/
npm run preview   # serve dist/ at http://localhost:4321/
```

The generated output folder is **`dist/`**. It contains every file the
site needs, so it can be uploaded to any static host as-is. Links and
asset paths are root-relative (`/styles.css`, `/projects/riffed/`) and
never include a host name.

**Netlify** builds from this repository using `netlify.toml`: build
command `npm run build`, publish directory `dist`, Node 22.

## Project structure

| Path | What it is |
| --- | --- |
| `src/layouts/BaseLayout.astro` | Shared layout: `<head>`, nav, `<main>`, footer |
| `src/components/SiteNav.astro` | Shared site navigation and theme toggle |
| `src/components/Footer.astro` | Shared footer |
| `src/pages/` | One file per page (`index`, `about`, `experience`, `contact`, `experiments`, `404`) |
| `src/content/projects/*.md` | **Collection source:** one Markdown file per project |
| `src/content.config.ts` | Required front matter for project entries (schema) |
| `src/pages/projects/index.astro` | Generated projects index |
| `src/pages/projects/[slug].astro` | Shared template for every project detail page |
| `public/scripts/repo-activity.js` | `<repo-activity>` Web Component and its page control |
| `public/scripts/theme.js` | Light/dark theme toggle (saved in `localStorage`) |
| `public/styles.css` | Site-wide styles and theme custom properties |
| `public/scripts/fun-fact.js`, `contact-form.js` | Earlier coursework demos used only on the Experiments page |

## Rebuild checks

### Part 1 — shared layout

The navigation is in `src/components/SiteNav.astro` and the footer is in
`src/components/Footer.astro`. Both are included by
`src/layouts/BaseLayout.astro`, which every page uses. To check: edit the
footer text, run `npm run build`, and the change appears on every page:

- [https://mojobatey.netlify.app/](https://mojobatey.netlify.app/)
- [https://mojobatey.netlify.app/about/](https://mojobatey.netlify.app/about/)
- [https://mojobatey.netlify.app/experience/](https://mojobatey.netlify.app/experience/)
- [https://mojobatey.netlify.app/contact/](https://mojobatey.netlify.app/contact/)
- [https://mojobatey.netlify.app/projects/](https://mojobatey.netlify.app/projects/)
- [https://mojobatey.netlify.app/riffed/](https://mojobatey.netlify.app/riffed/)

### Part 2 — collection

The collection source is `src/content/projects/`, one Markdown file per
project, with `title`, `summary`, `technologies`, optional `repo`, and
`order` in the front matter. The index, the homepage project list, and
every detail page read the same entries.

The site started with two entries (Riffed and the IoT platform). The
third, `src/content/projects/outfitary.md`, was added by creating that
one file, with no template changes (see the commit "Add Outfitary
project entry"). After rebuilding:

- It appears on the index: [https://mojobatey.netlify.app/projects/](https://mojobatey.netlify.app/projects/)
- It has its own page: [https://mojobatey.netlify.app/projects/outfitary](https://mojobatey.netlify.app/projects/outfitary)

To repeat the check, copy any file in `src/content/projects/`, change its
title and summary, and rebuild. A missing required field stops the build
with an error that names the file and field.

## Portfolio Walkthrough

### 1. Visitor task and design decisions

TODO

### 2. Testing and failure recovery

TODO

### 3. Technical explanation (Option: TODO)

TODO

### 4. Changed requirement (Scenario: TODO)

TODO

### 5. AI code review

![AI review of my code](docs/ai-review.png)

TODO
