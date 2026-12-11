// Builds /projects.json from the projects collection, so the explorer
// app can load the same entries the rest of the site uses.
import { getSortedProjects, projectUrl } from "../lib/projects";

export async function GET() {
  const projects = await getSortedProjects();
  const data = projects.map((project) => ({
    id: project.id,
    title: project.data.title,
    summary: project.data.summary,
    technologies: project.data.technologies,
    url: projectUrl(project.id),
  }));

  return new Response(JSON.stringify(data, null, 2), {
    headers: { "Content-Type": "application/json" },
  });
}
