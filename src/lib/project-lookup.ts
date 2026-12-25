import { portfolioData } from "@/content/portfolio.data";
import type { ProjectMoon } from "@/content/portfolio.types";
import { assertValidPortfolioData } from "@/content/portfolio.validator";

export function findProjectBySlug(slug: string): ProjectMoon | undefined {
  const normalizedSlug = slug.trim();
  if (normalizedSlug.length === 0) {
    return undefined;
  }

  const data = assertValidPortfolioData(portfolioData);
  return data.projects.find((project) => project.slug === normalizedSlug);
}
