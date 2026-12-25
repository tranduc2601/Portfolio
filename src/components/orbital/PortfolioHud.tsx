"use client";

import Link from "next/link";
import type { Profile, ProjectMoon } from "@/content/portfolio.types";
import { formatStationCounter } from "@/components/orbital/scroll-craft.helpers";

export interface PortfolioHudProps {
  readonly profile: Profile;
  readonly projects: readonly ProjectMoon[];
  readonly activeIndex: number;
  readonly fastViewOpen: boolean;
  readonly reducedMotion: boolean;
  readonly onToggleFastView: () => void;
  readonly onSelectProject: (index: number) => void;
}

function isSafeHttpUrl(url: string | undefined): url is string {
  if (!url) {
    return false;
  }
  return url.startsWith("https://") || url.startsWith("http://");
}

function formatMailtoHref(email: string): string {
  return email.startsWith("mailto:") ? email : `mailto:${email}`;
}

const HUD_NAV_ACTION_CLASS =
  "whitespace-nowrap rounded-lg border border-white/12 bg-[#141720]/90 px-2.5 py-1 text-[11px] font-medium text-zinc-100 transition-colors hover:border-[#d6c7a9]/55 hover:bg-[#1b1f2b] hover:text-white active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6d7b9] sm:px-3 sm:py-1.5 sm:text-xs";

const HUD_STEP_BUTTON_CLASS =
  "whitespace-nowrap rounded-lg border border-white/15 bg-[#141720] px-2.5 py-1.5 font-mono text-xs text-zinc-100 transition-colors hover:border-[#d6c7a9]/60 hover:bg-[#1c202c] hover:text-white active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6d7b9]";

export function PortfolioHud({
  profile,
  projects,
  activeIndex,
  fastViewOpen,
  reducedMotion,
  onToggleFastView,
  onSelectProject,
}: PortfolioHudProps) {
  const projectCount = projects.length;
  const clampedActiveIndex =
    projectCount > 0
      ? Math.min(Math.max(activeIndex, 0), projectCount - 1)
      : -1;
  const stationCounter = formatStationCounter(activeIndex, projectCount);
  const railSegmentPercent = projectCount > 0 ? 100 / projectCount : 0;
  const railOffsetPercent =
    clampedActiveIndex >= 0 ? clampedActiveIndex * 100 : 0;

  const githubUrl = isSafeHttpUrl(profile.links.github)
    ? profile.links.github
    : undefined;
  const emailHref = profile.links.email
    ? formatMailtoHref(profile.links.email)
    : undefined;
  const fallbackContactUrl = isSafeHttpUrl(profile.links.linkedin)
    ? profile.links.linkedin
    : isSafeHttpUrl(profile.links.website)
      ? profile.links.website
      : undefined;

  const canStep = projectCount > 1;

  const handleStep = (delta: number) => {
    if (!canStep) {
      return;
    }
    const baseIndex = activeIndex >= 0 ? activeIndex : 0;
    const nextIndex = (baseIndex + delta + projectCount) % projectCount;
    onSelectProject(nextIndex);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between pt-[calc(0.75rem+env(safe-area-inset-top,0px))] pr-[calc(0.75rem+env(safe-area-inset-right,0px))] pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] pl-[calc(0.75rem+env(safe-area-inset-left,0px))] sm:pt-[calc(1.5rem+env(safe-area-inset-top,0px))] sm:pr-[calc(1.5rem+env(safe-area-inset-right,0px))] sm:pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] sm:pl-[calc(1.5rem+env(safe-area-inset-left,0px))]">
      <header className="obsidian-glass pointer-events-auto mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/12 bg-[#0c0e14]/88 px-3 py-2 text-[#f4f3ef] shadow-[0_12px_36px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md sm:gap-3 sm:px-4 sm:py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="min-w-0">
            <h1 className="truncate text-xs font-semibold tracking-tight text-[#f7f5f0] sm:text-sm">
              {profile.name}
            </h1>
            <p className="truncate font-mono text-[10px] tracking-wide text-[#d6c7a9] sm:text-[11px]">
              {profile.role}
            </p>
          </div>
        </div>

        <div
          aria-live="polite"
          aria-atomic="true"
          className="flex shrink-0 items-center gap-2 rounded-full border border-[#d6c7a9]/25 bg-[#12151f]/90 px-2.5 py-0.5 font-mono text-[11px] tabular-nums tracking-widest text-[#f0e4cc] sm:px-3 sm:py-1 sm:text-xs"
        >
          <span
            className="h-1.5 w-1.5 rounded-full bg-[#d6c7a9]"
            aria-hidden="true"
          />
          <span>{stationCounter}</span>
          {reducedMotion ? (
            <span className="text-[10px] uppercase tracking-normal text-zinc-300">
              Static
            </span>
          ) : null}
        </div>

        <nav
          aria-label="Primary portfolio actions"
          className="flex flex-wrap items-center gap-1.5 sm:gap-2"
        >
          <button
            type="button"
            aria-pressed={fastViewOpen}
            onClick={onToggleFastView}
            className={`whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6d7b9] sm:px-3 sm:py-1.5 sm:text-xs ${
              fastViewOpen
                ? "border-[#e6d7b9] bg-[#f3ead8] text-[#090a0d]"
                : "border-[#d6c7a9]/40 bg-[#171a24] text-[#f3ead8] hover:border-[#e6d7b9] hover:bg-[#1f2330]"
            }`}
          >
            Fast View
          </button>

          {githubUrl ? (
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={HUD_NAV_ACTION_CLASS}
            >
              GitHub
            </a>
          ) : null}

          {emailHref ? (
            <a href={emailHref} className={HUD_NAV_ACTION_CLASS}>
              Email
            </a>
          ) : fallbackContactUrl ? (
            <a
              href={fallbackContactUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={HUD_NAV_ACTION_CLASS}
            >
              Contact
            </a>
          ) : null}

          <Link
            href="/llms.txt"
            className={`${HUD_NAV_ACTION_CLASS} font-mono text-zinc-200`}
          >
            LLMs.txt
          </Link>
        </nav>
      </header>

      <nav
        aria-label="Orbital station controls"
        className="obsidian-glass pointer-events-auto mx-auto flex w-full max-w-xl flex-col gap-2 rounded-2xl border border-white/12 bg-[#0c0e14]/88 px-3 py-2 text-[#f4f3ef] shadow-[0_14px_38px_rgba(0,0,0,0.62),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md sm:px-4 sm:py-2.5"
      >
        {projectCount > 0 ? (
          <>
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={!canStep}
                aria-label="Previous project station"
                onClick={() => handleStep(-1)}
                className={`${HUD_STEP_BUTTON_CLASS} py-1`}
              >
                Prev
              </button>

              <div
                role="group"
                aria-label="Project station selector"
                className="flex min-w-0 flex-1 items-center justify-center gap-1.5 overflow-x-auto"
              >
                {projects.map((project, index) => {
                  const isActive = index === clampedActiveIndex;
                  const stationNumber = String(index + 1).padStart(2, "0");
                  return (
                    <button
                      key={project.id}
                      type="button"
                      aria-current={isActive ? "step" : undefined}
                      onClick={() => onSelectProject(index)}
                      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 font-mono text-[11px] transition-colors active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6d7b9] sm:px-3 ${
                        isActive
                          ? "border-[#e6d7b9] bg-[#f3ead8] font-semibold text-[#090a0d]"
                          : "border-white/12 bg-[#141720] text-zinc-200 hover:border-[#d6c7a9]/55 hover:text-white"
                      }`}
                    >
                      <span className="tabular-nums">{stationNumber}</span>
                      <span className="sr-only sm:not-sr-only">
                        {project.title}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={!canStep}
                aria-label="Next project station"
                onClick={() => handleStep(1)}
                className={`${HUD_STEP_BUTTON_CLASS} py-1`}
              >
                Next
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <div
                role="progressbar"
                aria-label="Orbital station progress"
                aria-valuemin={1}
                aria-valuemax={projectCount}
                aria-valuenow={Math.max(1, clampedActiveIndex + 1)}
                className="relative h-[2px] flex-1 overflow-hidden rounded-full bg-white/10"
              >
                <div
                  style={{
                    width: `${railSegmentPercent}%`,
                    transform: `translateX(${railOffsetPercent}%)`,
                  }}
                  className={`h-full rounded-full bg-[#d6c7a9] ${
                    reducedMotion
                      ? ""
                      : "transition-transform duration-300 ease-out"
                  }`}
                />
              </div>
              <span className="hidden shrink-0 font-mono text-[10px] tracking-wide text-zinc-400 sm:inline">
                {reducedMotion ? "Use pills or ← →" : "Scroll or ← →"}
              </span>
            </div>
          </>
        ) : (
          <p className="text-center text-xs text-zinc-300">
            No project stations available.
          </p>
        )}
      </nav>
    </div>
  );
}
