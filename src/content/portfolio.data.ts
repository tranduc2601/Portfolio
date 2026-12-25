import type { PortfolioData } from "./portfolio.types";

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
  projects: [
    {
      id: "moon-polyglot",
      slug: "polyglot",
      title: "Polyglot",
      tagline:
        "TODO_REPLACE_WITH_REAL_COPY: Multi-language learning and translation workflow platform.",
      role: "Fullstack Engineer",
      year: 2026,
      orbit: {
        radius: 6.5,
        speed: 0.28,
        inclinationDeg: 8,
        initialAngleDeg: 0,
      },
      techStack: ["TypeScript", "Next.js", "PostgreSQL", "Docker"],
      architectureSummary:
        "TODO_REPLACE_WITH_REAL_COPY: Modular web application separating API domain services, persistent PostgreSQL storage, and typed frontend views.",
      hardestChallenge:
        "TODO_REPLACE_WITH_REAL_COPY: Keeping cross-locale state consistent under concurrent user edits while preserving sub-second page responsiveness.",
      metrics: [
        "TODO_REPLACE_WITH_REAL_COPY: Placeholder latency and adoption metrics.",
      ],
      links: {
        repo: "https://github.com/TODO_REPLACE_WITH_REAL_COPY/polyglot",
      },
    },
    {
      id: "moon-elms",
      slug: "elms",
      title: "ELMS",
      tagline:
        "TODO_REPLACE_WITH_REAL_COPY: Enterprise Learning Management System for course delivery and assessment.",
      role: "Fullstack Engineer",
      year: 2026,
      orbit: {
        radius: 9.5,
        speed: 0.19,
        inclinationDeg: -12,
        initialAngleDeg: 120,
      },
      techStack: ["TypeScript", "React", "Java", "PostgreSQL"],
      architectureSummary:
        "TODO_REPLACE_WITH_REAL_COPY: B2C web frontend paired with a relational backend service managing courses, learner progress, and role-based access.",
      hardestChallenge:
        "TODO_REPLACE_WITH_REAL_COPY: Coordinating multi-step enrollment and progress invariants cleanly across frontend and backend boundaries.",
      metrics: [
        "TODO_REPLACE_WITH_REAL_COPY: Placeholder active learner and completion metrics.",
      ],
      links: {
        repo: "https://github.com/TODO_REPLACE_WITH_REAL_COPY/elms",
      },
    },
    {
      id: "moon-portfolio-core",
      slug: "portfolio-core",
      title: "Portfolio-Core",
      tagline:
        "TODO_REPLACE_WITH_REAL_COPY: SSOT-driven interactive engineering portfolio with AI-readable metadata.",
      role: "Creator & Fullstack Engineer",
      year: 2026,
      orbit: {
        radius: 12.5,
        speed: 0.14,
        inclinationDeg: 15,
        initialAngleDeg: 240,
      },
      techStack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Vitest"],
      architectureSummary:
        "TODO_REPLACE_WITH_REAL_COPY: Strict TypeScript single source of truth feeding semantic HTML, runtime validation, and an automated /llms.txt endpoint.",
      hardestChallenge:
        "TODO_REPLACE_WITH_REAL_COPY: Designing a zero-drift content contract capable of powering both semantic web views and future 3D orbital scenes.",
      metrics: [
        "TODO_REPLACE_WITH_REAL_COPY: 100% typed SSOT validation and automated build/lint/test gates.",
      ],
      links: {
        repo: "https://github.com/TODO_REPLACE_WITH_REAL_COPY/portfolio-core",
      },
    },
  ],
};
