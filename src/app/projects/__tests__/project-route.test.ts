import { describe, expect, it } from "vitest";
import {
  generateMetadata,
  generateStaticParams,
} from "@/app/projects/[slug]/page";
import { buildArchitectureTabs } from "@/components/case-study/ArchitectureExplorer";
import { portfolioData } from "@/content/portfolio.data";
import type { ProjectMoon } from "@/content/portfolio.types";
import { findProjectBySlug } from "@/lib/project-lookup";

const CUSTOM_PROJECT_FIXTURE: ProjectMoon = {
  id: "moon-custom-fixture",
  slug: "custom-fixture",
  title: "Orbital Telemetry Engine",
  tagline: "Deterministic event pipeline for distributed telemetry ingestion.",
  role: "Principal Systems Engineer",
  year: 2026,
  orbit: {
    radius: 15,
    speed: 0.12,
    inclinationDeg: 5,
    initialAngleDeg: 45,
  },
  techStack: ["TypeScript", "Next.js", "PostgreSQL", "Redis"],
  architectureSummary:
    "Stateless edge ingestion workers feeding partitioned PostgreSQL tables via idempotent queues.",
  hardestChallenge:
    "Guaranteeing ordered replay and zero duplicate writes across regional failovers.",
  metrics: [
    "99.98% delivery reliability under simulated partition tests",
    "p95 ingestion latency under 42ms",
  ],
  links: {
    repo: "https://github.com/example/orbital-telemetry",
    live: "https://telemetry.example.com",
    caseStudy: "https://telemetry.example.com/architecture",
  },
};

describe("project case-study route contract", () => {
  it("generateStaticParams returns exact { slug } entries matching portfolioData.projects", () => {
    const params = generateStaticParams();
    const expected = portfolioData.projects.map((project) => ({
      slug: project.slug,
    }));

    expect(params).toEqual(expected);
    expect(params.length).toBe(portfolioData.projects.length);
  });

  it("findProjectBySlug returns the matching ProjectMoon for every valid slug", () => {
    for (const expectedProject of portfolioData.projects) {
      const found = findProjectBySlug(expectedProject.slug);
      expect(found).toEqual(expectedProject);
    }
  });

  it("findProjectBySlug returns undefined for unknown or blank slugs", () => {
    expect(findProjectBySlug("non-existent")).toBeUndefined();
    expect(findProjectBySlug("")).toBeUndefined();
    expect(findProjectBySlug("   ")).toBeUndefined();
  });

  it("generateMetadata returns project title and tagline for a valid slug", async () => {
    const targetProject = portfolioData.projects[0];
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: targetProject.slug }),
    });

    expect(typeof metadata.title).toBe("string");
    expect(String(metadata.title)).toContain(targetProject.title);
    expect(metadata.description).toBe(targetProject.tagline);
  });

  it("generateMetadata returns clean fallback metadata without throwing for an unknown slug", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: "non-existent-project-slug" }),
    });

    expect(typeof metadata.title).toBe("string");
    expect(String(metadata.title).trim().length).toBeGreaterThan(0);
    expect(typeof metadata.description).toBe("string");
    expect(String(metadata.description).trim().length).toBeGreaterThan(0);
  });
});

describe("buildArchitectureTabs", () => {
  it("builds deterministic interactive sections from any ProjectMoon", () => {
    const firstPass = buildArchitectureTabs(CUSTOM_PROJECT_FIXTURE);
    const secondPass = buildArchitectureTabs(CUSTOM_PROJECT_FIXTURE);

    expect(firstPass).toEqual(secondPass);
    expect(firstPass).toHaveLength(3);

    const [architectureTab, challengeTab, stackMetricsTab] = firstPass;

    expect(architectureTab.id).toBe("architecture");
    expect(architectureTab.label).toMatch(/overview|architecture/i);
    expect(architectureTab.description).toBe(
      CUSTOM_PROJECT_FIXTURE.architectureSummary
    );

    expect(challengeTab.id).toBe("challenge");
    expect(challengeTab.label).toMatch(/challenge/i);
    expect(challengeTab.description).toBe(
      CUSTOM_PROJECT_FIXTURE.hardestChallenge
    );

    expect(stackMetricsTab.id).toBe("stack-metrics");
    expect(stackMetricsTab.label).toMatch(/stack/i);
    expect(stackMetricsTab.label).toMatch(/metrics/i);
    expect(stackMetricsTab.techStack).toEqual(CUSTOM_PROJECT_FIXTURE.techStack);
    expect(stackMetricsTab.metrics).toEqual(CUSTOM_PROJECT_FIXTURE.metrics);
  });

  it("builds valid tabs for every seeded project in portfolioData", () => {
    for (const project of portfolioData.projects) {
      const tabs = buildArchitectureTabs(project);

      expect(tabs).toHaveLength(3);
      expect(tabs.map((tab) => tab.id)).toEqual([
        "architecture",
        "challenge",
        "stack-metrics",
      ]);
      expect(tabs[0].description).toBe(project.architectureSummary);
      expect(tabs[1].description).toBe(project.hardestChallenge);
      expect(tabs[2].techStack).toEqual(project.techStack);
      expect(tabs[2].metrics).toEqual(project.metrics);
    }
  });
});
