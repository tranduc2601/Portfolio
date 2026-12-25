import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { portfolioData } from "@/content/portfolio.data";
import {
  assertValidPortfolioData,
  validatePortfolioData,
} from "@/content/portfolio.validator";
import { loadRegisteredProjects } from "@/content/projects";
import type { OrbitalCanvasProps } from "@/components/orbital/OrbitalCanvas";
import type { ScrollStageRenderProps } from "@/components/orbital/ScrollCraftShell";
import {
  OrbitalPortfolioView,
  OrbitalStagePlaceholder,
  mapStagePropsToCanvasProps,
} from "@/components/orbital/OrbitalPortfolioView";

describe("orbital integration", () => {
  describe("portfolioData SSOT wiring", () => {
    it("sources portfolioData.projects directly from loadRegisteredProjects() and passes validation", () => {
      const registeredProjects = loadRegisteredProjects();

      expect(registeredProjects.length).toBeGreaterThan(0);
      expect(portfolioData.projects).toEqual(registeredProjects);
      expect(portfolioData.projects.map((p) => p.id)).toEqual(
        registeredProjects.map((p) => p.id)
      );
      expect(portfolioData.projects.map((p) => p.slug)).toEqual(
        registeredProjects.map((p) => p.slug)
      );

      const validation = validatePortfolioData(portfolioData);
      expect(validation.valid).toBe(true);
      expect(validation.errors).toEqual([]);
      expect(assertValidPortfolioData(portfolioData)).toBe(portfolioData);
    });
  });

  describe("ScrollCraftShell -> OrbitalCanvas prop bridging", () => {
    it("maps ScrollStageRenderProps cleanly onto OrbitalCanvasProps preserving refs and callbacks", () => {
      const scrollProgressRef: React.RefObject<number> = { current: 0.42 };
      const onSelectProject = vi.fn<(index: number) => void>();

      const stageProps: ScrollStageRenderProps = {
        projects: portfolioData.projects,
        scrollProgressRef,
        activeIndex: 1,
        reducedMotion: false,
        onSelectProject,
      };

      const canvasProps: OrbitalCanvasProps =
        mapStagePropsToCanvasProps(stageProps);

      expect(canvasProps).not.toBe(stageProps);
      expect(canvasProps.projects).toBe(portfolioData.projects);
      expect(canvasProps.scrollProgressRef).toBe(scrollProgressRef);
      expect(canvasProps.scrollProgressRef.current).toBe(0.42);
      expect(canvasProps.activeIndex).toBe(1);
      expect(canvasProps.reducedMotion).toBe(false);
      expect(canvasProps.onSelectProject).toBe(onSelectProject);

      canvasProps.onSelectProject(2);
      expect(onSelectProject).toHaveBeenCalledTimes(1);
      expect(onSelectProject).toHaveBeenCalledWith(2);
    });

    it("preserves reducedMotion=true and empty-state activeIndex=-1 cleanly", () => {
      const scrollProgressRef: React.RefObject<number> = { current: 0 };
      const onSelectProject = vi.fn<(index: number) => void>();

      const stageProps: ScrollStageRenderProps = {
        projects: [],
        scrollProgressRef,
        activeIndex: -1,
        reducedMotion: true,
        onSelectProject,
      };

      const canvasProps = mapStagePropsToCanvasProps(stageProps);

      expect(canvasProps.projects).toEqual([]);
      expect(canvasProps.activeIndex).toBe(-1);
      expect(canvasProps.reducedMotion).toBe(true);
      expect(canvasProps.scrollProgressRef).toBe(scrollProgressRef);
    });
  });

  describe("SSR-safe OrbitalPortfolioView rendering", () => {
    it("renders the dark studio OrbitalStagePlaceholder without WebGL or browser globals", () => {
      const html = renderToStaticMarkup(
        React.createElement(OrbitalStagePlaceholder)
      );

      expect(html).toContain('data-testid="orbital-stage-placeholder"');
      expect(html).toContain('aria-hidden="true"');
      expect(html).not.toContain("<canvas");
    });

    it("renders OrbitalPortfolioView cleanly on the server with HUD content and no WebGL canvas", () => {
      const validated = assertValidPortfolioData(portfolioData);
      const html = renderToStaticMarkup(
        React.createElement(OrbitalPortfolioView, { data: validated })
      );

      expect(html).toContain(validated.profile.name);
      expect(html).toContain(validated.projects[0].title);
      expect(html).toContain("/llms.txt");
      expect(html).not.toContain("<canvas");
    });
  });
});
