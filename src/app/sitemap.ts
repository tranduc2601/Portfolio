import type { MetadataRoute } from "next";
import { portfolioData } from "@/content/portfolio.data";
import { assertValidPortfolioData } from "@/content/portfolio.validator";
import { resolveSiteUrl } from "@/lib/structured-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const validated = assertValidPortfolioData(portfolioData);
  const siteUrl = resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/llms.txt`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  const projectEntries: MetadataRoute.Sitemap = validated.projects.map(
    (project) => ({
      url: `${siteUrl}/projects/${project.slug}`,
      changeFrequency: "monthly",
      priority: 0.8,
    })
  );

  return [...staticEntries, ...projectEntries];
}
