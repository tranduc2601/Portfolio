import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { portfolioData } from "@/content/portfolio.data";
import { validatePortfolioData } from "@/content/portfolio.validator";
import { loadRegisteredProjects } from "@/content/projects";

const EXPECTED_PROJECT_FILES = [
  "01-polyglot.json",
  "02-elms.json",
  "03-portfolio-core.json",
] as const;

describe("projects registry", () => {
  it("loads 3 validated ProjectMoon entries in deterministic filename order", () => {
    const projects = loadRegisteredProjects();

    expect(projects).toHaveLength(3);
    expect(projects.map((project) => project.slug)).toEqual([
      "polyglot",
      "elms",
      "portfolio-core",
    ]);
    expect(projects.map((project) => project.id)).toEqual([
      "moon-polyglot",
      "moon-elms",
      "moon-portfolio-core",
    ]);

    for (const project of projects) {
      expect(project.tagline.trim().length).toBeGreaterThan(0);
      expect(JSON.stringify(project)).not.toContain(
        "TODO_REPLACE_WITH_REAL_COPY"
      );
      if (project.links.repo !== undefined) {
        expect(project.links.repo).toMatch(/^https:\/\//);
      }
    }

    const projectsBySlug = new Map(
      projects.map((project) => [project.slug, project])
    );
    expect(projectsBySlug.get("polyglot")?.links.repo).toMatch(/^https:\/\//);
    expect(projectsBySlug.get("portfolio-core")?.links.repo).toMatch(
      /^https:\/\//
    );
  });

  it("omits manual orbit coordinates in JSON files and fills valid auto-orbit values", () => {
    const projectsDir = path.resolve(__dirname, "..");

    for (const fileName of EXPECTED_PROJECT_FILES) {
      const filePath = path.join(projectsDir, fileName);
      const raw = readFileSync(filePath, "utf8");
      const parsed: unknown = JSON.parse(raw);

      expect(typeof parsed).toBe("object");
      expect(parsed).not.toBeNull();
      expect("orbit" in (parsed as Record<string, unknown>)).toBe(false);
    }

    const projects = loadRegisteredProjects();
    expect(projects).toHaveLength(3);

    expect(projects[0].orbit.initialAngleDeg).toBeCloseTo(0, 6);
    expect(projects[1].orbit.initialAngleDeg).toBeCloseTo(120, 6);
    expect(projects[2].orbit.initialAngleDeg).toBeCloseTo(240, 6);

    for (const project of projects) {
      expect(Number.isFinite(project.orbit.radius)).toBe(true);
      expect(project.orbit.radius).toBeGreaterThan(0);
      expect(Number.isFinite(project.orbit.speed)).toBe(true);
      expect(Number.isFinite(project.orbit.inclinationDeg)).toBe(true);
      expect(Number.isFinite(project.orbit.initialAngleDeg)).toBe(true);
    }

    expect(projects[1].orbit.radius).toBeGreaterThan(projects[0].orbit.radius);
    expect(projects[2].orbit.radius).toBeGreaterThan(projects[1].orbit.radius);
  });

  it("passes full validatePortfolioData with portfolioData.profile", () => {
    const projects = loadRegisteredProjects();
    const validation = validatePortfolioData({
      profile: portfolioData.profile,
      projects,
    });

    expect(validation.valid).toBe(true);
    expect(validation.errors).toEqual([]);
  });
});
