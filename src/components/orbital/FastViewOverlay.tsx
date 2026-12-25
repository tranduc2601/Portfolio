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

const PROFILE_LINK_CLASS =
  "whitespace-nowrap rounded-lg border border-white/12 bg-[#141720] px-3 py-1.5 font-medium text-zinc-100 transition-colors hover:border-[#d6c7a9]/60 hover:bg-[#1b1f2b] hover:text-white active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6d7b9]";

const SECONDARY_CARD_LINK_CLASS =
  "whitespace-nowrap rounded-lg border border-white/14 bg-[#141720] px-3 py-1.5 text-zinc-100 transition-colors hover:border-[#d6c7a9]/60 hover:bg-[#1b1f2b] hover:text-white active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6d7b9]";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function FastViewOverlay({ open, data, onClose }: FastViewOverlayProps) {
  const headingId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousActiveElement =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        );
        if (focusables.length === 0) {
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (event.shiftKey && (active === first || !dialogRef.current.contains(active))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      if (previousActiveElement && previousActiveElement.isConnected) {
        previousActiveElement.focus();
      }
    };
  }, [open]);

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
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={headingId}
      className="obsidian-glass fixed inset-0 z-50 overflow-y-auto overflow-x-clip bg-[#07080b]/96 pt-[calc(1.5rem+env(safe-area-inset-top,0px))] pr-[calc(1rem+env(safe-area-inset-right,0px))] pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] pl-[calc(1rem+env(safe-area-inset-left,0px))] text-[#f4f3ef] backdrop-blur-md sm:pt-[calc(2.5rem+env(safe-area-inset-top,0px))] sm:pr-[calc(1.5rem+env(safe-area-inset-right,0px))] sm:pb-[calc(2.5rem+env(safe-area-inset-bottom,0px))] sm:pl-[calc(1.5rem+env(safe-area-inset-left,0px))]"
    >
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-6">
          <div className="min-w-0 flex-1">
            <h2
              id={headingId}
              className="text-balance text-2xl font-semibold tracking-tight text-[#faf8f3] sm:text-4xl"
            >
              {profile.name}
            </h2>
            <p className="mt-1.5 font-mono text-xs text-[#d6c7a9] sm:text-sm">
              {profile.role} · {profile.location}
            </p>
            <p className="mt-3 max-w-[65ch] text-sm leading-relaxed text-zinc-100 sm:text-base">
              {profile.headline}
            </p>
            <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-zinc-300">
              {profile.summary}
            </p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="shrink-0 whitespace-nowrap rounded-lg border border-[#d6c7a9]/40 bg-[#141720] px-3.5 py-2 font-mono text-xs font-medium text-[#f3ead8] transition-colors hover:border-[#e6d7b9] hover:bg-[#1c202c] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6d7b9]"
          >
            Close (Esc)
          </button>
        </div>

        <section
          aria-label="Core skills and links"
          className="flex flex-col gap-4"
        >
          <ul className="flex flex-wrap gap-2">
            {profile.coreSkills.map((skill) => (
              <li
                key={skill}
                className="rounded-md border border-white/10 bg-[#12151f] px-2.5 py-1 font-mono text-xs text-zinc-200"
              >
                {skill}
              </li>
            ))}
          </ul>

          <nav
            aria-label="Verified profile links"
            className="flex flex-wrap items-center gap-2.5 text-xs"
          >
            {externalProfileLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={PROFILE_LINK_CLASS}
              >
                {link.label}
              </a>
            ))}
            {profile.links.email ? (
              <a
                href={formatMailtoHref(profile.links.email)}
                className={PROFILE_LINK_CLASS}
              >
                Email
              </a>
            ) : null}
            <Link href="/llms.txt" className={`${PROFILE_LINK_CLASS} font-mono`}>
              /llms.txt
            </Link>
          </nav>
        </section>

        <section
          aria-labelledby={`${headingId}-projects`}
          className="flex flex-col gap-4"
        >
          <h3
            id={`${headingId}-projects`}
            className="text-lg font-semibold tracking-tight text-[#faf8f3]"
          >
            Selected Systems ({projects.length})
          </h3>

          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
                  className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#10121a]/92 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] transition-colors hover:border-[#d6c7a9]/35"
                >
                  <article className="flex min-w-0 flex-col gap-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="text-lg font-semibold tracking-tight text-[#faf8f3]">
                        <Link
                          href={`/projects/${project.slug}`}
                          className="underline decoration-[#d6c7a9]/45 underline-offset-4 transition-colors hover:decoration-[#f3ead8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6d7b9]"
                        >
                          {project.title}
                        </Link>
                      </h4>
                      <span className="font-mono text-xs tabular-nums text-[#d6c7a9]">
                        {project.role} · {project.year}
                      </span>
                    </div>

                    <p className="text-sm leading-relaxed text-zinc-100">
                      {project.tagline}
                    </p>

                    <p className="break-words text-xs leading-relaxed text-zinc-300">
                      <strong className="font-semibold text-[#f3ead8]">
                        Architecture:
                      </strong>{" "}
                      {project.architectureSummary}
                    </p>

                    <p className="break-words text-xs leading-relaxed text-zinc-300">
                      <strong className="font-semibold text-[#f3ead8]">
                        Hardest Challenge:
                      </strong>{" "}
                      {project.hardestChallenge}
                    </p>

                    {project.metrics.length > 0 ? (
                      <ul className="space-y-1.5 text-xs leading-relaxed text-zinc-200">
                        {project.metrics.map((metric) => (
                          <li key={metric} className="flex items-start gap-2">
                            <span
                              aria-hidden="true"
                              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d6c7a9]"
                            />
                            <span className="break-words">{metric}</span>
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
                          className="rounded border border-white/10 bg-[#090b10] px-2 py-0.5 font-mono text-[11px] text-zinc-200"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </article>

                  <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-3.5 text-xs">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="whitespace-nowrap rounded-lg bg-[#f3ead8] px-3.5 py-1.5 font-semibold text-[#090a0d] transition-colors hover:bg-white active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6d7b9]"
                    >
                      Explore Case Study
                    </Link>
                    {repoUrl ? (
                      <a
                        href={repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={SECONDARY_CARD_LINK_CLASS}
                      >
                        Source Repo
                      </a>
                    ) : null}
                    {liveUrl ? (
                      <a
                        href={liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={SECONDARY_CARD_LINK_CLASS}
                      >
                        Live Demo
                      </a>
                    ) : null}
                    {externalCaseStudyUrl ? (
                      <a
                        href={externalCaseStudyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={SECONDARY_CARD_LINK_CLASS}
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
