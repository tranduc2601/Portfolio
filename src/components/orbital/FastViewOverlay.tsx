"use client";

import { useEffect, useId, useRef } from "react";
import Link from "next/link";
import type { PortfolioData } from "@/content/portfolio.types";

export interface FastViewOverlayProps {
  readonly open: boolean;
  readonly data: PortfolioData;
  readonly onClose: () => void;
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

export function FastViewOverlay({ open, data, onClose }: FastViewOverlayProps) {
  const headingId = useId();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const { profile, projects } = data;
  const externalProfileLinks = [
    { label: "GitHub", href: profile.links.github },
    { label: "LinkedIn", href: profile.links.linkedin },
    { label: "Website", href: profile.links.website },
  ].filter((item): item is { label: string; href: string } =>
    isSafeHttpUrl(item.href)
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={headingId}
      className="fixed inset-0 z-50 overflow-y-auto bg-zinc-950/95 px-4 py-6 text-zinc-100 backdrop-blur-md sm:px-6 sm:py-10"
    >
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-800 pb-6">
          <div className="min-w-0 flex-1">
            <p className="font-mono text-xs uppercase tracking-widest text-zinc-400">
              Fast View · Instant Scannable Portfolio
            </p>
            <h1
              id={headingId}
              className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl"
            >
              {profile.name}
            </h1>
            <p className="mt-1 font-mono text-xs text-zinc-300">
              {profile.role} · {profile.location}
            </p>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-200">
              {profile.headline}
            </p>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-400">
              {profile.summary}
            </p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 font-mono text-xs font-medium text-zinc-100 transition-colors hover:border-zinc-500 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100"
          >
            Close (Esc)
          </button>
        </div>

        <section aria-label="Core skills and links" className="flex flex-col gap-4">
          <ul className="flex flex-wrap gap-2">
            {profile.coreSkills.map((skill) => (
              <li
                key={skill}
                className="rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 font-mono text-xs text-zinc-200"
              >
                {skill}
              </li>
            ))}
          </ul>

          <nav
            aria-label="Verified profile links"
            className="flex flex-wrap items-center gap-3 text-xs"
          >
            {externalProfileLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md border border-zinc-800 bg-zinc-900/80 px-3 py-1.5 font-medium text-zinc-200 transition-colors hover:border-zinc-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100"
              >
                {link.label}
              </a>
            ))}
            {profile.links.email ? (
              <a
                href={formatMailtoHref(profile.links.email)}
                className="rounded-md border border-zinc-800 bg-zinc-900/80 px-3 py-1.5 font-medium text-zinc-200 transition-colors hover:border-zinc-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100"
              >
                Email
              </a>
            ) : null}
            <Link
              href="/llms.txt"
              className="rounded-md border border-zinc-800 bg-zinc-900/80 px-3 py-1.5 font-mono text-zinc-300 transition-colors hover:border-zinc-600 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100"
            >
              /llms.txt
            </Link>
          </nav>
        </section>

        <section aria-labelledby={`${headingId}-projects`} className="flex flex-col gap-4">
          <h2
            id={`${headingId}-projects`}
            className="font-mono text-xs uppercase tracking-widest text-zinc-400"
          >
            Projects ({projects.length})
          </h2>

          <ul className="grid gap-4 md:grid-cols-2">
            {projects.map((project) => {
              const repoUrl = isSafeHttpUrl(project.links.repo)
                ? project.links.repo
                : undefined;
              const liveUrl = isSafeHttpUrl(project.links.live)
                ? project.links.live
                : undefined;
              const externalCaseStudyUrl = isSafeHttpUrl(
                project.links.caseStudy
              )
                ? project.links.caseStudy
                : undefined;

              return (
                <li
                  key={project.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5"
                >
                  <article className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-lg font-semibold text-white">
                        <Link
                          href={`/projects/${project.slug}`}
                          className="underline decoration-zinc-600 underline-offset-4 hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100"
                        >
                          {project.title}
                        </Link>
                      </h3>
                      <span className="font-mono text-xs text-zinc-400">
                        {project.role} · {project.year}
                      </span>
                    </div>

                    <p className="text-sm text-zinc-200">{project.tagline}</p>

                    <p className="text-xs leading-relaxed text-zinc-400">
                      <strong className="text-zinc-200">Architecture:</strong>{" "}
                      {project.architectureSummary}
                    </p>

                    <p className="text-xs leading-relaxed text-zinc-400">
                      <strong className="text-zinc-200">Hardest Challenge:</strong>{" "}
                      {project.hardestChallenge}
                    </p>

                    {project.metrics.length > 0 ? (
                      <ul className="space-y-1 text-xs text-zinc-300">
                        {project.metrics.map((metric) => (
                          <li key={metric} className="flex items-start gap-2">
                            <span
                              aria-hidden="true"
                              className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-zinc-400"
                            />
                            <span>{metric}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    <ul
                      aria-label={`${project.title} tech stack`}
                      className="flex flex-wrap gap-1.5 pt-1"
                    >
                      {project.techStack.map((tech) => (
                        <li
                          key={tech}
                          className="rounded border border-zinc-800 bg-zinc-950 px-2 py-0.5 font-mono text-[11px] text-zinc-300"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </article>

                  <div className="flex flex-wrap items-center gap-2 border-t border-zinc-800/80 pt-3 text-xs">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="rounded-lg bg-zinc-100 px-3 py-1.5 font-semibold text-zinc-950 transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100"
                    >
                      Explore Case Study
                    </Link>
                    {repoUrl ? (
                      <a
                        href={repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-zinc-700 px-3 py-1.5 text-zinc-200 transition-colors hover:border-zinc-500 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100"
                      >
                        Source Repo
                      </a>
                    ) : null}
                    {liveUrl ? (
                      <a
                        href={liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-zinc-700 px-3 py-1.5 text-zinc-200 transition-colors hover:border-zinc-500 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100"
                      >
                        Live Demo
                      </a>
                    ) : null}
                    {externalCaseStudyUrl ? (
                      <a
                        href={externalCaseStudyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-zinc-700 px-3 py-1.5 text-zinc-200 transition-colors hover:border-zinc-500 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100"
                      >
                        External Writeup
                      </a>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
