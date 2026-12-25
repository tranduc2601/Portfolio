"use client";

import { useEffect, useRef, type ReactElement, type RefObject } from "react";
import Link from "next/link";
import type { ProjectMoon } from "@/content/portfolio.types";
import {
  computeAutoOrbitNodes,
  getScrollProgressForIndex,
} from "@/lib/orbit-layout";
import { SystemDiagram } from "@/components/orbital/SystemDiagram";

export const ORBIT_CARD_RADIUS = 5.4;
export const ORBIT_CARD_INCLINATION_DEG = 8;
const DEFAULT_VIEWPORT_WIDTH = 1280;
const CARD_PERSPECTIVE_PX = 1400;
const MAX_CARD_TECH_PILLS = 4;

export interface OrbitalCardsLayerProps {
  readonly projects: readonly ProjectMoon[];
  readonly scrollProgressRef: RefObject<number>;
  readonly activeIndex: number;
  readonly reducedMotion: boolean;
  readonly onSelectProject: (index: number) => void;
}

export interface OrbitalCardLayoutOptions {
  readonly activeIndex: number;
  readonly reducedMotion: boolean;
  readonly viewportWidth: number;
}

export interface OrbitalCardFrame {
  readonly index: number;
  readonly translateX: number;
  readonly translateY: number;
  readonly translateZ: number;
  readonly rotateY: number;
  readonly scale: number;
  readonly opacity: number;
  readonly blurPx: number;
  readonly zIndex: 5 | 20;
  readonly transform: string;
}

function normalizeZero(value: number): number {
  return Object.is(value, -0) ? 0 : value;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return normalizeZero(Math.round(value * factor) / factor);
}

export function formatCardIndex(index: number): string {
  const safeIndex = Number.isFinite(index) ? Math.max(0, Math.trunc(index)) : 0;
  return String(safeIndex + 1).padStart(2, "0");
}

function buildTransformString(
  translateX: number,
  translateY: number,
  translateZ: number,
  rotateY: number,
  scale: number
): string {
  return `translate(-50%, -50%) perspective(${CARD_PERSPECTIVE_PX}px) translate3d(${translateX}px, ${translateY}px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`;
}

export function computeOrbitalCardFrames(
  count: number,
  scrollProgress: number,
  options: OrbitalCardLayoutOptions
): readonly OrbitalCardFrame[] {
  const safeCount =
    Number.isFinite(count) && count > 0 ? Math.floor(count) : 0;
  if (safeCount === 0) {
    return [];
  }

  const viewportWidth =
    Number.isFinite(options.viewportWidth) && options.viewportWidth > 0
      ? options.viewportWidth
      : DEFAULT_VIEWPORT_WIDTH;
  const isMobile = viewportWidth < 640;
  const isTablet = viewportWidth >= 640 && viewportWidth < 1024;

  if (options.reducedMotion) {
    const safeActive =
      options.activeIndex >= 0 && options.activeIndex < safeCount
        ? options.activeIndex
        : 0;
    const desktopSpread = Math.min(viewportWidth * 0.31, 390);

    return Array.from({ length: safeCount }, (_, index) => {
      const isActive = index === safeActive;
      let delta = index - safeActive;
      if (safeCount > 2) {
        const half = safeCount / 2;
        if (delta > half) {
          delta -= safeCount;
        } else if (delta < -half) {
          delta += safeCount;
        }
      }

      if (isActive) {
        return {
          index,
          translateX: 0,
          translateY: 0,
          translateZ: 0,
          rotateY: 0,
          scale: 1,
          opacity: 1,
          blurPx: 0,
          zIndex: 20,
          transform: buildTransformString(0, 0, 0, 0, 1),
        };
      }

      const translateX = roundTo(
        isMobile ? delta * 84 : delta * desktopSpread,
        2
      );
      const translateY = isMobile ? 0 : -8;
      const translateZ = isMobile ? -120 : -140;
      const rotateY = isMobile ? 0 : roundTo(-delta * 12, 2);
      const scale = isMobile ? 0.82 : 0.84;
      const opacity = isMobile ? 0 : 0.54;

      return {
        index,
        translateX,
        translateY,
        translateZ,
        rotateY,
        scale,
        opacity,
        blurPx: 0,
        zIndex: 5,
        transform: buildTransformString(
          translateX,
          translateY,
          translateZ,
          rotateY,
          scale
        ),
      };
    });
  }

  const layout = computeAutoOrbitNodes(safeCount, scrollProgress, {
    radius: ORBIT_CARD_RADIUS,
    inclinationDeg: ORBIT_CARD_INCLINATION_DEG,
    reducedMotion: false,
  });

  const orbitXpx = isMobile
    ? Math.min(viewportWidth * 0.34, 140)
    : isTablet
      ? Math.min(viewportWidth * 0.31, 290)
      : Math.min(viewportWidth * 0.34, 430);
  const orbitYpx = isMobile ? 20 : 46;
  const orbitZpx = isMobile ? 110 : 190;
  const maxRotateY = isMobile ? 14 : 24;
  const minOpacity = isMobile ? 0.22 : 0.42;
  const maxBlurPx = isMobile ? 2.4 : 2.1;

  return layout.nodes.map((node) => {
    const nx = clamp(node.x / ORBIT_CARD_RADIUS, -1, 1);
    const ny = clamp(node.y / ORBIT_CARD_RADIUS, -1, 1);
    const nz = clamp(node.z / ORBIT_CARD_RADIUS, -1, 1);
    const depthRatio = clamp(node.depthRatio, 0, 1);

    const translateX = roundTo(nx * orbitXpx, 2);
    const translateY = roundTo(
      ny * orbitYpx - (1 - depthRatio) * (isMobile ? 10 : 18),
      2
    );
    const translateZ = roundTo(
      isMobile ? Math.min(0, nz * orbitZpx) : nz * orbitZpx,
      2
    );
    const rotateY = roundTo(-nx * maxRotateY, 2);
    const scale = roundTo(0.74 + depthRatio * 0.26, 3);
    const opacity = roundTo(minOpacity + depthRatio * (1 - minOpacity), 3);
    const blurPx =
      depthRatio >= 0.85
        ? 0
        : roundTo(((0.85 - depthRatio) / 0.85) * maxBlurPx, 2);
    const zIndex: 5 | 20 = node.z < 0 ? 5 : 20;

    return {
      index: node.index,
      translateX,
      translateY,
      translateZ,
      rotateY,
      scale,
      opacity,
      blurPx,
      zIndex,
      transform: buildTransformString(
        translateX,
        translateY,
        translateZ,
        rotateY,
        scale
      ),
    };
  });
}

function applyFramesToElements(
  elements: ReadonlyArray<HTMLElement | null>,
  frames: readonly OrbitalCardFrame[]
): void {
  for (let index = 0; index < frames.length; index += 1) {
    const element = elements[index];
    const frame = frames[index];
    if (!element || !frame) {
      continue;
    }

    element.style.transform = frame.transform;
    element.style.opacity = String(frame.opacity);
    element.style.filter =
      frame.blurPx > 0 ? `blur(${frame.blurPx}px)` : "none";
    element.style.zIndex = String(frame.zIndex);
  }
}

export function OrbitalCardsLayer({
  projects,
  scrollProgressRef,
  activeIndex,
  reducedMotion,
  onSelectProject,
}: OrbitalCardsLayerProps): ReactElement | null {
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const activeIndexRef = useRef<number>(activeIndex);
  const viewportWidthRef = useRef<number>(DEFAULT_VIEWPORT_WIDTH);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    if (projects.length === 0 || typeof window === "undefined") {
      return;
    }

    viewportWidthRef.current = window.innerWidth || DEFAULT_VIEWPORT_WIDTH;

    if (reducedMotion) {
      const syncStatic = () => {
        viewportWidthRef.current = window.innerWidth || DEFAULT_VIEWPORT_WIDTH;
        const frames = computeOrbitalCardFrames(
          projects.length,
          getScrollProgressForIndex(activeIndex, projects.length),
          {
            activeIndex,
            reducedMotion: true,
            viewportWidth: viewportWidthRef.current,
          }
        );
        applyFramesToElements(cardRefs.current, frames);
      };

      syncStatic();
      window.addEventListener("resize", syncStatic);
      return () => {
        window.removeEventListener("resize", syncStatic);
      };
    }

    let rafId = 0;
    let lastProgress = Number.NaN;
    let lastViewportWidth = -1;

    const handleResize = () => {
      viewportWidthRef.current = window.innerWidth || DEFAULT_VIEWPORT_WIDTH;
    };

    const tick = () => {
      const currentProgress = scrollProgressRef.current ?? 0;
      const currentWidth = viewportWidthRef.current;

      if (
        currentProgress !== lastProgress ||
        currentWidth !== lastViewportWidth
      ) {
        lastProgress = currentProgress;
        lastViewportWidth = currentWidth;

        const frames = computeOrbitalCardFrames(
          projects.length,
          currentProgress,
          {
            activeIndex: activeIndexRef.current,
            reducedMotion: false,
            viewportWidth: currentWidth,
          }
        );
        applyFramesToElements(cardRefs.current, frames);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("resize", handleResize);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.cancelAnimationFrame(rafId);
    };
  }, [activeIndex, projects.length, reducedMotion, scrollProgressRef]);

  if (projects.length === 0) {
    return null;
  }

  const initialProgress = getScrollProgressForIndex(
    activeIndex,
    projects.length
  );
  const initialFrames = computeOrbitalCardFrames(
    projects.length,
    initialProgress,
    {
      activeIndex,
      reducedMotion,
      viewportWidth: DEFAULT_VIEWPORT_WIDTH,
    }
  );

  return (
    <>
      {projects.map((project, index) => {
        const frame = initialFrames[index];
        const isActive = index === activeIndex;
        const cardIndexLabel = formatCardIndex(index);
        const visibleTech = project.techStack.slice(0, MAX_CARD_TECH_PILLS);
        const remainingTechCount = Math.max(
          0,
          project.techStack.length - visibleTech.length
        );

        return (
          <article
            key={project.id}
            ref={(element) => {
              cardRefs.current[index] = element;
            }}
            data-testid={`orbital-card-${project.slug}`}
            data-active={isActive ? "true" : "false"}
            onClick={!isActive ? () => onSelectProject(index) : undefined}
            style={{
              transform: frame.transform,
              opacity: frame.opacity,
              filter: frame.blurPx > 0 ? `blur(${frame.blurPx}px)` : "none",
              zIndex: frame.zIndex,
            }}
            className={`obsidian-glass pointer-events-auto absolute top-1/2 left-1/2 flex w-[min(calc(100vw-2.25rem),344px)] flex-col gap-2.5 overflow-hidden rounded-2xl border bg-[#0d1018]/90 p-3.5 text-[#f4f3ef] backdrop-blur-md sm:w-[410px] sm:gap-3.5 sm:p-5 md:w-[438px] ${
              frame.zIndex === 5 ? "z-5" : "z-20"
            } ${
              isActive
                ? "border-[#d6c7a9]/50 shadow-[0_24px_64px_rgba(0,0,0,0.78),inset_0_1px_0_rgba(243,234,216,0.16)]"
                : "cursor-pointer border-white/12 shadow-[0_14px_40px_rgba(0,0,0,0.58),inset_0_1px_0_rgba(255,255,255,0.06)] hover:border-[#d6c7a9]/35"
            }`}
          >
            {isActive ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#e6d7b9]/80 to-transparent"
              />
            ) : null}

            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d6c7a9]/30 bg-[#141824] px-2.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums tracking-widest text-[#f0e4cc] sm:text-[11px]">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    isActive ? "bg-[#e6d7b9]" : "bg-zinc-500"
                  }`}
                />
                {cardIndexLabel}
              </span>

              <span className="truncate font-mono text-[10px] tabular-nums text-[#d6c7a9] sm:text-[11px]">
                {project.role} · {project.year}
              </span>
            </div>

            <div className="min-w-0">
              <h2 className="truncate text-lg font-semibold tracking-tight text-[#faf8f3] sm:text-xl">
                {project.title}
              </h2>
            </div>

            <SystemDiagram
              slug={project.slug}
              title={project.title}
              techStack={project.techStack}
              variant="compact"
              decorative
            />

            <p className="line-clamp-2 text-xs leading-relaxed text-zinc-200 sm:text-[13px]">
              {project.tagline}
            </p>

            <ul
              aria-label={`${project.title} top technologies`}
              className="flex flex-wrap items-center gap-1.5"
            >
              {visibleTech.map((tech) => (
                <li
                  key={tech}
                  className="rounded-md border border-white/10 bg-[#141720] px-2 py-0.5 font-mono text-[10px] text-zinc-200 sm:text-[11px]"
                >
                  {tech}
                </li>
              ))}
              {remainingTechCount > 0 ? (
                <li className="rounded-md border border-white/10 bg-[#141720]/70 px-2 py-0.5 font-mono text-[10px] tabular-nums text-[#d6c7a9] sm:text-[11px]">
                  +{remainingTechCount}
                </li>
              ) : null}
            </ul>

            <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2.5 sm:pt-3">
              {isActive ? (
                <Link
                  href={`/projects/${project.slug}`}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#f3ead8] px-3.5 py-1.5 text-xs font-semibold text-[#090a0d] transition-colors hover:bg-white active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6d7b9] sm:px-4 sm:py-2"
                >
                  <span>Explore Case Study</span>
                  <span aria-hidden="true">&rarr;</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onSelectProject(index);
                  }}
                  className="inline-flex items-center whitespace-nowrap rounded-lg border border-white/14 bg-[#141824] px-3 py-1.5 font-mono text-[11px] font-medium text-zinc-200 transition-colors hover:border-[#d6c7a9]/55 hover:text-white active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6d7b9]"
                >
                  Focus {project.title}
                </button>
              )}

              <span className="font-mono text-[10px] text-zinc-400">
                {isActive ? "Active Station" : "Click to Rotate"}
              </span>
            </div>
          </article>
        );
      })}
    </>
  );
}
