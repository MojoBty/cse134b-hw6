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

**Who the site is for and the task a visitor comes to:** My portfolio is meant for recruiters
hiring for early-career software engineering roles. One task a recruiter comes to on my website
is checking whether a project on my résumé is backed by real code that I've
worked on recently, and then opening that code through the GitHub link to look at.

**Starting at your deployed homepage, which links and controls would the visitor use?** 
On [https://mojobatey.netlify.app/](https://mojobatey.netlify.app/), the
visitor can use the "View my projects" button in the intro, the
"Projects" link in the main navigation, or a project title in the
homepage's Projects list. These all bring the visitor to the projects page at
[https://mojobatey.netlify.app/projects/](https://mojobatey.netlify.app/projects/). There, the visitor can pick 
a project like the "IoT Time-Series Analytics Platform" card, which opens
[https://mojobatey.netlify.app/projects/iot-analytics/](https://mojobatey.netlify.app/projects/iot-analytics/). On that page, the
"Source Code and Recent Activity" card holds:
- a link to the repository on GitHub
- a "Commits to show" dropdown (3, 5, or 10)
- the `<repo-activity>` list of recent commits, where each commit title
  links to that commit on GitHub

**Why did you place the Web Component where you did? How does it help with that task?** 
A recruiter decides whether they want to learn more about a project while reading its detail page, 
so the commit list goes right after the project summary and technologies. By that point the
recruiter knows what the project is, and the web component shows that the project has real commits that are recent.
I didn't put it on the homepage,
because the homepage's job is to get visitors to my projects and provide a brief description.
The dropdown lets a recruiter see more history when they want it, and
the choice is saved in `localStorage`, so it carries over to the next
project page.

**Which files define the shared layout, page content, and component?**
- Shared layout: `src/layouts/BaseLayout.astro`, which includes
  `src/components/SiteNav.astro` and `src/components/Footer.astro`.
  Site-wide styles and theme custom properties are in `public/styles.css`.
- Page content: one file per page in `src/pages/` (`index.astro`,
  `about.astro`, `experience.astro`, `contact.astro`,
  `experiments.astro`). Project content is one Markdown file per project
  in `src/content/projects/`, with required front matter defined in
  `src/content.config.ts`. `src/pages/projects/index.astro` and
  `src/pages/projects/[slug].astro` turn those entries into the index
  and detail pages.
- Component: `public/scripts/repo-activity.js` defines `<repo-activity>`
  and the script for the "Commits to show" control. The detail template
  adds the element only when an entry has a `repo` field.

**What does the generator produce at build time? What happens in the browser when the visitor uses the component?** 
At build time, `npm run build` has Astro turn
the Markdown entries into static HTML in `dist/`. This includes the homepage list, the
projects index, and one page per project (via `getStaticPaths()` in
`[slug].astro`). Each page's text, GitHub link, and `<noscript>` fallback
are in the HTML before any JavaScript runs, and the build never calls
GitHub.

In the browser, `repo-activity.js` restores the saved count from
`localStorage`, then fetches the repo's recent commits from the GitHub
API. It checks `response.ok`, validates the JSON, and renders the commits
with `textContent`. Changing the dropdown updates the observed `count`
attribute, which cancels any request in progress and fetches again
without reloading. Outside the Experiments page, the commit list is the
only part of the site that needs a network request at runtime.

### 2. Testing and failure recovery

**Request succeeded:** When the page loaded, the status line briefly said "Loading the 3 most recent commits…" 
and then turned green: "Showing the 3 most recent commits, loaded from GitHub just now." Below it were the three 
latest commits, each with its message linked to that commit on GitHub, a short SHA, and a date: 
"Enhance README with platform description" (9a3fe26, Nov 24, 2026), "Finish implementing ML with prophet 
and insights" (22c89e0, Sep 13, 2025), and a merge commit (39e3c30, Sep 9, 2025).

**Blocked request:** After the page loaded, I blocked the
`api.github.com` domain, then changed "Commits to show" to 5. The status line turned red and said 
"Couldn't load recent commits from GitHub. Check your connection and try again. 
The list below is from 12:53:10 PM." The 3 commits from before stayed visible, and a "Try again" 
button appeared below them. The blocked request makes `fetch()` reject, so it goes to the
`catch` block in `load()`.

**Unblock and retry:** I unchecked the api.github.com rule in the Network request blocking panel, 
then tabbed to "Try again" and pressed Enter. The status showed "Loading the 5 most recent commits…" 
and then turned green with 5 commits listed. The "Try again" button disappeared, and the page never reloaded.

**JavaScript disabled.** With JavaScript off, everything still worked:
- the navigation and all page text
- the projects index and its links to each detail page
- the GitHub repo link
- the noscript message linking to the full commit history

The "Commits to show" dropdown and the theme toggle were hidden, since both need JavaScript.

**Code that handles these cases**
- `public/scripts/repo-activity.js`:
  - `load()` sets the loading status, checks `response.ok`, validates
    the JSON, and renders the list.
  - Its `catch` calls `showError()`, which shows the message, keeps the
    old list with a timestamp, and unhides the retry button.
  - The retry button, created in `connectedCallback()`, calls `load()`
    again through `handleRetry()`.
  - The status `<p>` has `role="status"`, so screen readers announce
    each change.
- `src/pages/projects/[slug].astro`:
  - The `<noscript>` block links to the commit history.
  - The "Commits to show" control starts with `hidden`, and the script
    shows it.
- `public/styles.css`: `repo-activity:not(:defined) { display: none; }`
  hides the empty element when the script doesn't run.

### 3. Technical explanation (Option: B)

**Why fetch() didn't go to catch on a 404:** The promise from `fetch()`
only rejects when there's no HTTP response at all: the network is down,
the request is blocked, CORS fails, or it's aborted. A 404 is still a
complete response from the server, so `fetch()` resolves normally with
`response.ok` set to `false` and `response.status` set to `404`. Without
an explicit check, the code would try to read GitHub's error JSON
(`{"message": "Not Found"}`) as if it were commit data.

**Where my component checks for it:** 
In `load()` in
`public/scripts/repo-activity.js`:

    if (!response.ok) {
      const rateLimited =
        response.status === 403 && response.headers.get("x-ratelimit-remaining") === "0";
      throw new Error(rateLimited ? "rate-limit" : `HTTP ${response.status}`);
    }

Throwing here sends HTTP errors to the same `catch` block as network
failures. The `catch` picks a message based on the error. A 403 caused
by GitHub's hourly rate limit gets its own message, since retrying right
away won't help. As a second check, the code confirms the JSON is an
array before rendering it.

**What the visitor sees:** I tested this on
https://mojobatey.netlify.app/projects/iot-analytics/ by changing the
`repo` attribute in DevTools to `MojoBty/does-not-exist`. The status
line turned red and read "GitHub returned an error (HTTP 404), so recent
commits couldn't load." The commit list cleared, and a "Try again"
button appeared. After I changed the attribute back to
`MojoBty/IoT-Time-Series-Data-Analytics-Platform`, the commits loaded
again without a page reload. The project text and the GitHub link stayed
on the page, so the visitor could still reach the code directly.

<img width="240" height="350" alt="image" src="https://github.com/user-attachments/assets/b620cc31-31da-4251-9f6f-ef55879d183d" />


### 4. Changed requirement (Scenario B: A teammate who knows Markdown adds entries)

**Design decision:** A teammate should be able to add a project by
writing one Markdown file, without touching any `.astro` or TypeScript
code. The site already turns each file in `src/content/projects/` into
an index card and a detail page. The part that is missing is guidance on which
fields to fill in and a safety check before anything goes live. Visitors
wouldn't notice a change, except that they'd never see a broken or
unfinished project.

**Technical approach:**
- Add `docs/new-project-template.md`, a copy-ready entry with a short
  comment on each field.
- Keep the required fields in `src/content.config.ts` and give the
  schema clearer error messages (for example, "Add a title"). Also add
  an optional `draft: true` flag. A missing field already fails the build
  with an error that names the file and the field.
- Have `getSortedProjects()` in `src/lib/projects.ts` skip drafts. The
  homepage, the index, and the detail pages all use this function, so a
  draft is hidden everywhere.
- Run `npm run build` on every pull request, using a GitHub Action or
  Netlify deploy previews so mistakes are caught before merging.
- Add an "Adding a project" section to the README.

**Tradeoff:** Stricter rules mean more failed builds over small
mistakes. In return, we will not have broken pages shown to visitors.

**Testing.**
- Add a valid entry from the template, where it should appear on the index
  and get its own page.
- When you remove a required field, the build should fail and name the file with the error.
- If I set `draft: true`, the entry should disappear from the site.
- If I open a pull request with a broken entry, the check should fail.

### 5. AI code review

<img src="docs/ai-review-1.png" alt="AI code review, part 1 of 3" width="600">
<img src="docs/ai-review-2.png" alt="AI code review, part 2 of 3" width="600">
<img src="docs/ai-review-3.png" alt="AI code review, part 3 of 3" width="600">

**What it recommended:** I shared the "Commits to show" control from
`public/scripts/repo-activity.js`. The AI praised the comment explaining
why `customElements.define` runs last. It suggested building the
`<option>` elements from `ALLOWED_COUNTS` so the allowed counts live in
one place.

**Checking it against my code:** It was right that the counts are
duplicated: `src/pages/projects/[slug].astro` hard-codes 3, 5, and 10.
Its failure scenario was partly wrong, though. The `count` getter in
`RepoActivity` also checks `ALLOWED_COUNTS`, so a new option like 20
would show 3 commits right away, not only after a reload.

**Adopt the suggestion:** The tradeoff is small, because the control is
already hidden until the script runs, so visitors without JavaScript
lose nothing.

**How I'd verify it:** Each option should update the commit count, the
choice should survive a reload, an invalid saved value should fall back
to 3, and a page load should still make only one request. Adding 20 to
`ALLOWED_COUNTS` should then make it work with no HTML change.

## Extra Credit: Project Explorer

**Deployed app:** https://mojobatey.netlify.app/explore/

A recruiter can search my projects by technology,
see matching projects, and open a detail view without a page reload.
Results (`/explore/?tech=python`) and details
(`/explore/?tech=python&project=iot-analytics`) have shareable URLs that
work when refreshed or pasted into a new tab. Back and Forward restore
each view through `popstate`, and returning to the results restores the
search term. The project list comes from `/projects.json`, which is
generated at build time by `src/pages/projects.json.ts`.

**Implementation** (`public/scripts/explorer.js`):
- **Submit handler:** `handleSubmit()`, attached with
  `form.addEventListener("submit", handleSubmit)`.
- **fetch() call:** `method: "POST"`,
  `headers: { "Content-Type": "application/json" }`, and
  `body: JSON.stringify({ inputs: { tech } })`, sent to
  `https://api.oq-134b.site/validate-inputs`.
- **Response:** the code checks `response.ok`, reads the JSON, and uses
  the returned `data.inputs.tech` to call `navigate()`. `navigate()`
  pushes the new URL with `history.pushState`, and `render()` /
  `showResults()` build the result view. On failure, the status shows an
  error and a "Try again" button resubmits the form.

**Without `preventDefault()`:** the browser would do a normal GET form
submission and reload the page as `/explore/?tech=...`. The page would
unload before the `fetch()` POST finished, so the endpoint's response
would never be used, and the visitor would see a full page reload
instead of an in-page view change.
