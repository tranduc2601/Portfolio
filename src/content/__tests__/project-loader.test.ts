import { describe, expect, it } from "vitest";
import { portfolioData } from "@/content/portfolio.data";
import { validatePortfolioData } from "@/content/portfolio.validator";
import {
  loadProjectsFromJsonMap,
  parseProjectMoonJson,
} from "@/content/project-loader";

function buildValidProjectPayload(
  overrides: Record<string, unknown> = {}
): Record<string, unknown> {
  return {
    id: "moon-nebula",
    slug: "nebula-engine",
    title: "Nebula Engine",
    tagline: "Deterministic orbital rendering and content pipeline.",
    role: "Lead Engineer",
    year: 2026,
    techStack: ["TypeScript", "Next.js", "Vitest"],
    architectureSummary: "Pure domain math separated from UI bindings.",
    hardestChallenge: "Preventing scroll drift across dynamic node counts.",
    metrics: ["Zero NaN coordinates across automated property checks."],
    links: {
      repo: "https://github.com/example/nebula-engine",
      live: "https://nebula.example.com",
      caseStudy: "https://nebula.example.com/case-study",
    },
    ...overrides,
  };
}

describe("parseProjectMoonJson", () => {
  it("parses valid JSON with explicit orbit into a valid ProjectMoon", () => {
    const raw = JSON.stringify(
      buildValidProjectPayload({
        orbit: {
          radius: 7.5,
          speed: 0.22,
          inclinationDeg: -10,
          initialAngleDeg: 45,
        },
      })
    );

    const moon = parseProjectMoonJson(raw, 0, 3);

    expect(moon.id).toBe("moon-nebula");
    expect(moon.slug).toBe("nebula-engine");
    expect(moon.orbit).toEqual({
      radius: 7.5,
      speed: 0.22,
      inclinationDeg: -10,
      initialAngleDeg: 45,
    });

    const validation = validatePortfolioData({
      profile: portfolioData.profile,
      projects: [moon],
    });
    expect(validation.valid).toBe(true);
    expect(validation.errors).toEqual([]);
  });

  it("auto-fills sensible deterministic default orbit when orbit is omitted", () => {
    const raw0 = JSON.stringify(
      buildValidProjectPayload({ id: "moon-a", slug: "project-a", title: "A" })
    );
    const raw1 = JSON.stringify(
      buildValidProjectPayload({ id: "moon-b", slug: "project-b", title: "B" })
    );
    const raw2 = JSON.stringify(
      buildValidProjectPayload({ id: "moon-c", slug: "project-c", title: "C" })
    );

    const moons = [
      parseProjectMoonJson(raw0, 0, 3),
      parseProjectMoonJson(raw1, 1, 3),
      parseProjectMoonJson(raw2, 2, 3),
    ];

    expect(moons[0].orbit.initialAngleDeg).toBeCloseTo(0, 6);
    expect(moons[1].orbit.initialAngleDeg).toBeCloseTo(120, 6);
    expect(moons[2].orbit.initialAngleDeg).toBeCloseTo(240, 6);

    for (const moon of moons) {
      expect(Number.isFinite(moon.orbit.radius)).toBe(true);
      expect(moon.orbit.radius).toBeGreaterThan(0);
      expect(Number.isFinite(moon.orbit.speed)).toBe(true);
      expect(Number.isFinite(moon.orbit.inclinationDeg)).toBe(true);
      expect(Number.isFinite(moon.orbit.initialAngleDeg)).toBe(true);
    }

    expect(moons[1].orbit.radius).toBeGreaterThan(moons[0].orbit.radius);
    expect(moons[2].orbit.radius).toBeGreaterThan(moons[1].orbit.radius);

    const validation = validatePortfolioData({
      profile: portfolioData.profile,
      projects: moons,
    });
    expect(validation.valid).toBe(true);
  });

  it("rejects malformed JSON and non-object JSON roots", () => {
    expect(() => parseProjectMoonJson("{not valid json", 0, 1)).toThrow(
      /invalid json/i
    );
    expect(() => parseProjectMoonJson("null", 0, 1)).toThrow(/object/i);
    expect(() => parseProjectMoonJson("[]", 0, 1)).toThrow(/object/i);
    expect(() => parseProjectMoonJson('"hello"', 0, 1)).toThrow(/object/i);
  });

  it("rejects missing required fields and invalid field formats", () => {
    const requiredFields = [
      "id",
      "slug",
      "title",
      "tagline",
      "role",
      "year",
      "techStack",
      "architectureSummary",
      "hardestChallenge",
      "metrics",
    ] as const;

    for (const field of requiredFields) {
      const payload = buildValidProjectPayload();
      delete payload[field];
      expect(() =>
        parseProjectMoonJson(JSON.stringify(payload), 0, 1)
      ).toThrow(new RegExp(field, "i"));
    }

    const badSlug = JSON.stringify(
      buildValidProjectPayload({ slug: "Invalid_Slug!" })
    );
    expect(() => parseProjectMoonJson(badSlug, 0, 1)).toThrow(/slug/i);

    const badYear = JSON.stringify(buildValidProjectPayload({ year: 2026.5 }));
    expect(() => parseProjectMoonJson(badYear, 0, 1)).toThrow(/year/i);

    const emptyTechStack = JSON.stringify(
      buildValidProjectPayload({ techStack: [] })
    );
    expect(() => parseProjectMoonJson(emptyTechStack, 0, 1)).toThrow(
      /techStack/i
    );

    const badOrbitRadius = JSON.stringify(
      buildValidProjectPayload({
        orbit: {
          radius: 0,
          speed: 0.2,
          inclinationDeg: 5,
          initialAngleDeg: 0,
        },
      })
    );
    expect(() => parseProjectMoonJson(badOrbitRadius, 0, 1)).toThrow(
      /orbit\.radius/i
    );
  });

  it("rejects unsafe link protocols including javascript:, http://, and data:", () => {
    const jsRepo = JSON.stringify(
      buildValidProjectPayload({
        links: { repo: "javascript:alert(1)" },
      })
    );
    expect(() => parseProjectMoonJson(jsRepo, 0, 1)).toThrow(/protocol/i);

    const httpLive = JSON.stringify(
      buildValidProjectPayload({
        links: { live: "http://insecure.example.com" },
      })
    );
    expect(() => parseProjectMoonJson(httpLive, 0, 1)).toThrow(/protocol/i);

    const dataCaseStudy = JSON.stringify(
      buildValidProjectPayload({
        links: { caseStudy: "data:text/html,<script>alert(1)</script>" },
      })
    );
    expect(() => parseProjectMoonJson(dataCaseStudy, 0, 1)).toThrow(
      /protocol/i
    );

    const malformedLink = JSON.stringify(
      buildValidProjectPayload({
        links: { repo: "not a valid url" },
      })
    );
    expect(() => parseProjectMoonJson(malformedLink, 0, 1)).toThrow(/valid url/i);
  });
});

describe("loadProjectsFromJsonMap", () => {
  it("loads projects in deterministic key order and validates them", () => {
    const jsonMap = {
      "02-elms.json": JSON.stringify(
        buildValidProjectPayload({
          id: "moon-elms",
          slug: "elms",
          title: "ELMS",
        })
      ),
      "01-polyglot.json": JSON.stringify(
        buildValidProjectPayload({
          id: "moon-polyglot",
          slug: "polyglot",
          title: "Polyglot",
        })
      ),
    };

    const projects = loadProjectsFromJsonMap(jsonMap);

    expect(projects).toHaveLength(2);
    expect(projects[0].slug).toBe("polyglot");
    expect(projects[1].slug).toBe("elms");
    expect(projects[0].orbit.initialAngleDeg).toBeCloseTo(0, 6);
    expect(projects[1].orbit.initialAngleDeg).toBeCloseTo(180, 6);

    const validation = validatePortfolioData({
      profile: portfolioData.profile,
      projects,
    });
    expect(validation.valid).toBe(true);
  });

  it("rejects duplicate ids and duplicate slugs across JSON entries", () => {
    const duplicateIdMap = {
      "a.json": JSON.stringify(
        buildValidProjectPayload({ id: "moon-dup", slug: "slug-a" })
      ),
      "b.json": JSON.stringify(
        buildValidProjectPayload({ id: "moon-dup", slug: "slug-b" })
      ),
    };
    expect(() => loadProjectsFromJsonMap(duplicateIdMap)).toThrow(
      /duplicate.*id/i
    );

    const duplicateSlugMap = {
      "a.json": JSON.stringify(
        buildValidProjectPayload({ id: "moon-a", slug: "same-slug" })
      ),
      "b.json": JSON.stringify(
        buildValidProjectPayload({ id: "moon-b", slug: "same-slug" })
      ),
    };
    expect(() => loadProjectsFromJsonMap(duplicateSlugMap)).toThrow(
      /duplicate.*slug/i
    );
  });

  it("returns an empty array for an empty map and surfaces source key on invalid entries", () => {
    expect(loadProjectsFromJsonMap({})).toEqual([]);

    const invalidMap = {
      "broken-project.json": "{bad-json",
    };
    expect(() => loadProjectsFromJsonMap(invalidMap)).toThrow(
      /broken-project\.json/i
    );
  });
});
