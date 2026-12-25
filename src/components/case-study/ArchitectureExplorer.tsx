"use client";

import { type KeyboardEvent, useId, useRef, useState } from "react";
import type { ProjectMoon } from "@/content/portfolio.types";

export type ArchitectureTabId = "architecture" | "challenge" | "stack-metrics";

export interface ArchitectureTab {
  readonly id: ArchitectureTabId;
  readonly label: string;
  readonly heading: string;
  readonly description: string;
  readonly techStack: readonly string[];
  readonly metrics: readonly string[];
}

export function buildArchitectureTabs(
  project: ProjectMoon
): readonly ArchitectureTab[] {
  return [
    {
      id: "architecture",
      label: "Overview & Architecture",
      heading: "Architecture Summary",
      description: project.architectureSummary,
      techStack: [],
      metrics: [],
    },
    {
      id: "challenge",
      label: "Hardest Challenge",
      heading: "Hardest Engineering Challenge",
      description: project.hardestChallenge,
      techStack: [],
      metrics: [],
    },
    {
      id: "stack-metrics",
      label: "Stack & Metrics",
      heading: "Tech Stack & Metrics",
      description: `${project.role} · ${project.year}`,
      techStack: [...project.techStack],
      metrics: [...project.metrics],
    },
  ];
}

export interface ArchitectureExplorerProps {
  readonly project: ProjectMoon;
}

export function ArchitectureExplorer({ project }: ArchitectureExplorerProps) {
  const tabs = buildArchitectureTabs(project);
  const [activeTabId, setActiveTabId] =
    useState<ArchitectureTabId>("architecture");
  const baseId = useId();
  const tabButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectTabByIndex = (nextIndex: number) => {
    const nextTab = tabs[nextIndex];
    if (!nextTab) {
      return;
    }
    setActiveTabId(nextTab.id);
    tabButtonRefs.current[nextIndex]?.focus();
  };

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    currentIndex: number
  ) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      selectTabByIndex((currentIndex + 1) % tabs.length);
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      selectTabByIndex((currentIndex - 1 + tabs.length) % tabs.length);
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      selectTabByIndex(0);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      selectTabByIndex(tabs.length - 1);
    }
  };

  return (
    <section
      aria-labelledby={`${baseId}-heading`}
      className="rounded-2xl border border-white/10 bg-[#10121a]/92 p-5 shadow-[0_16px_44px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.05)] sm:p-8"
    >
      <div className="flex flex-col gap-1.5 border-b border-white/10 pb-5 sm:flex-row sm:items-baseline sm:justify-between">
        <h2
          id={`${baseId}-heading`}
          className="text-xl font-semibold tracking-tight text-[#faf8f3] sm:text-2xl"
        >
          Engineering Breakdown
        </h2>
        <p className="font-mono text-xs text-zinc-300">
          ArrowLeft / ArrowRight to switch tabs
        </p>
      </div>

      <div
        role="tablist"
        aria-label={`${project.title} architecture sections`}
        aria-orientation="horizontal"
        className="mt-5 flex flex-wrap gap-2"
      >
        {tabs.map((tab, index) => {
          const isSelected = tab.id === activeTabId;
          const tabId = `${baseId}-tab-${tab.id}`;
          const panelId = `${baseId}-panel-${tab.id}`;

          return (
            <button
              key={tab.id}
              ref={(element) => {
                tabButtonRefs.current[index] = element;
              }}
              id={tabId}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={panelId}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveTabId(tab.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              className={`whitespace-nowrap rounded-lg border px-4 py-2 text-sm font-medium transition-colors active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6d7b9] ${
                isSelected
                  ? "border-[#e6d7b9] bg-[#f3ead8] font-semibold text-[#090a0d]"
                  : "border-white/12 bg-[#161923] text-zinc-200 hover:border-[#d6c7a9]/55 hover:bg-[#1d212e] hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="mt-6">
        {tabs.map((tab) => {
          const isSelected = tab.id === activeTabId;
          const tabId = `${baseId}-tab-${tab.id}`;
          const panelId = `${baseId}-panel-${tab.id}`;

          return (
            <div
              key={tab.id}
              id={panelId}
              role="tabpanel"
              aria-labelledby={tabId}
              tabIndex={0}
              hidden={!isSelected}
              className="rounded-xl border border-white/10 bg-[#0b0d13]/90 p-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6d7b9] sm:p-6"
            >
              <h3 className="text-base font-semibold tracking-tight text-[#faf8f3] sm:text-lg">
                {tab.heading}
              </h3>

              <p className="mt-3 max-w-[68ch] break-words text-sm leading-relaxed text-zinc-200 sm:text-base">
                {tab.description}
              </p>

              {tab.techStack.length > 0 ? (
                <div className="mt-6">
                  <h4 className="font-mono text-xs font-medium tracking-wide text-[#d6c7a9]">
                    Tech Stack
                  </h4>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {tab.techStack.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-md border border-white/12 bg-[#141720] px-3 py-1 font-mono text-xs font-medium text-zinc-100"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {tab.metrics.length > 0 ? (
                <div className="mt-6">
                  <h4 className="font-mono text-xs font-medium tracking-wide text-[#d6c7a9]">
                    Verified Architecture & Engineering Outcomes
                  </h4>
                  <ul className="mt-3 space-y-2.5">
                    {tab.metrics.map((metric) => (
                      <li
                        key={metric}
                        className="flex items-start gap-3 text-sm leading-relaxed text-zinc-200"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d6c7a9]"
                        />
                        <span className="max-w-[68ch] break-words">
                          {metric}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
