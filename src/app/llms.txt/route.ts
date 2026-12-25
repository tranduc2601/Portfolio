import { portfolioData } from "@/content/portfolio.data";
import { renderLlmsTxt } from "@/lib/llms";

export function GET(): Response {
  const body = renderLlmsTxt(portfolioData);

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
