import Link from "next/link";
import { portfolioData } from "@/content/portfolio.data";
import { assertValidPortfolioData } from "@/content/portfolio.validator";

export default function HomePage() {
  const { profile, projects } = assertValidPortfolioData(portfolioData);

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-6 py-12 font-sans">
      <header className="flex flex-col gap-3 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <p className="text-sm font-mono uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
          {profile.role}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">
          {profile.name}
        </h1>
        <p className="text-base text-zinc-700 dark:text-zinc-300">
          {profile.headline}
        </p>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {profile.summary}
        </p>
        <nav aria-label="Machine-readable endpoints" className="pt-2">
          <Link
            href="/llms.txt"
            className="text-sm font-mono underline underline-offset-4"
          >
            /llms.txt
          </Link>
        </nav>
      </header>

      <section aria-labelledby="projects-heading" className="flex flex-col gap-6">
        <h2 id="projects-heading" className="text-xl font-semibold">
          Projects ({projects.length})
        </h2>
        <ul className="flex flex-col gap-6">
          {projects.map((project) => (
            <li
              key={project.id}
              className="rounded-md border border-zinc-200 p-5 dark:border-zinc-800"
            >
              <article className="flex flex-col gap-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-lg font-semibold">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="underline decoration-zinc-400 underline-offset-4 hover:decoration-current"
                    >
                      {project.title}
                    </Link>
                  </h3>
                  <span className="text-sm font-mono text-zinc-600 dark:text-zinc-400">
                    {project.role} · {project.year}
                  </span>
                </div>
                <p className="text-sm text-zinc-700 dark:text-zinc-300">
                  {project.tagline}
                </p>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  <strong>Architecture:</strong> {project.architectureSummary}
                </p>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  <strong>Hardest Challenge:</strong> {project.hardestChallenge}
                </p>
                <ul
                  aria-label={`${project.title} tech stack`}
                  className="flex flex-wrap gap-2 pt-1"
                >
                  {project.techStack.map((tech) => (
                    <li
                      key={tech}
                      className="rounded border border-zinc-300 px-2 py-0.5 text-xs font-mono dark:border-zinc-700"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              </article>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
