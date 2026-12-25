import { afterEach, describe, expect, it, vi } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { portfolioData } from "@/content/portfolio.data";
import type { PortfolioData } from "@/content/portfolio.types";
import {
  buildPortfolioJsonLd,
  DEFAULT_SITE_URL,
  resolveSiteUrl,
  serializeJsonLdSafe,
} from "@/lib/structured-data";

vi.mock("next/font/google", () => ({
  Geist: () => ({ variable: "--font-geist-sans" }),
  Geist_Mono: () => ({ variable: "--font-geist-mono" }),
}));

vi.mock("@/app/globals.css", () => ({}));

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

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("resolveSiteUrl", () => {
  it("normalizes valid https origins by stripping trailing slashes, paths, and whitespace", () => {
    expect(resolveSiteUrl("https://portfolio.dev/")).toBe(
      "https://portfolio.dev"
    );
    expect(resolveSiteUrl("  https://portfolio.dev///  ")).toBe(
      "https://portfolio.dev"
    );
    expect(resolveSiteUrl("https://PORTFOLIO.DEV/projects?a=1#top")).toBe(
      "https://portfolio.dev"
    );
    expect(resolveSiteUrl("https://portfolio.dev:8443/sub/")).toBe(
      "https://portfolio.dev:8443"
    );
  });

  it("normalizes http origins to a valid https origin", () => {
    expect(resolveSiteUrl("http://portfolio.dev/")).toBe(
      "https://portfolio.dev"
    );
  });

  it("falls back cleanly to DEFAULT_SITE_URL when unset or invalid", () => {
    expect(resolveSiteUrl(undefined)).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl("")).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl("   ")).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl("not-a-valid-url")).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl("://missing-scheme")).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl("https://")).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl("https://user:pass@portfolio.dev")).toBe(
      DEFAULT_SITE_URL
    );
  });

  it("rejects javascript: and non-http(s) protocols cleanly", () => {
    expect(resolveSiteUrl("javascript:alert(1)")).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl("JAVASCRIPT:alert(document.cookie)")).toBe(
      DEFAULT_SITE_URL
    );
    expect(resolveSiteUrl("data:text/html,<script>alert(1)</script>")).toBe(
      DEFAULT_SITE_URL
    );
    expect(resolveSiteUrl("ftp://files.example.com")).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl("file:///etc/passwd")).toBe(DEFAULT_SITE_URL);
    expect(resolveSiteUrl("mailto:dev@example.com")).toBe(DEFAULT_SITE_URL);
  });

  it("follows NEXT_PUBLIC_SITE_URL -> production VERCEL_PROJECT_PRODUCTION_URL -> VERCEL_URL -> DEFAULT_SITE_URL fallback chain", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://custom.example.dev/");
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "prod.vercel.app");
    vi.stubEnv("VERCEL_URL", "deploy-123.vercel.app");
    expect(resolveSiteUrl()).toBe("https://custom.example.dev");

    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    expect(resolveSiteUrl()).toBe("https://prod.vercel.app");
    expect(resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL)).toBe(
      "https://prod.vercel.app"
    );

    vi.stubEnv("VERCEL_ENV", "preview");
    expect(resolveSiteUrl()).toBe("https://deploy-123.vercel.app");

    vi.stubEnv("VERCEL_ENV", "development");
    expect(resolveSiteUrl()).toBe("https://deploy-123.vercel.app");

    vi.stubEnv("VERCEL_URL", "");
    expect(resolveSiteUrl()).toBe(DEFAULT_SITE_URL);
  });

  it("safely prefixes https:// for bare Vercel hostnames and rejects unsafe protocols in Vercel env vars", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv(
      "VERCEL_PROJECT_PRODUCTION_URL",
      "my-portfolio.vercel.app:8443/path"
    );
    vi.stubEnv("VERCEL_URL", "");
    expect(resolveSiteUrl()).toBe("https://my-portfolio.vercel.app:8443");

    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "javascript:alert(1)");
    vi.stubEnv("VERCEL_URL", "data:text/html,<script>alert(1)</script>");
    expect(resolveSiteUrl()).toBe(DEFAULT_SITE_URL);

    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "ftp://files.example.com");
    vi.stubEnv("VERCEL_URL", "user:pass@evil.vercel.app");
    expect(resolveSiteUrl()).toBe(DEFAULT_SITE_URL);

    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "not-a-valid-hostname");
    vi.stubEnv("VERCEL_URL", "preview-abc.vercel.app/");
    expect(resolveSiteUrl()).toBe("https://preview-abc.vercel.app");
  });
});

describe("buildPortfolioJsonLd", () => {
  it("emits a valid Schema.org @graph with Person and SoftwareSourceCode for every project moon", () => {
    const siteUrl = "https://engineer.example.dev/";
    const graph = buildPortfolioJsonLd(portfolioData, siteUrl);

    expect(graph["@context"]).toBe("https://schema.org");
    expect(Array.isArray(graph["@graph"])).toBe(true);
    expect(graph["@graph"]).toHaveLength(1 + portfolioData.projects.length);

    const person = graph["@graph"].find((node) => node["@type"] === "Person");
    expect(person).toBeDefined();
    expect(person?.["@id"]).toBe("https://engineer.example.dev/#person");
    expect(person?.name).toBe(portfolioData.profile.name);
    expect(person?.jobTitle).toBe(portfolioData.profile.role);
    expect(person?.description).toBe(portfolioData.profile.summary);
    expect(person?.url).toBe("https://engineer.example.dev/");
    expect(person?.knowsAbout).toEqual(portfolioData.profile.coreSkills);
    const expectedSameAs = [
      portfolioData.profile.links.github,
      portfolioData.profile.links.linkedin,
      portfolioData.profile.links.website,
    ].filter(
      (link): link is string =>
        typeof link === "string" && /^https:\/\//.test(link)
    );
    expect(expectedSameAs.length).toBeGreaterThan(0);
    expect(person?.sameAs).toEqual(expectedSameAs);

    const softwareNodes = graph["@graph"].filter(
      (node) => node["@type"] === "SoftwareSourceCode"
    );
    expect(softwareNodes).toHaveLength(portfolioData.projects.length);

    for (const project of portfolioData.projects) {
      const node = softwareNodes.find((item) => item.identifier === project.id);
      expect(node).toBeDefined();
      expect(node?.["@id"]).toBe(
        `https://engineer.example.dev/projects/${project.slug}#software`
      );
      expect(node?.name).toBe(project.title);
      expect(node?.description).toBe(project.tagline);
      expect(node?.url).toBe(
        `https://engineer.example.dev/projects/${project.slug}`
      );
      expect(node?.author).toEqual({
        "@id": "https://engineer.example.dev/#person",
      });
      expect(node?.programmingLanguage).toEqual(project.techStack);
      expect(node?.datePublished).toBe(String(project.year));
      expect(node?.codeRepository).toBe(project.links.repo);
    }
  });

  it("includes optional linkedin and website URLs in Person.sameAs when populated", () => {
    const fixtureData = clonePortfolioData({
      profile: {
        ...portfolioData.profile,
        links: {
          ...portfolioData.profile.links,
          linkedin: "https://linkedin.com/in/tran-minh-duc",
          website: "https://tranminhduc.dev",
        },
      },
    });

    const graph = buildPortfolioJsonLd(
      fixtureData,
      "https://engineer.example.dev"
    );
    const person = graph["@graph"].find((node) => node["@type"] === "Person");

    expect(person).toBeDefined();
    expect(person?.sameAs).toEqual([
      fixtureData.profile.links.github,
      "https://linkedin.com/in/tran-minh-duc",
      "https://tranminhduc.dev",
    ]);
  });

  it("rejects invalid portfolio SSOT data via assertValidPortfolioData", () => {
    const invalidData = clonePortfolioData({ projects: [] });

    expect(() =>
      buildPortfolioJsonLd(invalidData, "https://engineer.example.dev")
    ).toThrow(/Invalid portfolio SSOT data/i);
  });
});

describe("serializeJsonLdSafe", () => {
  it("escapes <, >, &, U+2028, and U+2029 so script-breakout payloads cannot escape a JSON-LD script tag", () => {
    const xssPayload = {
      "@context": "https://schema.org",
      name: "</script><script>alert(1)</script>",
      detail: "A & B \u2028 line-sep \u2029 para-sep",
    };

    const serialized = serializeJsonLdSafe(xssPayload);

    expect(serialized).not.toContain("<");
    expect(serialized).not.toContain(">");
    expect(serialized).not.toContain("&");
    expect(serialized).not.toContain("\u2028");
    expect(serialized).not.toContain("\u2029");
    expect(serialized.toLowerCase()).not.toContain("</script>");

    expect(serialized).toContain(
      "\\u003c/script\\u003e\\u003cscript\\u003ealert(1)\\u003c/script\\u003e"
    );
    expect(serialized).toContain("\\u0026");
    expect(serialized).toContain("\\u2028");
    expect(serialized).toContain("\\u2029");

    expect(JSON.parse(serialized)).toEqual(xssPayload);
  });

  it("safely serializes a full portfolio JSON-LD graph containing hostile strings", () => {
    const hostileData = clonePortfolioData({
      profile: {
        ...portfolioData.profile,
        name: "Dev </script><script>alert(1)</script>",
        summary: "R&D \u2028 engineer \u2029 summary",
      },
    });

    const graph = buildPortfolioJsonLd(hostileData, "https://portfolio.dev");
    const serialized = serializeJsonLdSafe(graph);

    expect(serialized).not.toMatch(/[<>&\u2028\u2029]/);
    expect(JSON.parse(serialized)).toEqual(graph);
  });

  it("throws when payload cannot be serialized to JSON", () => {
    expect(() => serializeJsonLdSafe(undefined)).toThrow(TypeError);
  });
});

describe("robots()", () => {
  it("returns an allow-all rule and sitemap URL using DEFAULT_SITE_URL when env is unset", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");

    const result = robots();

    expect(result.rules).toEqual({
      userAgent: "*",
      allow: "/",
    });
    expect(result.sitemap).toBe(`${DEFAULT_SITE_URL}/sitemap.xml`);
  });

  it("uses normalized NEXT_PUBLIC_SITE_URL for sitemap URL and rejects unsafe protocols", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://portfolio.dev/");
    expect(robots().sitemap).toBe("https://portfolio.dev/sitemap.xml");

    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "javascript:alert(1)");
    expect(robots().sitemap).toBe(`${DEFAULT_SITE_URL}/sitemap.xml`);
  });

  it("disallows crawling and omits sitemap when VERCEL_ENV is preview", () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://portfolio.dev");
    vi.stubEnv("VERCEL_URL", "portfolio-preview-123.vercel.app");

    const result = robots();

    expect(result.rules).toEqual({
      userAgent: "*",
      disallow: "/",
    });
    expect(result.sitemap).toBeUndefined();
    expect("sitemap" in result).toBe(false);
  });

  it("uses VERCEL_PROJECT_PRODUCTION_URL in production when NEXT_PUBLIC_SITE_URL is unset", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "portfolio.vercel.app");

    const result = robots();

    expect(result.rules).toEqual({
      userAgent: "*",
      allow: "/",
    });
    expect(result.sitemap).toBe("https://portfolio.vercel.app/sitemap.xml");
  });
});

describe("sitemap()", () => {
  it("includes /, /llms.txt, and /projects/${slug} for every project in portfolioData.projects", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://portfolio.dev/");

    const entries = sitemap();
    const urls = entries.map((entry) => entry.url);

    expect(urls).toContain("https://portfolio.dev/");
    expect(urls).toContain("https://portfolio.dev/llms.txt");

    for (const project of portfolioData.projects) {
      expect(urls).toContain(`https://portfolio.dev/projects/${project.slug}`);
    }

    expect(urls).toHaveLength(2 + portfolioData.projects.length);
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("falls back to DEFAULT_SITE_URL when NEXT_PUBLIC_SITE_URL is unset", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");

    const entries = sitemap();
    const urls = entries.map((entry) => entry.url);

    expect(urls).toContain(`${DEFAULT_SITE_URL}/`);
    expect(urls).toContain(`${DEFAULT_SITE_URL}/llms.txt`);
    for (const project of portfolioData.projects) {
      expect(urls).toContain(`${DEFAULT_SITE_URL}/projects/${project.slug}`);
    }
  });
});

function expectMetadataBaseOrigin(value: unknown, expectedOrigin: string): void {
  expect(value).toBeInstanceOf(URL);
  if (value instanceof URL) {
    expect(value.origin).toBe(expectedOrigin);
  }
}

describe("layout metadataBase", () => {
  it("sets metadataBase from resolveSiteUrl using NEXT_PUBLIC_SITE_URL or Vercel fallback", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://portfolio.dev/sub");
    vi.resetModules();
    const customLayout = await import("@/app/layout");
    expectMetadataBaseOrigin(
      customLayout.metadata.metadataBase,
      "https://portfolio.dev"
    );

    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "prod-portfolio.vercel.app");
    vi.resetModules();
    const prodLayout = await import("@/app/layout");
    expectMetadataBaseOrigin(
      prodLayout.metadata.metadataBase,
      "https://prod-portfolio.vercel.app"
    );

    vi.unstubAllEnvs();
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_ENV", "");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "");
    vi.stubEnv("VERCEL_URL", "");
    vi.resetModules();
    const defaultLayout = await import("@/app/layout");
    expectMetadataBaseOrigin(
      defaultLayout.metadata.metadataBase,
      DEFAULT_SITE_URL
    );
  });

  it("defines openGraph and twitter card metadata aligned with portfolioData SSOT", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://portfolio.dev");
    vi.resetModules();
    const { metadata } = await import("@/app/layout");

    const expectedTitle = `${portfolioData.profile.name} — ${portfolioData.profile.role}`;
    const openGraph = metadata.openGraph as
      | {
          readonly type?: string;
          readonly url?: string;
          readonly siteName?: string;
          readonly title?: string;
          readonly description?: string;
        }
      | undefined;
    const twitter = metadata.twitter as
      | {
          readonly card?: string;
          readonly title?: string;
          readonly description?: string;
        }
      | undefined;

    expect(openGraph).toBeDefined();
    expect(openGraph?.type).toBe("website");
    expect(openGraph?.url).toBe("/");
    expect(openGraph?.siteName).toBe(portfolioData.profile.name);
    expect(openGraph?.title).toBe(expectedTitle);
    expect(openGraph?.description).toBe(portfolioData.profile.headline);

    expect(twitter).toBeDefined();
    expect(twitter?.card).toBe("summary_large_image");
    expect(twitter?.title).toBe(expectedTitle);
    expect(twitter?.description).toBe(portfolioData.profile.headline);
  });
});
