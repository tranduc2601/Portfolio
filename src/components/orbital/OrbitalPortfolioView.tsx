"use client";

import dynamic from "next/dynamic";
import type { ReactElement } from "react";
import type { PortfolioData } from "@/content/portfolio.types";
import type { OrbitalCanvasProps } from "@/components/orbital/OrbitalCanvas";
import {
  ScrollCraftShell,
  type ScrollStageRenderProps,
} from "@/components/orbital/ScrollCraftShell";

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
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#090a0d]"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(214,199,169,0.10),rgba(9,10,13,0)_58%)]" />
      <div className="pointer-events-none h-72 w-72 rounded-full border border-white/10 sm:h-96 sm:w-96" />
      <div className="pointer-events-none absolute flex h-12 w-12 rotate-45 items-center justify-center border border-[#d6c7a9]/35 bg-[#141720]/85 shadow-[0_0_32px_rgba(214,199,169,0.10)]">
        <div className="h-4 w-4 border border-[#d6c7a9]/50 bg-[#232836]" />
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
  return <DynamicOrbitalCanvas {...mapStagePropsToCanvasProps(stageProps)} />;
}

export function OrbitalPortfolioView({
  data,
}: OrbitalPortfolioViewProps): ReactElement {
  return <ScrollCraftShell data={data} renderStage={renderOrbitalStage} />;
}
