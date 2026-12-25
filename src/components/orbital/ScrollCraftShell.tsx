"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import type { PortfolioData, ProjectMoon } from "@/content/portfolio.types";
import { getScrollProgressForIndex } from "@/lib/orbit-layout";
import {
  calculateScrollRunwayVh,
  computeTargetScrollY,
  resolveActiveIndexFromScroll,
} from "@/components/orbital/scroll-craft.helpers";
import { PortfolioHud } from "@/components/orbital/PortfolioHud";
import { FastViewOverlay } from "@/components/orbital/FastViewOverlay";

export interface ScrollStageRenderProps {
  readonly projects: readonly ProjectMoon[];
  readonly scrollProgressRef: RefObject<number>;
  readonly activeIndex: number;
  readonly reducedMotion: boolean;
  readonly onSelectProject: (index: number) => void;
}

export interface ScrollCraftShellProps {
  readonly data: PortfolioData;
  readonly renderStage?: (props: ScrollStageRenderProps) => ReactNode;
}

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onStoreChange: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }

  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  const handleChange = () => onStoreChange();

  if (typeof mediaQuery.addEventListener === "function") {
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }

  mediaQuery.addListener(handleChange);
  return () => mediaQuery.removeListener(handleChange);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const tagName = target.tagName;
  if (
    tagName === "INPUT" ||
    tagName === "TEXTAREA" ||
    tagName === "SELECT" ||
    target.isContentEditable
  ) {
    return true;
  }

  return target.closest("[contenteditable='true'], [role='textbox']") !== null;
}

interface StageSlotProps extends ScrollStageRenderProps {
  readonly renderStage: (props: ScrollStageRenderProps) => ReactNode;
}

function StageSlot({
  renderStage,
  projects,
  scrollProgressRef,
  activeIndex,
  reducedMotion,
  onSelectProject,
}: StageSlotProps) {
  return renderStage({
    projects,
    scrollProgressRef,
    activeIndex,
    reducedMotion,
    onSelectProject,
  });
}

export function ScrollCraftShell({ data, renderStage }: ScrollCraftShellProps) {
  const { profile, projects } = data;
  const projectCount = projects.length;

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  const [activeIndex, setActiveIndex] = useState<number>(() =>
    projectCount > 0 ? 0 : -1
  );
  const [fastViewOpen, setFastViewOpen] = useState<boolean>(false);

  const runwayRef = useRef<HTMLDivElement | null>(null);
  const scrollProgressRef = useRef<number>(0);
  const activeIndexRef = useRef<number>(projectCount > 0 ? 0 : -1);
  const lenisRef = useRef<Lenis | null>(null);

  const effectiveActiveIndex =
    projectCount === 0
      ? -1
      : Math.min(Math.max(activeIndex, 0), projectCount - 1);

  useEffect(() => {
    activeIndexRef.current = effectiveActiveIndex;
  }, [effectiveActiveIndex]);

  const handleSelectProject = useCallback(
    (rawIndex: number) => {
      if (projectCount <= 0) {
        return;
      }

      const clampedIndex = Math.min(Math.max(Math.trunc(rawIndex), 0), projectCount - 1);
      const targetProgress = getScrollProgressForIndex(clampedIndex, projectCount);

      if (reducedMotion || fastViewOpen) {
        scrollProgressRef.current = targetProgress;
        if (clampedIndex !== activeIndexRef.current) {
          activeIndexRef.current = clampedIndex;
          setActiveIndex(clampedIndex);
        }
        return;
      }

      const runwayElement = runwayRef.current;
      const maxScrollablePx = runwayElement
        ? Math.max(0, runwayElement.offsetHeight - window.innerHeight)
        : Math.max(
            0,
            document.documentElement.scrollHeight - window.innerHeight
          );

      if (maxScrollablePx <= 0) {
        scrollProgressRef.current = targetProgress;
        if (clampedIndex !== activeIndexRef.current) {
          activeIndexRef.current = clampedIndex;
          setActiveIndex(clampedIndex);
        }
        return;
      }

      const targetY = computeTargetScrollY(
        clampedIndex,
        projectCount,
        maxScrollablePx
      );

      if (lenisRef.current) {
        lenisRef.current.scrollTo(targetY);
      } else {
        window.scrollTo({ top: targetY, behavior: "smooth" });
      }
    },
    [fastViewOpen, projectCount, reducedMotion]
  );

  useEffect(() => {
    if (reducedMotion || fastViewOpen || projectCount <= 0) {
      return;
    }

    const runwayElement = runwayRef.current;
    if (!runwayElement) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      smoothWheel: true,
      lerp: 0.1,
    });
    lenisRef.current = lenis;

    const handleLenisScroll = () => {
      ScrollTrigger.update();
    };
    lenis.on("scroll", handleLenisScroll);

    const onTick = (timeSeconds: number) => {
      lenis.raf(timeSeconds * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const trigger = ScrollTrigger.create({
      trigger: runwayElement,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        scrollProgressRef.current = self.progress;
        const nextIndex = resolveActiveIndexFromScroll(
          self.progress,
          projectCount
        );
        if (nextIndex !== activeIndexRef.current) {
          activeIndexRef.current = nextIndex;
          setActiveIndex(nextIndex);
        }
      },
    });

    ScrollTrigger.refresh();

    return () => {
      lenisRef.current = null;
      trigger.kill();
      ScrollTrigger.getAll().forEach((instance) => instance.kill());
      gsap.ticker.remove(onTick);
      lenis.destroy();
    };
  }, [fastViewOpen, projectCount, reducedMotion]);

  useEffect(() => {
    if (fastViewOpen || projectCount <= 1) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      if (isEditableTarget(event.target)) {
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        const baseIndex = activeIndexRef.current >= 0 ? activeIndexRef.current : 0;
        handleSelectProject((baseIndex + 1) % projectCount);
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        const baseIndex = activeIndexRef.current >= 0 ? activeIndexRef.current : 0;
        handleSelectProject((baseIndex - 1 + projectCount) % projectCount);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [fastViewOpen, handleSelectProject, projectCount]);

  const runwayVh = reducedMotion ? 100 : calculateScrollRunwayVh(projectCount);

  return (
    <main className="relative w-full bg-zinc-950 text-zinc-100">
      <div
        ref={runwayRef}
        style={{ minHeight: `${runwayVh}vh` }}
        className="relative w-full"
      >
        <div className="sticky top-0 h-dvh w-full overflow-hidden">
          {renderStage ? (
            <StageSlot
              renderStage={renderStage}
              projects={projects}
              scrollProgressRef={scrollProgressRef}
              activeIndex={effectiveActiveIndex}
              reducedMotion={reducedMotion}
              onSelectProject={handleSelectProject}
            />
          ) : (
            <div
              aria-hidden="true"
              className="h-full w-full bg-[radial-gradient(circle_at_center,rgba(39,39,42,0.55)_0%,rgba(9,9,11,1)_70%)]"
            />
          )}
        </div>
      </div>

      <PortfolioHud
        profile={profile}
        projects={projects}
        activeIndex={effectiveActiveIndex}
        fastViewOpen={fastViewOpen}
        reducedMotion={reducedMotion}
        onToggleFastView={() => setFastViewOpen((prev) => !prev)}
        onSelectProject={handleSelectProject}
      />

      <FastViewOverlay
        open={fastViewOpen}
        data={data}
        onClose={() => setFastViewOpen(false)}
      />
    </main>
  );
}
