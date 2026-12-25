import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { portfolioData } from "@/content/portfolio.data";
import { config, proxy } from "@/proxy";

function createRequest(pathname: string): NextRequest {
  return new NextRequest(`https://portfolio.dev${pathname}`);
}

describe("Next.js 16 project route proxy", () => {
  it("configures matcher for /projects/:slug*", () => {
    expect(config.matcher).toEqual(["/projects/:slug*"]);
  });

  it("passes every valid portfolioData project slug cleanly", () => {
    expect(portfolioData.projects.length).toBeGreaterThan(0);

    for (const project of portfolioData.projects) {
      const response = proxy(createRequest(`/projects/${project.slug}`));
      expect(response.status).toBe(200);
      expect(response.headers.get("x-middleware-next")).toBe("1");

      const trailingSlashResponse = proxy(
        createRequest(`/projects/${project.slug}/`)
      );
      expect(trailingSlashResponse.status).toBe(200);
      expect(trailingSlashResponse.headers.get("x-middleware-next")).toBe("1");
    }
  });

  it("returns hard HTTP 404 for unknown, empty, nested, or malformed project slugs", () => {
    const validSlug = portfolioData.projects[0].slug;
    const invalidPaths = [
      "/projects",
      "/projects/",
      "/projects/non-existent-project",
      "/projects/unknown-slug-404",
      `/projects/${validSlug}/extra-segment`,
      `/projects/${validSlug}//`,
      "/projects/..%2Fetc%2Fpasswd",
      "/projects/%E0%A4%A",
    ];

    for (const pathname of invalidPaths) {
      const response = proxy(createRequest(pathname));
      expect(response.status, `Expected 404 for ${pathname}`).toBe(404);
      expect(response.headers.get("x-middleware-next")).toBeNull();
    }
  });

  it("passes non-project routes cleanly when invoked directly", () => {
    for (const pathname of ["/", "/llms.txt", "/projects-other"]) {
      const response = proxy(createRequest(pathname));
      expect(response.status).toBe(200);
      expect(response.headers.get("x-middleware-next")).toBe("1");
    }
  });
});
