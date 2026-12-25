"use client";

import dynamic from "next/dynamic";
import type { ReactElement } from "react";
import type { PortfolioData } from "@/content/portfolio.types";
import type { OrbitalCanvasProps } from "@/components/orbital/OrbitalCanvas";
import {
  ScrollCraftShell,
  type ScrollStageRenderProps,
} from "@/components/orbital/ScrollCraftShell";
import { OrbitalCardsLayer } from "@/components/orbital/OrbitalCardsLayer";

export interface OrbitalPortfolioViewProps {
  readonly data: PortfolioData;
}

export function mapStagePropsToCanvasProps(
  stageProps: ScrollStageRenderProps
): OrbitalCanvasProps {
  return {
    projects: stageProps.projects,
    scrollProgressRef: stageProps.scrollProgressRef,
    activeIndex: stageProps.activeIndex,
    reducedMotion: stageProps.reducedMotion,
    onSelectProject: stageProps.onSelectProject,
  };
}

export function OrbitalStagePlaceholder(): ReactElement {
  return (
    <div
      data-testid="orbital-stage-placeholder"
      aria-hidden="true"
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-transparent"
    >
      <div className="pointer-events-none h-80 w-80 rounded-full border border-white/[0.06] sm:h-[26rem] sm:w-[26rem]" />
      <div className="pointer-events-none absolute h-64 w-64 rounded-full border border-[#d6c7a9]/20 sm:h-80 sm:w-80" />
      <div className="pointer-events-none absolute flex h-12 w-12 rotate-45 items-center justify-center border border-[#d6c7a9]/45 bg-[#12151f]/90 shadow-[0_8px_32px_rgba(0,0,0,0.65)]">
        <div className="h-4 w-4 border border-[#f0e4cc]/60 bg-[#232836]" />
      </div>
    </div>
  );
}

const DynamicOrbitalCanvas = dynamic<OrbitalCanvasProps>(
  () =>
    import("@/components/orbital/OrbitalCanvas").then(
      (mod) => mod.OrbitalCanvas
    ),
  {
    ssr: false,
    loading: () => <OrbitalStagePlaceholder />,
  }
);

function renderOrbitalStage(stageProps: ScrollStageRenderProps): ReactElement {
  return (
    <div className="relative isolate h-full w-full overflow-hidden bg-[#07080b]">
      <div
        data-testid="orbital-ambient-glow"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(circle_at_50%_46%,rgba(214,199,169,0.14)_0%,rgba(19,23,34,0.38)_36%,rgba(7,8,11,0)_68%)]"
      />
      <div
        data-testid="orbital-canvas-layer"
        className="pointer-events-none absolute inset-0 z-10"
      >
        <DynamicOrbitalCanvas {...mapStagePropsToCanvasProps(stageProps)} />
      </div>
      <OrbitalCardsLayer
        projects={stageProps.projects}
        scrollProgressRef={stageProps.scrollProgressRef}
        activeIndex={stageProps.activeIndex}
        reducedMotion={stageProps.reducedMotion}
        onSelectProject={stageProps.onSelectProject}
      />
    </div>
  );
}

export function OrbitalPortfolioView({
  data,
}: OrbitalPortfolioViewProps): ReactElement {
  return <ScrollCraftShell data={data} renderStage={renderOrbitalStage} />;
}
