const ENDPOINT = "https://api.oq-134b.site/validate-inputs";

const form = document.querySelector("#explorer-form");
const techInput = document.querySelector("#tech");
const statusEl = document.querySelector("#explorer-status");
const retryButton = document.querySelector("#explorer-retry");
const resultsView = document.querySelector("#results-view");
const resultsList = document.querySelector("#results-list");
const detailView = document.querySelector("#detail-view");

let projects = [];

function setStatus(message) {
  statusEl.textContent = message;
}

// Data

async function loadProjects() {
  const response = await fetch("/projects.json");
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  projects = await response.json();
}

function matchingProjects(tech) {
  const query = tech.toLowerCase();
  return projects.filter((project) =>
    project.technologies.some((t) => t.toLowerCase().includes(query))
  );
}

// Views

function render() {
  const params = new URLSearchParams(location.search);
  const tech = params.get("tech") ?? "";
  const projectId = params.get("project");

  techInput.value = tech; 
  resultsView.hidden = true;
  detailView.hidden = true;

  if (projectId) {
    showDetail(projectId, tech);
  } else if (tech) {
    showResults(tech);
  }
}

function showResults(tech) {
  const matches = matchingProjects(tech);
  resultsList.replaceChildren(
    ...matches.map((project) => {
      const li = document.createElement("li");
      const link = document.createElement("a");
      const params = new URLSearchParams({ tech, project: project.id });
      link.href = `/explore/?${params}`;
      link.textContent = project.title;
      link.dataset.project = project.id;
      const summary = document.createElement("p");
      summary.textContent = project.summary;
      li.append(link, summary);
      return li;
    })
  );

  setStatus(
    matches.length === 0
      ? `No projects use "${tech}". Try another technology, such as Python or SQL.`
      : `${matches.length} ${matches.length === 1 ? "project uses" : "projects use"} "${tech}".`
  );
  resultsView.hidden = false;
}

function showDetail(projectId, tech) {
  const project = projects.find((p) => p.id === projectId);
  if (!project) {
    setStatus("That project wasn't found.");
    return;
  }

  document.querySelector("#detail-title").textContent = project.title;
  document.querySelector("#detail-summary").textContent = project.summary;
  document.querySelector("#detail-tech").replaceChildren(
    ...project.technologies.map((t) => {
      const li = document.createElement("li");
      li.textContent = t;
      return li;
    })
  );
  document.querySelector("#detail-link").href = project.url;
  document.querySelector("#back-to-results").href = tech
    ? `/explore/?${new URLSearchParams({ tech })}`
    : "/explore/";

  setStatus("");
  detailView.hidden = false;
  document.querySelector("#detail-title").focus();
}

function navigate(url) {
  history.pushState(null, "", url);
  render();
}

//  Form submit POST to the course endpoint

async function handleSubmit(event) {
  event.preventDefault();

  const tech = techInput.value.trim();
  if (!tech) {
    setStatus("Enter a technology to search for, such as Python.");
    techInput.focus();
    return;
  }

  setStatus(`Searching for "${tech}"…`);
  retryButton.hidden = true;

  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inputs: { tech } }),
    });

    // fetch() only rejects on network failures, so a 400 or 500 has to
    // be checked here
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const returned = data?.inputs?.tech;
    if (typeof returned !== "string") {
      throw new Error("The response didn't include the submitted technology.");
    }

    // Use the validated value from the endpoint to build the result view.
    navigate(`/explore/?${new URLSearchParams({ tech: returned })}`);
  } catch (error) {
    console.error("Search request failed.", error);
    setStatus("Couldn't reach the search service. Check your connection and try again.");
    retryButton.hidden = false;
  }
}

// Wiring

form.addEventListener("submit", handleSubmit);
retryButton.addEventListener("click", () => form.requestSubmit());

// Open a result in the detail view without a full page load.
resultsList.addEventListener("click", (event) => {
  const link = event.target.closest("a[data-project]");
  if (!link) return;
  event.preventDefault();
  navigate(link.href);
});

document.querySelector("#back-to-results").addEventListener("click", (event) => {
  event.preventDefault();
  navigate(event.currentTarget.href);
});

// Back and Forward buttons
window.addEventListener("popstate", render);

loadProjects()
  .then(render)
  .catch((error) => {
    console.error(error);
    setStatus("Couldn't load the project list. Refresh the page to try again.");
  });
