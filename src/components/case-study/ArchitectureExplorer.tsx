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
      className="rounded-2xl border border-neutral-200 bg-white/80 p-6 shadow-xs backdrop-blur-xs dark:border-neutral-800 dark:bg-neutral-950/80 sm:p-8"
    >
      <div className="flex flex-col gap-2 border-b border-neutral-200 pb-5 dark:border-neutral-800 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
            Interactive Architecture Explorer
          </p>
          <h2
            id={`${baseId}-heading`}
            className="mt-1 text-xl font-semibold tracking-tight text-neutral-950 dark:text-neutral-50"
          >
            Engineering Breakdown
          </h2>
        </div>
        <p className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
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
              className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:focus-visible:outline-neutral-100 ${
                isSelected
                  ? "border-neutral-900 bg-neutral-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-950"
                  : "border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-300 hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:bg-neutral-800"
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
              className="rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:border-neutral-800/80 dark:bg-neutral-900/50 dark:focus-visible:outline-neutral-100 sm:p-6"
            >
              <h3 className="text-base font-semibold text-neutral-950 dark:text-neutral-50">
                {tab.heading}
              </h3>

              <p className="mt-3 text-sm leading-7 text-neutral-700 dark:text-neutral-300 sm:text-base">
                {tab.description}
              </p>

              {tab.techStack.length > 0 ? (
                <div className="mt-6">
                  <h4 className="font-mono text-xs uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    Tech Stack
                  </h4>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {tab.techStack.map((tech) => (
                      <li
                        key={tech}
                        className="rounded-md border border-neutral-300 bg-white px-3 py-1 font-mono text-xs font-medium text-neutral-800 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-200"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {tab.metrics.length > 0 ? (
                <div className="mt-6">
                  <h4 className="font-mono text-xs uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    Measured Outcomes & Metrics
                  </h4>
                  <ul className="mt-3 space-y-2.5">
                    {tab.metrics.map((metric) => (
                      <li
                        key={metric}
                        className="flex items-start gap-3 text-sm leading-6 text-neutral-700 dark:text-neutral-300"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-neutral-900 dark:bg-neutral-100"
                        />
                        <span>{metric}</span>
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
