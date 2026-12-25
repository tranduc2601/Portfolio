import type { MetadataRoute } from "next";
import { portfolioData } from "@/content/portfolio.data";
import { assertValidPortfolioData } from "@/content/portfolio.validator";
import { resolveSiteUrl } from "@/lib/structured-data";

export default function robots(): MetadataRoute.Robots {
  assertValidPortfolioData(portfolioData);
  const siteUrl = resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);

  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
