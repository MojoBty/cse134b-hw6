import { getCollection } from "astro:content";

// All project entries, in the order set by each file's `order` field.
// Used by the homepage, the projects index, and the detail pages so all
// three always list the same entries in the same order.
export async function getSortedProjects() {
  const projects = await getCollection("projects");
  return projects.sort(
    (a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title)
  );
}

export const projectUrl = (id: string) => `/projects/${id}/`;
