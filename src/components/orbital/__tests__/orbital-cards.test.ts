import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { portfolioData } from "@/content/portfolio.data";
import { computeAutoOrbitNodes } from "@/lib/orbit-layout";
import {
  ORBIT_CARD_INCLINATION_DEG,
  ORBIT_CARD_RADIUS,
  OrbitalCardsLayer,
  computeOrbitalCardFrames,
  formatCardIndex,
} from "@/components/orbital/OrbitalCardsLayer";
import { OrbitalPortfolioView } from "@/components/orbital/OrbitalPortfolioView";
import { FastViewOverlay } from "@/components/orbital/FastViewOverlay";
import HomePage from "@/app/page";
import { SystemDiagram } from "@/components/orbital/SystemDiagram";

describe("SystemDiagram", () => {
  it("renders bespoke SVG diagrams for polyglot, elms, portfolio-core, and a generic fallback", () => {
    const polyglotHtml = renderToStaticMarkup(
      React.createElement(SystemDiagram, { slug: "polyglot" })
    );
    expect(polyglotHtml).toContain('data-testid="system-diagram-polyglot"');
    expect(polyglotHtml).toContain("React 19");
    expect(polyglotHtml).toContain("Gateway");
    expect(polyglotHtml).toContain("5 FASTIFY SERVICES");
    expect(polyglotHtml).toContain("4 DBS");

    const elmsHtml = renderToStaticMarkup(
      React.createElement(SystemDiagram, { slug: "elms" })
    );
    expect(elmsHtml).toContain('data-testid="system-diagram-elms"');
    expect(elmsHtml).toContain("Next 16");
    expect(elmsHtml).toContain("Spring Boot 4");
    expect(elmsHtml).toContain("Outbox/VietQR");
    expect(elmsHtml).toContain("PG16");

    const coreHtml = renderToStaticMarkup(
      React.createElement(SystemDiagram, { slug: "portfolio-core" })
    );
    expect(coreHtml).toContain('data-testid="system-diagram-portfolio-core"');
    expect(coreHtml).toContain("JSON SSOT");
    expect(coreHtml).toContain("Orbital 3D");
    expect(coreHtml).toContain("/llms.txt");
    expect(coreHtml).toContain("Proxy 404");

    const genericHtml = renderToStaticMarkup(
      React.createElement(SystemDiagram, {
        slug: "future-project",
        title: "Pulse Engine",
        techStack: ["Rust", "gRPC", "ClickHouse"],
      })
    );
    expect(genericHtml).toContain('data-testid="system-diagram-generic"');
    expect(genericHtml).toContain("Pulse Engine");
    expect(genericHtml).toContain("Rust");
    expect(genericHtml).toContain("ClickHouse");
  });
});

describe("computeOrbitalCardFrames", () => {
  it("assigns zIndex 20 when node z >= 0 (front of core) and zIndex 5 when node z < 0 (behind core)", () => {
    const count = portfolioData.projects.length;
    const layout = computeAutoOrbitNodes(count, 0, {
      radius: ORBIT_CARD_RADIUS,
      inclinationDeg: ORBIT_CARD_INCLINATION_DEG,
      reducedMotion: false,
    });
    const frames = computeOrbitalCardFrames(count, 0, {
      activeIndex: 0,
      reducedMotion: false,
      viewportWidth: 1280,
    });

    expect(frames).toHaveLength(count);
    for (let index = 0; index < count; index += 1) {
      const node = layout.nodes[index];
      const frame = frames[index];
      const expectedZIndex = node.z < 0 ? 5 : 20;

      expect(frame.zIndex).toBe(expectedZIndex);
      expect(frame.transform).toContain("translate3d(");
      expect(frame.transform).toContain("rotateY(");
      expect(frame.transform).toContain("scale(");
    }

    // Active front card (index 0 at progress 0) is sharp, full opacity, and centered
    expect(frames[0].zIndex).toBe(20);
    expect(frames[0].blurPx).toBe(0);
    expect(frames[0].opacity).toBe(1);
    expect(frames[0].scale).toBe(1);

    // Back cards at progress 0 sit behind the z-10 core with subtle depth attenuation
    expect(frames[1].zIndex).toBe(5);
    expect(frames[2].zIndex).toBe(5);
    expect(frames[1].blurPx).toBeGreaterThan(0);
    expect(frames[1].opacity).toBeLessThan(1);
    expect(frames[1].scale).toBeLessThan(1);
  });

  it("rotates z-layering cleanly as scrollProgress advances across the full orbit", () => {
    const framesAtStation1 = computeOrbitalCardFrames(3, 1 / 3, {
      activeIndex: 1,
      reducedMotion: false,
      viewportWidth: 1440,
    });

    expect(framesAtStation1[1].zIndex).toBe(20);
    expect(framesAtStation1[1].blurPx).toBe(0);
    expect(framesAtStation1[0].zIndex).toBe(5);
    expect(framesAtStation1[2].zIndex).toBe(5);
  });

  it("produces deterministic static layout with zero blur on active card when reducedMotion=true", () => {
    const desktopFrames = computeOrbitalCardFrames(3, 0.33, {
      activeIndex: 1,
      reducedMotion: true,
      viewportWidth: 1280,
    });

    expect(desktopFrames[1].zIndex).toBe(20);
    expect(desktopFrames[1].translateX).toBe(0);
    expect(desktopFrames[1].rotateY).toBe(0);
    expect(desktopFrames[1].scale).toBe(1);
    expect(desktopFrames[1].opacity).toBe(1);
    expect(desktopFrames[1].blurPx).toBe(0);
    expect(desktopFrames[0].zIndex).toBe(5);
    expect(desktopFrames[2].zIndex).toBe(5);

    // Mobile 390px reducedMotion keeps active card crisp and centered
    const mobileFrames = computeOrbitalCardFrames(3, 0, {
      activeIndex: 0,
      reducedMotion: true,
      viewportWidth: 390,
    });
    expect(mobileFrames[0].translateX).toBe(0);
    expect(mobileFrames[0].zIndex).toBe(20);
    expect(mobileFrames[0].opacity).toBe(1);
  });

  it("keeps active card centered and bounded for 390px mobile viewports", () => {
    const mobileFrames = computeOrbitalCardFrames(3, 0, {
      activeIndex: 0,
      reducedMotion: false,
      viewportWidth: 390,
    });

    expect(mobileFrames[0].translateX).toBe(0);
    expect(mobileFrames[0].translateZ).toBeLessThanOrEqual(0);
    expect(mobileFrames[0].scale).toBe(1);
    expect(mobileFrames[0].opacity).toBe(1);
    expect(mobileFrames[0].blurPx).toBe(0);
    expect(Math.abs(mobileFrames[1].translateX)).toBeLessThanOrEqual(160);
    expect(Math.abs(mobileFrames[2].translateX)).toBeLessThanOrEqual(160);
  });
});

describe("OrbitalCardsLayer SSR markup", () => {
  it("renders index badges, titles, SystemDiagram SVGs, stack pills, and active Explore Case Study link", () => {
    const scrollProgressRef: React.RefObject<number> = { current: 0 };
    const onSelectProject = vi.fn<(index: number) => void>();

    const html = renderToStaticMarkup(
      React.createElement(OrbitalCardsLayer, {
        projects: portfolioData.projects,
        scrollProgressRef,
        activeIndex: 0,
        reducedMotion: false,
        onSelectProject,
      })
    );

    expect(formatCardIndex(0)).toBe("01");
    expect(formatCardIndex(1)).toBe("02");
    expect(formatCardIndex(2)).toBe("03");

    expect(html).toContain("01");
    expect(html).toContain("02");
    expect(html).toContain("03");
    expect(html).toContain(portfolioData.projects[0].title);
    expect(html).toContain(portfolioData.projects[1].title);
    expect(html).toContain(portfolioData.projects[2].title);
    expect(html).toContain('data-testid="system-diagram-polyglot"');
    expect(html).toContain('data-testid="system-diagram-elms"');
    expect(html).toContain('data-testid="system-diagram-portfolio-core"');
    expect(html).toContain(`href="/projects/${portfolioData.projects[0].slug}"`);
    expect(html).toContain("Explore Case Study");
    // Only active front card carries the direct Explore Case Study link; background cards trigger selection
    expect(html).not.toContain(`href="/projects/${portfolioData.projects[1].slug}"`);
    expect(html).toContain("z-20");
    expect(html).toContain("z-5");
    // Must not introduce a duplicate <h1> on the home page
    expect(html).not.toContain("<h1");
  });
});

describe("OrbitalPortfolioView layering, slim HUD dock, and heading hierarchy", () => {
  it("layers z-0 ambient glow, z-10 pointer-events-none canvas wrapper, and z-5/z-20 cards with slim dock", () => {
    const html = renderToStaticMarkup(
      React.createElement(OrbitalPortfolioView, { data: portfolioData })
    );

    expect(html).toContain('data-testid="orbital-ambient-glow"');
    expect(html).toContain('data-testid="orbital-canvas-layer"');
    expect(html).toContain("pointer-events-none absolute inset-0 z-10");
    expect(html).toContain('data-testid="orbital-card-polyglot"');
    expect(html).toContain('data-testid="orbital-card-elms"');
    expect(html).toContain('data-testid="orbital-card-portfolio-core"');
    expect(html).toContain('aria-label="Orbital station controls"');
    expect(html).toContain('role="progressbar"');
    expect(html).toContain("Prev");
    expect(html).toContain("Next");
  });

  it("enforces exactly one <h1> on HomePage and demoted h2/h3/h4 headings in FastViewOverlay", () => {
    const homeHtml = renderToStaticMarkup(React.createElement(HomePage));
    const h1Matches = homeHtml.match(/<h1[\s>]/g) ?? [];
    expect(h1Matches).toHaveLength(1);
    expect(homeHtml).toContain(portfolioData.profile.name);

    const fastViewHtml = renderToStaticMarkup(
      React.createElement(FastViewOverlay, {
        open: true,
        data: portfolioData,
        onClose: vi.fn(),
      })
    );
    expect(fastViewHtml).not.toContain("<h1");
    expect(fastViewHtml).toContain("<h2");
    expect(fastViewHtml).toContain("<h3");
    expect(fastViewHtml).toContain("<h4");
    expect(fastViewHtml).toContain("safe-area-inset-top");
  });
});
