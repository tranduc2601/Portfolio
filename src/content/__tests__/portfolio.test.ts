import { describe, expect, it } from "vitest";
import { GET as getLlmsTxt } from "@/app/llms.txt/route";
import { portfolioData } from "@/content/portfolio.data";
import type { PortfolioData } from "@/content/portfolio.types";
import { validatePortfolioData } from "@/content/portfolio.validator";
import { renderLlmsTxt } from "@/lib/llms";

function clonePortfolioData(overrides?: Partial<PortfolioData>): PortfolioData {
  return {
    profile: {
      ...portfolioData.profile,
      coreSkills: [...portfolioData.profile.coreSkills],
      links: { ...portfolioData.profile.links },
    },
    projects: portfolioData.projects.map((project) => ({
      ...project,
      orbit: { ...project.orbit },
      techStack: [...project.techStack],
      metrics: [...project.metrics],
      links: { ...project.links },
    })),
    ...overrides,
  };
}

describe("validatePortfolioData", () => {
  it("accepts the seeded portfolioData SSOT", () => {
    const result = validatePortfolioData(portfolioData);

    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("rejects projects with orbit radius <= 0", () => {
    const base = clonePortfolioData();
    const invalidZeroRadius: PortfolioData = {
      ...base,
      projects: base.projects.map((project, index) =>
        index === 0
          ? { ...project, orbit: { ...project.orbit, radius: 0 } }
          : project
      ),
    };
    const invalidNegativeRadius: PortfolioData = {
      ...base,
      projects: base.projects.map((project, index) =>
        index === 1
          ? { ...project, orbit: { ...project.orbit, radius: -3.5 } }
          : project
      ),
    };

    const zeroResult = validatePortfolioData(invalidZeroRadius);
    const negativeResult = validatePortfolioData(invalidNegativeRadius);

    expect(zeroResult.valid).toBe(false);
    expect(zeroResult.errors.some((e) => /radius/i.test(e))).toBe(true);
    expect(negativeResult.valid).toBe(false);
    expect(negativeResult.errors.some((e) => /radius/i.test(e))).toBe(true);
  });

  it("rejects duplicate project slugs", () => {
    const base = clonePortfolioData();
    const duplicateSlugData: PortfolioData = {
      ...base,
      projects: base.projects.map((project, index) =>
        index === 1 ? { ...project, slug: base.projects[0].slug } : project
      ),
    };

    const result = validatePortfolioData(duplicateSlugData);

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => /duplicate.*slug/i.test(e))).toBe(true);
  });

  it("rejects empty project titles", () => {
    const base = clonePortfolioData();
    const emptyTitleData: PortfolioData = {
      ...base,
      projects: base.projects.map((project, index) =>
        index === 0 ? { ...project, title: "   " } : project
      ),
    };

    const result = validatePortfolioData(emptyTitleData);

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => /title/i.test(e))).toBe(true);
  });
});

describe("renderLlmsTxt", () => {
  it("outputs engineer profile details, all project titles, and all tech stack items", () => {
    const output = renderLlmsTxt(portfolioData);

    expect(output).toContain(portfolioData.profile.name);
    expect(output).toContain(portfolioData.profile.role);

    for (const project of portfolioData.projects) {
      expect(output).toContain(project.title);
      for (const tech of project.techStack) {
        expect(output).toContain(tech);
      }
    }
  });

  it("serves text/plain; charset=utf-8 from /llms.txt route handler", async () => {
    const response = getLlmsTxt();
    const text = await response.text();

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe(
      "text/plain; charset=utf-8"
    );
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(text).toBe(renderLlmsTxt(portfolioData));
  });
});
