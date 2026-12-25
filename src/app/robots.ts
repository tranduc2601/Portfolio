import type { MetadataRoute } from "next";
import { portfolioData } from "@/content/portfolio.data";
import { assertValidPortfolioData } from "@/content/portfolio.validator";
import { resolveSiteUrl } from "@/lib/structured-data";

export default function robots(): MetadataRoute.Robots {
  assertValidPortfolioData(portfolioData);

  if (process.env.VERCEL_ENV === "preview") {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  const siteUrl = resolveSiteUrl();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
