"use client";

import Link from "next/link";
import type { Profile, ProjectMoon } from "@/content/portfolio.types";
import { formatStationCounter } from "@/components/orbital/scroll-craft.helpers";

const MAX_VISIBLE_TECH_BADGES = 5;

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
  const activeProject =
    activeIndex >= 0 && activeIndex < projectCount
      ? projects[activeIndex]
      : undefined;
  const stationCounter = formatStationCounter(activeIndex, projectCount);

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

      <section
        aria-label="Focused project inspector"
        className="obsidian-glass pointer-events-auto mx-auto w-full max-w-4xl rounded-2xl border border-white/12 bg-[#0c0e14]/90 p-3 text-[#f4f3ef] shadow-[0_18px_48px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md sm:p-5"
      >
        {activeProject ? (
          <div className="flex flex-col gap-2.5 sm:gap-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <h2 className="text-base font-semibold tracking-tight text-[#faf8f3] sm:text-xl">
                    {activeProject.title}
                  </h2>
                  <span className="font-mono text-[11px] tabular-nums text-[#d6c7a9] sm:text-xs">
                    {activeProject.role} · {activeProject.year}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 max-w-[65ch] text-xs leading-relaxed text-zinc-200 sm:mt-1.5 sm:line-clamp-none sm:text-sm">
                  {activeProject.tagline}
                </p>
              </div>

              <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
                <Link
                  href={`/projects/${activeProject.slug}`}
                  className="inline-flex items-center whitespace-nowrap rounded-lg bg-[#f3ead8] px-3 py-1.5 text-xs font-semibold text-[#090a0d] transition-colors hover:bg-white active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6d7b9] sm:px-4 sm:py-2"
                >
                  Explore Case Study
                </Link>

                <div className="flex items-center gap-1.5 sm:hidden">
                  <button
                    type="button"
                    disabled={!canStep}
                    aria-label="Previous project station"
                    onClick={() => handleStep(-1)}
                    className={HUD_STEP_BUTTON_CLASS}
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={!canStep}
                    aria-label="Next project station"
                    onClick={() => handleStep(1)}
                    className={HUD_STEP_BUTTON_CLASS}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>

            <div className="hidden flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5 sm:flex">
              <ul
                aria-label={`${activeProject.title} top technologies`}
                className="flex flex-wrap items-center gap-1.5"
              >
                {activeProject.techStack
                  .slice(0, MAX_VISIBLE_TECH_BADGES)
                  .map((tech) => (
                    <li
                      key={tech}
                      className="rounded-md border border-white/10 bg-[#141720] px-2.5 py-0.5 font-mono text-[11px] text-zinc-200"
                    >
                      {tech}
                    </li>
                  ))}
                {activeProject.techStack.length > MAX_VISIBLE_TECH_BADGES ? (
                  <li className="rounded-md border border-white/10 bg-[#141720]/70 px-2 py-0.5 font-mono text-[11px] tabular-nums text-[#d6c7a9]">
                    +{activeProject.techStack.length - MAX_VISIBLE_TECH_BADGES}
                  </li>
                ) : null}
              </ul>

              <div className="flex flex-wrap items-center gap-2">
                <div
                  role="group"
                  aria-label="Project station selector"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {projects.map((project, index) => {
                    const isActive = index === activeIndex;
                    return (
                      <button
                        key={project.id}
                        type="button"
                        aria-current={isActive ? "step" : undefined}
                        onClick={() => onSelectProject(index)}
                        className={`whitespace-nowrap rounded-full border px-3 py-1 font-mono text-[11px] transition-colors active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6d7b9] ${
                          isActive
                            ? "border-[#e6d7b9] bg-[#f3ead8] font-semibold text-[#090a0d]"
                            : "border-white/12 bg-[#141720] text-zinc-200 hover:border-[#d6c7a9]/55 hover:text-white"
                        }`}
                      >
                        {project.title}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={!canStep}
                    aria-label="Previous project station"
                    onClick={() => handleStep(-1)}
                    className={`${HUD_STEP_BUTTON_CLASS} py-1`}
                  >
                    Prev
                  </button>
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
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-zinc-300">
            No project stations available.
          </p>
        )}
      </section>
    </div>
  );
}
