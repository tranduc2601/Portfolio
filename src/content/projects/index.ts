import type { ProjectMoon } from "@/content/portfolio.types";
import { loadProjectsFromJsonMap } from "@/content/project-loader";
import polyglotProject from "./01-polyglot.json";
import elmsProject from "./02-elms.json";
import portfolioCoreProject from "./03-portfolio-core.json";

const REGISTERED_PROJECT_JSON_MAP: Readonly<Record<string, string>> = {
  "01-polyglot.json": JSON.stringify(polyglotProject),
  "02-elms.json": JSON.stringify(elmsProject),
  "03-portfolio-core.json": JSON.stringify(portfolioCoreProject),
};

export function loadRegisteredProjects(): readonly ProjectMoon[] {
  return loadProjectsFromJsonMap(REGISTERED_PROJECT_JSON_MAP);
}
