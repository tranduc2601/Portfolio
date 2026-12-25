import Link from "next/link";
import { OrbitalPortfolioView } from "@/components/orbital/OrbitalPortfolioView";
import { portfolioData } from "@/content/portfolio.data";
import { assertValidPortfolioData } from "@/content/portfolio.validator";

export default function HomePage() {
  const validatedData = assertValidPortfolioData(portfolioData);
  const { profile, projects } = validatedData;

  return (
    <>
      <OrbitalPortfolioView data={validatedData} />

      <aside
        aria-label="Portfolio summary and project directory"
        className="sr-only focus-within:not-sr-only focus-within:fixed focus-within:inset-x-4 focus-within:top-[calc(1rem+env(safe-area-inset-top,0px))] focus-within:z-50 focus-within:mx-auto focus-within:max-h-[85dvh] focus-within:max-w-3xl focus-within:overflow-y-auto focus-within:rounded-2xl focus-within:border focus-within:border-zinc-700 focus-within:bg-zinc-950 focus-within:p-6 focus-within:text-zinc-100 focus-within:shadow-2xl"
      >
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2 border-b border-zinc-800 pb-4">
            <p className="font-mono text-xs uppercase tracking-wider text-zinc-400">
              {profile.role}
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-white">
              {profile.name}
            </h2>
            <p className="text-sm text-zinc-200">{profile.headline}</p>
            <p className="text-sm text-zinc-400">{profile.summary}</p>
            <nav aria-label="Machine-readable endpoints" className="pt-1">
              <Link
                href="/llms.txt"
                className="font-mono text-xs text-zinc-200 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6d7b9]"
              >
                /llms.txt
              </Link>
            </nav>
          </div>

          <section aria-labelledby="sr-projects-heading" className="flex flex-col gap-4">
            <h3 id="sr-projects-heading" className="text-lg font-semibold text-white">
              Projects ({projects.length})
            </h3>
            <ul className="flex flex-col gap-4">
              {projects.map((project) => (
                <li
                  key={project.id}
                  className="rounded-lg border border-zinc-800 p-4"
                >
                  <article className="flex flex-col gap-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="text-base font-semibold text-white">
                        <Link
                          href={`/projects/${project.slug}`}
                          className="underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e6d7b9]"
                        >
                          {project.title}
                        </Link>
                      </h4>
                      <span className="font-mono text-xs text-zinc-400">
                        {project.role} · {project.year}
                      </span>
                    </div>
                    <p className="text-sm text-zinc-200">{project.tagline}</p>
                    <p className="text-xs text-zinc-400">
                      <strong>Architecture:</strong> {project.architectureSummary}
                    </p>
                    <p className="text-xs text-zinc-400">
                      <strong>Hardest Challenge:</strong> {project.hardestChallenge}
                    </p>
                    <ul
                      aria-label={`${project.title} tech stack`}
                      className="flex flex-wrap gap-1.5 pt-1"
                    >
                      {project.techStack.map((tech) => (
                        <li
                          key={tech}
                          className="rounded border border-zinc-700 px-2 py-0.5 font-mono text-xs text-zinc-300"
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
        </div>
      </aside>
    </>
  );
}
