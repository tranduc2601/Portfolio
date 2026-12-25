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
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-3 sm:p-6">
      <header className="pointer-events-auto mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 rounded-2xl border border-zinc-800/90 bg-zinc-950/85 px-3 py-2 text-zinc-100 shadow-lg backdrop-blur-md sm:gap-3 sm:px-4 sm:py-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold tracking-tight text-zinc-50 sm:text-sm">
              {profile.name}
            </p>
            <span className="inline-flex items-center rounded-md border border-zinc-800 bg-zinc-900/90 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-300 sm:text-[11px]">
              {profile.role}
            </span>
          </div>
        </div>

        <div
          aria-live="polite"
          aria-atomic="true"
          className="flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-2.5 py-0.5 font-mono text-[11px] tracking-widest text-zinc-200 sm:px-3 sm:py-1 sm:text-xs"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
          <span>{stationCounter}</span>
          {reducedMotion ? (
            <span className="text-[10px] uppercase tracking-normal text-zinc-400">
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
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 sm:px-3 sm:py-1.5 sm:text-xs ${
              fastViewOpen
                ? "border-zinc-100 bg-zinc-100 text-zinc-950"
                : "border-zinc-700 bg-zinc-900 text-zinc-100 hover:border-zinc-500 hover:bg-zinc-800"
            }`}
          >
            Fast View
          </button>

          {githubUrl ? (
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition-colors hover:border-zinc-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 sm:px-3 sm:py-1.5 sm:text-xs"
            >
              GitHub
            </a>
          ) : null}

          {emailHref ? (
            <a
              href={emailHref}
              className="rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition-colors hover:border-zinc-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 sm:px-3 sm:py-1.5 sm:text-xs"
            >
              Email
            </a>
          ) : fallbackContactUrl ? (
            <a
              href={fallbackContactUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1 text-[11px] font-medium text-zinc-200 transition-colors hover:border-zinc-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 sm:px-3 sm:py-1.5 sm:text-xs"
            >
              Contact
            </a>
          ) : null}

          <Link
            href="/llms.txt"
            className="rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1 font-mono text-[11px] text-zinc-300 transition-colors hover:border-zinc-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 sm:px-3 sm:py-1.5 sm:text-xs"
          >
            LLMs.txt
          </Link>
        </nav>
      </header>

      <section
        aria-label="Focused project inspector"
        className="pointer-events-auto mx-auto w-full max-w-4xl rounded-2xl border border-zinc-800/90 bg-zinc-950/85 p-3 text-zinc-100 shadow-2xl backdrop-blur-md sm:p-5"
      >
        {activeProject ? (
          <div className="flex flex-col gap-2.5 sm:gap-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold tracking-tight text-white sm:text-xl">
                    {activeProject.title}
                  </h2>
                  <span className="font-mono text-[11px] text-zinc-300 sm:text-xs sm:text-zinc-400">
                    {activeProject.role} · {activeProject.year}
                  </span>
                </div>
                <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-zinc-300 sm:mt-1 sm:line-clamp-none sm:text-sm">
                  {activeProject.tagline}
                </p>
              </div>

              <div className="flex shrink-0 items-center justify-between gap-2 sm:justify-end">
                <Link
                  href={`/projects/${activeProject.slug}`}
                  className="inline-flex items-center rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 sm:px-3.5 sm:py-2"
                >
                  Explore Case Study
                </Link>

                <div className="flex items-center gap-1 sm:hidden">
                  <button
                    type="button"
                    disabled={!canStep}
                    aria-label="Previous project station"
                    onClick={() => handleStep(-1)}
                    className="rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 font-mono text-xs text-zinc-200 transition-colors hover:border-zinc-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={!canStep}
                    aria-label="Next project station"
                    onClick={() => handleStep(1)}
                    className="rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 font-mono text-xs text-zinc-200 transition-colors hover:border-zinc-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>

            <div className="hidden flex-wrap items-center justify-between gap-3 border-t border-zinc-800/80 pt-3 sm:flex">
              <ul
                aria-label={`${activeProject.title} top technologies`}
                className="flex flex-wrap items-center gap-1.5"
              >
                {activeProject.techStack
                  .slice(0, MAX_VISIBLE_TECH_BADGES)
                  .map((tech) => (
                    <li
                      key={tech}
                      className="rounded-md border border-zinc-800 bg-zinc-900/90 px-2 py-0.5 font-mono text-[11px] text-zinc-300"
                    >
                      {tech}
                    </li>
                  ))}
                {activeProject.techStack.length > MAX_VISIBLE_TECH_BADGES ? (
                  <li className="rounded-md border border-zinc-800 bg-zinc-900/60 px-2 py-0.5 font-mono text-[11px] text-zinc-300">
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
                        className={`rounded-full border px-2.5 py-1 font-mono text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100 ${
                          isActive
                            ? "border-zinc-200 bg-zinc-100 text-zinc-950"
                            : "border-zinc-700 bg-zinc-900/90 text-zinc-300 hover:border-zinc-500 hover:text-white"
                        }`}
                      >
                        {project.title}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={!canStep}
                    aria-label="Previous project station"
                    onClick={() => handleStep(-1)}
                    className="rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1 font-mono text-xs text-zinc-200 transition-colors hover:border-zinc-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={!canStep}
                    aria-label="Next project station"
                    onClick={() => handleStep(1)}
                    className="rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1 font-mono text-xs text-zinc-200 transition-colors hover:border-zinc-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-zinc-400">
            No project stations available.
          </p>
        )}
      </section>
    </div>
  );
}
