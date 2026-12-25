import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";

describe("nextConfig.headers()", () => {
  it("exposes global security headers on /:path*", async () => {
    expect(typeof nextConfig.headers).toBe("function");

    const rules = await nextConfig.headers!();
    const globalRule = rules.find((rule) => rule.source === "/:path*");

    expect(globalRule).toBeDefined();

    const headers = new Map(
      (globalRule?.headers ?? []).map((item) => [item.key, item.value])
    );

    expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(headers.get("Referrer-Policy")).toBe(
      "strict-origin-when-cross-origin"
    );
    expect(headers.get("X-Frame-Options")).toBe("DENY");
    expect(headers.get("Permissions-Policy")).toBe(
      "camera=(), microphone=(), geolocation=()"
    );

    const csp = headers.get("Content-Security-Policy");
    expect(csp).toBeTruthy();
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
  });

  it("preserves Next.js 16 cacheComponents and partialPrefetching flags", () => {
    expect(nextConfig.cacheComponents).toBe(true);
    expect(nextConfig.partialPrefetching).toBe(true);
  });

  it("configures transpilePackages for three and optimizePackageImports for @react-three/drei", () => {
    expect(nextConfig.transpilePackages).toContain("three");
    expect(nextConfig.experimental?.optimizePackageImports).toContain(
      "@react-three/drei"
    );
  });
});
