import { NextResponse, type NextRequest } from "next/server";
import { portfolioData } from "@/content/portfolio.data";

const VALID_PROJECT_SLUGS: ReadonlySet<string> = new Set(
  portfolioData.projects.map((project) => project.slug)
);

const PROJECTS_PREFIX = "/projects/";

function extractSingleProjectSlug(pathname: string): string | null {
  if (!pathname.startsWith(PROJECTS_PREFIX)) {
    return null;
  }

  const remainder = pathname.slice(PROJECTS_PREFIX.length);
  const normalized = remainder.endsWith("/")
    ? remainder.slice(0, -1)
    : remainder;

  if (normalized.length === 0 || normalized.includes("/")) {
    return null;
  }

  try {
    return decodeURIComponent(normalized);
  } catch {
    return null;
  }
}

export function proxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  if (pathname !== "/projects" && !pathname.startsWith(PROJECTS_PREFIX)) {
    return NextResponse.next();
  }

  const slug = extractSingleProjectSlug(pathname);
  if (slug !== null && VALID_PROJECT_SLUGS.has(slug)) {
    return NextResponse.next();
  }

  return new NextResponse("Not Found", {
    status: 404,
    headers: {
      "content-type": "text/plain; charset=utf-8",
    },
  });
}

export const config = {
  matcher: ["/projects/:slug*"],
};
