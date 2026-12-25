import type { PortfolioData } from "./portfolio.types";
import { loadRegisteredProjects } from "./projects";

/**
 * Single Source of Truth (SSOT) for portfolio profile and orbiting project moons.
 * Entries tagged with TODO_REPLACE_WITH_REAL_COPY are Phase 1 placeholders
 * ready for Product Owner copy replacement without changing schema or routes.
 */
export const portfolioData: PortfolioData = {
  profile: {
    name: "TODO_REPLACE_WITH_REAL_COPY: Engineer Name",
    role: "Fullstack Software Engineer",
    headline:
      "TODO_REPLACE_WITH_REAL_COPY: Building reliable distributed web applications and interactive systems.",
    summary:
      "TODO_REPLACE_WITH_REAL_COPY: Fullstack engineer focused on TypeScript, modern React/Next.js frontends, resilient backend APIs, and verifiable software delivery.",
    location: "TODO_REPLACE_WITH_REAL_COPY: Vietnam (UTC+7)",
    coreSkills: [
      "TypeScript",
      "Next.js",
      "React",
      "Node.js",
      "PostgreSQL",
      "System Design",
    ],
    links: {
      github: "https://github.com/TODO_REPLACE_WITH_REAL_COPY",
      linkedin: "https://linkedin.com/in/TODO_REPLACE_WITH_REAL_COPY",
      website: "https://example.com",
    },
  },
  projects: loadRegisteredProjects(),
};
