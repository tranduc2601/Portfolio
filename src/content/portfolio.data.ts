import type { PortfolioData } from "./portfolio.types";
import { loadRegisteredProjects } from "./projects";

/**
 * Single Source of Truth (SSOT) for portfolio profile and orbiting project moons.
 * Hydrated from verified local identity and repository metadata; optional links
 * not verified locally (LinkedIn, custom website) are omitted intentionally.
 */
export const portfolioData: PortfolioData = {
  profile: {
    name: "Tran Minh Duc",
    role: "Fullstack Software Engineer",
    headline:
      "Fullstack engineer building TypeScript/Next.js frontends, multi-service Node.js and Spring Boot backends, and PostgreSQL data platforms.",
    summary:
      "Fullstack software engineer working across Next.js 16, React 19, TypeScript, Fastify microservices, Java 25 / Spring Boot 4 services, and PostgreSQL. Focused on strict domain contracts, security hardening, deterministic testing, and verifiable delivery across web and 3D interfaces.",
    location: "Vietnam (UTC+7)",
    coreSkills: [
      "TypeScript",
      "Next.js",
      "React",
      "Node.js",
      "Fastify",
      "Java",
      "Spring Boot",
      "PostgreSQL",
      "Docker",
      "System Design",
    ],
    links: {
      github: "https://github.com/tranduc2601",
      email: "mailto:2601minhduc@gmail.com",
    },
  },
  projects: loadRegisteredProjects(),
};
