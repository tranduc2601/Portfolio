import { describe, expect, it } from "vitest";
import nextConfig from "../../../next.config";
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

  it("rejects unsafe or non-https link protocols in profile.links", () => {
    const base = clonePortfolioData();
    const unsafeProfileLinks: PortfolioData = {
      ...base,
      profile: {
        ...base.profile,
        links: {
          github: "data:text/html,<script>alert(1)</script>",
          linkedin: "http://linkedin.com/in/example",
          website: "javascript:alert(1)",
          email: "javascript:alert(1)",
        },
      },
    };

    const result = validatePortfolioData(unsafeProfileLinks);

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => /profile\.links\.github/i.test(e))).toBe(
      true
    );
    expect(result.errors.some((e) => /profile\.links\.linkedin/i.test(e))).toBe(
      true
    );
    expect(result.errors.some((e) => /profile\.links\.website/i.test(e))).toBe(
      true
    );
    expect(result.errors.some((e) => /profile\.links\.email/i.test(e))).toBe(
      true
    );
  });

  it("rejects unsafe or non-https link protocols in project.links", () => {
    const base = clonePortfolioData();
    const unsafeProjectLinks: PortfolioData = {
      ...base,
      projects: base.projects.map((project, index) =>
        index === 0
          ? {
              ...project,
              links: {
                repo: "javascript:alert(1)",
                live: "data:text/html,<h1>injected</h1>",
                caseStudy: "http://example.com/case-study",
              },
            }
          : project
      ),
    };

    const result = validatePortfolioData(unsafeProjectLinks);

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => /projects\[0\]\.links\.repo/i.test(e))).toBe(
      true
    );
    expect(result.errors.some((e) => /projects\[0\]\.links\.live/i.test(e))).toBe(
      true
    );
    expect(
      result.errors.some((e) => /projects\[0\]\.links\.caseStudy/i.test(e))
    ).toBe(true);
  });

  it("rejects malformed URLs across profile.links and project.links", () => {
    const base = clonePortfolioData();
    const malformedLinksData: PortfolioData = {
      ...base,
      profile: {
        ...base.profile,
        links: {
          github: "not-a-valid-url",
          linkedin: "://missing-scheme",
          website: "   ",
          email: "mailto:invalid-email-without-at",
        },
      },
      projects: base.projects.map((project, index) =>
        index === 0
          ? {
              ...project,
              links: {
                repo: "not a url at all",
                live: "https://",
                caseStudy: "   ",
              },
            }
          : project
      ),
    };

    const result = validatePortfolioData(malformedLinksData);

    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => /profile\.links\.github/i.test(e))).toBe(
      true
    );
    expect(result.errors.some((e) => /profile\.links\.linkedin/i.test(e))).toBe(
      true
    );
    expect(result.errors.some((e) => /profile\.links\.website/i.test(e))).toBe(
      true
    );
    expect(result.errors.some((e) => /profile\.links\.email/i.test(e))).toBe(
      true
    );
    expect(result.errors.some((e) => /projects\[0\]\.links\.repo/i.test(e))).toBe(
      true
    );
    expect(result.errors.some((e) => /projects\[0\]\.links\.live/i.test(e))).toBe(
      true
    );
    expect(
      result.errors.some((e) => /projects\[0\]\.links\.caseStudy/i.test(e))
    ).toBe(true);
  });

  it("accepts valid https URLs and mailto email links", () => {
    const base = clonePortfolioData();
    const validLinksData: PortfolioData = {
      ...base,
      profile: {
        ...base.profile,
        links: {
          github: "https://github.com/tranduc2601",
          linkedin: "https://linkedin.com/in/example",
          website: "https://example.com",
          email: "mailto:dev@example.com",
        },
      },
      projects: base.projects.map((project, index) =>
        index === 0
          ? {
              ...project,
              links: {
                repo: "https://github.com/tranduc2601/Portfolio",
                live: "https://portfolio.example.com",
                caseStudy: "https://portfolio.example.com/projects/polyglot",
              },
            }
          : project
      ),
    };

    const result = validatePortfolioData(validLinksData);

    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });
});

describe("nextConfig security headers", () => {
  it("configures baseline security headers for /:path*", async () => {
    expect(typeof nextConfig.headers).toBe("function");
    const headerRules = await nextConfig.headers!();
    const globalRule = headerRules.find((rule) => rule.source === "/:path*");

    expect(globalRule).toBeDefined();

    const headerMap = new Map(
      (globalRule?.headers ?? []).map((header) => [header.key, header.value])
    );

    expect(headerMap.get("X-Content-Type-Options")).toBe("nosniff");
    expect(headerMap.get("Referrer-Policy")).toBe(
      "strict-origin-when-cross-origin"
    );
    expect(headerMap.get("X-Frame-Options")).toBe("DENY");
    expect(headerMap.get("Permissions-Policy")).toBe(
      "camera=(), microphone=(), geolocation=()"
    );

    const csp = headerMap.get("Content-Security-Policy");
    expect(csp).toBeDefined();
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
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

  it("contains zero TODO_REPLACE_WITH_REAL_COPY placeholders in serialized portfolioData and renderLlmsTxt output", () => {
    const serializedData = JSON.stringify(portfolioData);
    const llmsOutput = renderLlmsTxt(portfolioData);

    expect(serializedData).not.toContain("TODO_REPLACE_WITH_REAL_COPY");
    expect(llmsOutput).not.toContain("TODO_REPLACE_WITH_REAL_COPY");
  });
});
