import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArchitectureExplorer } from "@/components/case-study/ArchitectureExplorer";
import {
  SystemDiagram,
  getSystemDiagramDescriptor,
} from "@/components/orbital/SystemDiagram";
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
  const diagramDescriptor = getSystemDiagramDescriptor(
    project.slug,
    project.title
  );

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-10 overflow-x-clip px-5 py-10 text-[#f4f3ef] sm:px-8 sm:py-16">
      <nav
        aria-label="Case study navigation"
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-white/14 bg-[#12151f] px-3.5 py-2 text-sm font-medium text-zinc-100 transition-colors hover:border-[#d6c7a9]/60 hover:bg-[#1a1e2b] hover:text-white active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6d7b9]"
        >
          <span aria-hidden="true">&larr;</span>
          <span>Back to Portfolio</span>
        </Link>

        <span className="font-mono text-xs tabular-nums text-[#d6c7a9]">
          Case Study / {project.year}
        </span>
      </nav>

      <header className="space-y-5 border-b border-white/10 pb-8">
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-[#faf8f3] sm:text-5xl">
          {project.title}
        </h1>

        <p className="max-w-[65ch] break-words text-base leading-relaxed text-zinc-200 sm:text-lg">
          {project.tagline}
        </p>

        <dl className="grid grid-cols-1 gap-3.5 pt-2 sm:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-[#10121a]/90 px-4 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
            <dt className="font-mono text-xs text-[#d6c7a9]">Role</dt>
            <dd className="mt-1 text-sm font-medium text-[#faf8f3]">
              {project.role}
            </dd>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#10121a]/90 px-4 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
            <dt className="font-mono text-xs text-[#d6c7a9]">Year</dt>
            <dd className="mt-1 font-mono text-sm font-medium tabular-nums text-[#faf8f3]">
              {project.year}
            </dd>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#10121a]/90 px-4 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
            <dt className="font-mono text-xs text-[#d6c7a9]">Core Stack</dt>
            <dd className="mt-1 font-mono text-sm font-medium tabular-nums text-[#faf8f3]">
              {project.techStack.length} technologies
            </dd>
          </div>
        </dl>
      </header>

      <section
        aria-labelledby="system-architecture-heading"
        className="rounded-2xl border border-white/10 bg-[#10121a]/92 p-5 shadow-[0_16px_44px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.05)] sm:p-7"
      >
        <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h2
            id="system-architecture-heading"
            className="text-lg font-semibold tracking-tight text-[#faf8f3] sm:text-xl"
          >
            System Architecture
          </h2>
          <p className="font-mono text-xs text-[#d6c7a9]">
            {diagramDescriptor.flowSummary}
          </p>
        </div>
        <SystemDiagram
          slug={project.slug}
          title={project.title}
          techStack={project.techStack}
          variant="detailed"
        />
      </section>

      <ArchitectureExplorer project={project} />

      {externalLinks.length > 0 ? (
        <section
          aria-labelledby="verified-external-links-heading"
          className="rounded-2xl border border-white/10 bg-[#10121a]/90 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
        >
          <h2
            id="verified-external-links-heading"
            className="text-base font-semibold tracking-tight text-[#faf8f3]"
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
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#d6c7a9]/35 bg-[#161923] px-4 py-2 text-sm font-medium text-[#f3ead8] transition-colors hover:border-[#e6d7b9] hover:bg-[#1e2230] hover:text-white active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6d7b9]"
                >
                  <span>{link.label}</span>
                  <span aria-hidden="true">&#8599;</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-sm text-zinc-300">
        <p>
          {data.profile.name} &middot; {data.profile.role}
        </p>
        <Link
          href="/"
          className="whitespace-nowrap font-medium text-[#f3ead8] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6d7b9]"
        >
          Return to all projects
        </Link>
      </footer>
    </main>
  );
}
