"use client";

import React, { useSyncExternalStore } from "react";
import type { ProjectMoon } from "@/content/portfolio.types";

export interface WebGLErrorBoundaryProps {
  readonly projects: readonly ProjectMoon[];
  readonly activeIndex: number;
  readonly onSelectProject: (index: number) => void;
  readonly contextLost?: boolean;
  readonly children: React.ReactNode;
}

interface BoundaryInnerProps {
  readonly fallback: React.ReactNode;
  readonly children: React.ReactNode;
}

interface BoundaryInnerState {
  readonly hasError: boolean;
}

let cachedWebGLSupport: boolean | null = null;

function subscribeNoop(): () => void {
  return () => {};
}

function getServerWebGLSupport(): boolean {
  return false;
}

function detectWebGLSupport(): boolean {
  if (cachedWebGLSupport !== null) {
    return cachedWebGLSupport;
  }

  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }

  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ??
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false });

    if (!gl) {
      cachedWebGLSupport = false;
      return false;
    }

    const loseContext = gl.getExtension("WEBGL_lose_context");
    loseContext?.loseContext();
    cachedWebGLSupport = true;
    return true;
  } catch {
    cachedWebGLSupport = false;
    return false;
  }
}

class WebGLErrorBoundaryInner extends React.Component<
  BoundaryInnerProps,
  BoundaryInnerState
> {
  public constructor(props: BoundaryInnerProps) {
    super(props);
    this.state = { hasError: false };
  }

  public static getDerivedStateFromError(): BoundaryInnerState {
    return { hasError: true };
  }

  public componentDidCatch(): void {
    // Graceful fallback is rendered via derived error state.
  }

  public render(): React.ReactNode {
    if (this.state.hasError) {
      return this.props.fallback;
    }

    return this.props.children;
  }
}

interface FallbackStageProps {
  readonly projects: readonly ProjectMoon[];
  readonly activeIndex: number;
  readonly onSelectProject: (index: number) => void;
  readonly reason: "unavailable" | "context-lost";
}

function OrbitalFallbackStage({
  projects,
  activeIndex,
  onSelectProject,
  reason,
}: FallbackStageProps): React.ReactElement {
  return (
    <div
      data-testid="orbital-fallback-stage"
      data-fallback-reason={reason}
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#090a0d] px-6 py-10 text-[#ebe6dc]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(214,199,169,0.12),rgba(9,10,13,0)_58%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-[280px] w-[280px] rounded-full border border-white/10 sm:h-[360px] sm:w-[360px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none mb-8 flex h-14 w-14 rotate-45 items-center justify-center border border-[#d6c7a9]/40 bg-[#141720]/90 shadow-[0_0_40px_rgba(214,199,169,0.12)]"
      >
        <div className="h-5 w-5 border border-[#d6c7a9]/60 bg-[#232836]" />
      </div>

      <p className="relative z-10 mb-5 text-xs tracking-[0.22em] text-[#9b9ea8] uppercase">
        {reason === "context-lost"
          ? "3D viewport paused — direct project selector"
          : "Studio stage — direct project selector"}
      </p>

      <div
        role="group"
        aria-label="Orbital project selector"
        className="relative z-10 flex max-w-2xl flex-wrap items-center justify-center gap-2.5"
      >
        {projects.map((project, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={project.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectProject(index)}
              className={
                isActive
                  ? "cursor-pointer rounded-full border border-[#d6c7a9]/80 bg-[#1c202b] px-4 py-2 text-sm font-medium text-[#f5f2eb] shadow-[0_0_24px_rgba(214,199,169,0.18)] transition-colors"
                  : "cursor-pointer rounded-full border border-white/12 bg-[#11131a]/90 px-4 py-2 text-sm font-normal text-[#b5b8c2] transition-colors hover:border-[#d6c7a9]/45 hover:text-[#f5f2eb]"
              }
            >
              {project.title}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function WebGLErrorBoundary({
  projects,
  activeIndex,
  onSelectProject,
  contextLost = false,
  children,
}: WebGLErrorBoundaryProps): React.ReactElement {
  const isWebGLSupported = useSyncExternalStore(
    subscribeNoop,
    detectWebGLSupport,
    getServerWebGLSupport
  );

  const fallback = (
    <OrbitalFallbackStage
      projects={projects}
      activeIndex={activeIndex}
      onSelectProject={onSelectProject}
      reason={contextLost ? "context-lost" : "unavailable"}
    />
  );

  if (!isWebGLSupported || contextLost) {
    return fallback;
  }

  return (
    <WebGLErrorBoundaryInner fallback={fallback}>
      {children}
    </WebGLErrorBoundaryInner>
  );
}
