import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArchitectureExplorer } from "@/components/case-study/ArchitectureExplorer";
import { portfolioData } from "@/content/portfolio.data";
import type { ProjectLinks } from "@/content/portfolio.types";
import { assertValidPortfolioData } from "@/content/portfolio.validator";
import { findProjectBySlug } from "@/lib/project-lookup";

interface ProjectPageProps {
  readonly params: Promise<{ readonly slug: string }>;
}

interface VerifiedExternalLink {
  readonly label: string;
  readonly href: string;
  readonly kind: keyof ProjectLinks;
}

function getValidatedPortfolioData() {
  return assertValidPortfolioData(portfolioData);
}

function getVerifiedExternalLinks(
  links: ProjectLinks
): readonly VerifiedExternalLink[] {
  const candidates: ReadonlyArray<{
    readonly kind: keyof ProjectLinks;
    readonly label: string;
    readonly href: string | undefined;
  }> = [
    { kind: "repo", label: "Source Repository", href: links.repo },
    { kind: "live", label: "Live Deployment", href: links.live },
    { kind: "caseStudy", label: "External Case Study", href: links.caseStudy },
  ];

  return candidates.filter((entry): entry is VerifiedExternalLink => {
    if (typeof entry.href !== "string") {
      return false;
    }
    const trimmed = entry.href.trim();
    return trimmed.startsWith("https://");
  });
}

export function generateStaticParams(): Array<{ slug: string }> {
  const data = getValidatedPortfolioData();
  return data.projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const data = getValidatedPortfolioData();
  const { slug } = await params;
  const project = findProjectBySlug(slug);

  if (!project) {
    return {
      title: `Project Not Found — ${data.profile.name}`,
      description: "The requested project case study could not be found.",
    };
  }

  return {
    title: `${project.title} — ${data.profile.name}`,
    description: project.tagline,
  };
}

export default async function ProjectCaseStudyPage({
  params,
}: ProjectPageProps) {
  const data = assertValidPortfolioData(portfolioData);
  const { slug } = await params;
  const project = findProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const externalLinks = getVerifiedExternalLinks(project.links);

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-10 px-6 py-12 sm:px-8 sm:py-16">
      <nav aria-label="Case study navigation" className="flex items-center">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 px-3.5 py-2 text-sm font-medium text-neutral-800 transition-colors hover:border-neutral-300 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:border-neutral-800 dark:text-neutral-200 dark:hover:border-neutral-700 dark:hover:bg-neutral-900 dark:focus-visible:outline-neutral-100"
        >
          <span aria-hidden="true">&larr;</span>
          <span>Back to Portfolio</span>
        </Link>
      </nav>

      <header className="space-y-4 border-b border-neutral-200 pb-8 dark:border-neutral-800">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
          <span>Case Study</span>
          <span aria-hidden="true">/</span>
          <span>{project.year}</span>
          <span aria-hidden="true">/</span>
          <span>{project.role}</span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-neutral-950 dark:text-neutral-50 sm:text-4xl">
          {project.title}
        </h1>

        <p className="max-w-3xl text-base leading-7 text-neutral-700 dark:text-neutral-300 sm:text-lg">
          {project.tagline}
        </p>

        <dl className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-3">
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-900/50">
            <dt className="font-mono text-xs uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Role
            </dt>
            <dd className="mt-1 text-sm font-medium text-neutral-900 dark:text-neutral-100">
              {project.role}
            </dd>
          </div>
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-900/50">
            <dt className="font-mono text-xs uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Year
            </dt>
            <dd className="mt-1 text-sm font-medium text-neutral-900 dark:text-neutral-100">
              {project.year}
            </dd>
          </div>
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-900/50">
            <dt className="font-mono text-xs uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Core Stack
            </dt>
            <dd className="mt-1 text-sm font-medium text-neutral-900 dark:text-neutral-100">
              {project.techStack.length} technologies
            </dd>
          </div>
        </dl>
      </header>

      <ArchitectureExplorer project={project} />

      {externalLinks.length > 0 ? (
        <section
          aria-labelledby="verified-external-links-heading"
          className="rounded-2xl border border-neutral-200 bg-white/80 p-6 dark:border-neutral-800 dark:bg-neutral-950/80"
        >
          <h2
            id="verified-external-links-heading"
            className="font-mono text-xs uppercase tracking-widest text-neutral-500 dark:text-neutral-400"
          >
            Verified External Links
          </h2>
          <ul className="mt-4 flex flex-wrap gap-3">
            {externalLinks.map((link) => (
              <li key={link.kind}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 bg-neutral-50 px-4 py-2 text-sm font-medium text-neutral-900 transition-colors hover:border-neutral-400 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 dark:hover:border-neutral-600 dark:hover:bg-neutral-800 dark:focus-visible:outline-neutral-100"
                >
                  <span>{link.label}</span>
                  <span aria-hidden="true">&#8599;</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 pt-6 text-sm text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
        <p>
          {data.profile.name} &middot; {data.profile.role}
        </p>
        <Link
          href="/"
          className="font-medium text-neutral-900 underline-offset-4 hover:underline dark:text-neutral-100"
        >
          Return to all projects
        </Link>
      </footer>
    </main>
  );
}
