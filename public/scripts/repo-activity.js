// <repo-activity repo="owner/name" count="3">
//
// Shows the most recent commits for a public GitHub repository so a
// visitor reviewing a project can see what changed lately and open any
// commit. Used on project detail pages (src/pages/projects/[slug].astro).
//
// Observed attributes:
//   repo  - "owner/name" of the repository
//   count - how many commits to show (3, 5, or 10)
//
// The "Commits to show" <select> on the surrounding page sets `count`,
// and its value is saved in localStorage (see the bottom of this file).

const ALLOWED_COUNTS = [3, 5, 10];
const DEFAULT_COUNT = 3;
const REPO_PATTERN = /^[\w.-]+\/[\w.-]+$/;

// Only link to commit pages on github.com.
function toSafeGitHubLink(value) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "github.com" ? url.href : null;
  } catch {
    return null;
  }
}

// Turns one item from the API into the fields we display, or returns
// null if the item doesn't have the shape we expect.
function toCommit(item) {
  const message = item?.commit?.message;
  const date = new Date(item?.commit?.author?.date);
  const url = toSafeGitHubLink(item?.html_url);

  if (typeof item?.sha !== "string" || typeof message !== "string" || !url) {
    return null;
  }

  return {
    shortSha: item.sha.slice(0, 7),
    title: message.split("\n")[0].trim() || "(no commit message)",
    date: Number.isNaN(date.getTime()) ? null : date,
    url,
  };
}

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" });

class RepoActivity extends HTMLElement {
  static get observedAttributes() {
    return ["repo", "count"];
  }

  constructor() {
    super();
    this.commits = [];
    this.loadedAt = null;
    this.controller = null;
    this.handleRetry = this.handleRetry.bind(this);
  }

  get repo() {
    const value = this.getAttribute("repo") ?? "";
    return REPO_PATTERN.test(value) ? value : null;
  }

  get count() {
    const value = Number(this.getAttribute("count"));
    return ALLOWED_COUNTS.includes(value) ? value : DEFAULT_COUNT;
  }

  connectedCallback() {
    if (this.built) return;
    this.built = true;

    this.status = document.createElement("p");
    this.status.className = "activity-status";
    this.status.setAttribute("role", "status");

    this.list = document.createElement("ol");
    this.list.className = "commit-list";

    this.retryButton = document.createElement("button");
    this.retryButton.type = "button";
    this.retryButton.textContent = "Try again";
    this.retryButton.hidden = true;
    this.retryButton.addEventListener("click", this.handleRetry);

    const fragment = document.createDocumentFragment();
    fragment.append(this.status, this.list, this.retryButton);
    this.append(fragment);

    this.load();
  }

  disconnectedCallback() {
    this.controller?.abort();
    this.retryButton.removeEventListener("click", this.handleRetry);
    this.built = false;
    this.replaceChildren();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    // Before connectedCallback runs, the first load picks up the value.
    if (!this.built || oldValue === newValue) return;
    if (name === "repo") this.commits = [];
    this.load();
  }

  handleRetry() {
    this.load();
  }

  async load() {
    const repo = this.repo;
    if (!repo) {
      this.showError("This project's repository name is missing or invalid.", false);
      return;
    }

    // A newer request replaces any request that is still running.
    this.controller?.abort();
    const controller = new AbortController();
    this.controller = controller;

    const count = this.count;
    this.setAttribute("aria-busy", "true");
    this.retryButton.hidden = true;
    this.setStatus(`Loading the ${count} most recent commits…`, "loading");

    try {
      const response = await fetch(
        `https://api.github.com/repos/${repo}/commits?per_page=${count}`,
        {
          headers: { Accept: "application/vnd.github+json" },
          signal: controller.signal,
        }
      );

      // fetch() only rejects on network failures, so HTTP errors such as
      // 404 or 403 (rate limit) have to be checked here.
      if (!response.ok) {
        const rateLimited =
          response.status === 403 && response.headers.get("x-ratelimit-remaining") === "0";
        throw new Error(rateLimited ? "rate-limit" : `HTTP ${response.status}`);
      }

      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error("Expected a list of commits.");
      }

      const commits = data.map(toCommit).filter(Boolean);
      if (data.length > 0 && commits.length === 0) {
        throw new Error("No commits had the expected fields.");
      }

      this.commits = commits;
      this.loadedAt = new Date();
      this.renderList();
      this.setStatus(
        commits.length === 0
          ? "This repository has no commits yet."
          : `Showing the ${commits.length} most recent commits, loaded from GitHub just now.`,
        "success"
      );
    } catch (error) {
      if (error.name === "AbortError") return;
      console.error("Could not load recent commits.", error);
      let message = "Couldn't load recent commits from GitHub. Check your connection and try again.";
      if (error.message === "rate-limit") {
        message = "GitHub's hourly request limit was reached, so recent commits couldn't load. Try again later.";
      } else if (error.message.startsWith("HTTP")) {
        message = `GitHub returned an error (${error.message}), so recent commits couldn't load.`;
      }
      this.showError(message, true);
    } finally {
      if (this.controller === controller) {
        this.controller = null;
        this.removeAttribute("aria-busy");
      }
    }
  }

  showError(message, canRetry) {
    // Keep any commits already on screen, but say they may be out of date.
    if (this.commits.length > 0 && this.loadedAt) {
      message += ` The list below is from ${this.loadedAt.toLocaleTimeString()}.`;
    }
    this.setStatus(message, "error");
    this.retryButton.hidden = !canRetry;
  }

  setStatus(message, state) {
    this.status.textContent = message;
    this.status.dataset.state = state;
  }

  renderList() {
    // Built with createElement/textContent, so commit messages are
    // always shown as text and never parsed as HTML.
    const items = this.commits.map((commit) => {
      const li = document.createElement("li");

      const link = document.createElement("a");
      link.href = commit.url;
      link.textContent = commit.title;

      const meta = document.createElement("span");
      meta.className = "commit-meta";

      const sha = document.createElement("code");
      sha.textContent = commit.shortSha;
      meta.append(sha);

      if (commit.date) {
        const time = document.createElement("time");
        time.dateTime = commit.date.toISOString();
        time.textContent = dateFormat.format(commit.date);
        meta.append(" · ", time);
      }

      li.append(link, meta);
      return li;
    });

    this.list.replaceChildren(...items);
  }
}

// ---------- Page control: "Commits to show" ----------

const COUNT_KEY = "portfolio-commit-count";

function readSavedCount() {
  try {
    const saved = Number(localStorage.getItem(COUNT_KEY));
    return ALLOWED_COUNTS.includes(saved) ? saved : DEFAULT_COUNT;
  } catch {
    return DEFAULT_COUNT;
  }
}

function saveCount(count) {
  try {
    localStorage.setItem(COUNT_KEY, String(count));
  } catch {
    // The setting still applies on this page if storage is unavailable.
  }
}

const countSelect = document.querySelector("#commit-count");
const widgets = document.querySelectorAll("repo-activity");

if (countSelect && widgets.length > 0) {
  const applyCount = (count) => {
    countSelect.value = String(count);
    widgets.forEach((widget) => widget.setAttribute("count", String(count)));
  };

  applyCount(readSavedCount());
  countSelect.closest(".activity-control").hidden = false;

  countSelect.addEventListener("change", () => {
    const count = Number(countSelect.value);
    applyCount(count);
    saveCount(count);
  });
}

// Defined last, so a saved count is already on the element when it
// upgrades and the first request uses it (no second request needed).
customElements.define("repo-activity", RepoActivity);
