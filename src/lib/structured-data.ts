import type { PortfolioData, ProjectMoon } from "@/content/portfolio.types";
import { assertValidPortfolioData } from "@/content/portfolio.validator";

export const DEFAULT_SITE_URL = "https://example.com";

const ALLOWED_SITE_PROTOCOLS: ReadonlySet<string> = new Set([
  "https:",
  "http:",
]);

const BARE_HOSTNAME_PATTERN =
  /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+(?::\d{1,5})?(?:\/.*)?$/i;

const JSON_LD_ESCAPE_PATTERN = /[<>&\u2028\u2029]/g;

const JSON_LD_ESCAPE_MAP: Readonly<Record<string, string>> = {
  "<": "\\u003c",
  ">": "\\u003e",
  "&": "\\u0026",
  "\u2028": "\\u2028",
  "\u2029": "\\u2029",
};

export interface SchemaOrgPerson {
  readonly "@type": "Person";
  readonly "@id": string;
  readonly name: string;
  readonly jobTitle: string;
  readonly description: string;
  readonly url: string;
  readonly knowsAbout: readonly string[];
  readonly sameAs?: readonly string[];
  readonly email?: string;
}

export interface SchemaOrgSoftwareSourceCode {
  readonly "@type": "SoftwareSourceCode";
  readonly "@id": string;
  readonly identifier: string;
  readonly name: string;
  readonly description: string;
  readonly url: string;
  readonly author: { readonly "@id": string };
  readonly programmingLanguage: readonly string[];
  readonly datePublished: string;
  readonly codeRepository?: string;
  readonly sameAs?: readonly string[];
}

export interface PortfolioJsonLdGraph {
  readonly "@context": "https://schema.org";
  readonly "@graph": readonly [
    SchemaOrgPerson,
    ...SchemaOrgSoftwareSourceCode[],
  ];
}

function collectDefinedStrings(
  values: readonly (string | undefined)[]
): readonly string[] {
  return values
    .filter(
      (value): value is string =>
        typeof value === "string" && value.trim().length > 0
    )
    .map((value) => value.trim());
}

function normalizeSiteUrlCandidate(
  rawValue: string | undefined,
  options: { readonly allowBareHostname: boolean }
): string | null {
  if (typeof rawValue !== "string") {
    return null;
  }

  const trimmed = rawValue.trim();
  if (trimmed.length === 0) {
    return null;
  }

  let urlInput = trimmed;
  const hasHttpOrHttpsPrefix = /^https?:\/\//i.test(trimmed);

  if (!hasHttpOrHttpsPrefix && options.allowBareHostname) {
    if (
      /\s/.test(trimmed) ||
      trimmed.includes("@") ||
      !BARE_HOSTNAME_PATTERN.test(trimmed)
    ) {
      return null;
    }
    urlInput = `https://${trimmed}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(urlInput);
  } catch {
    return null;
  }

  if (!ALLOWED_SITE_PROTOCOLS.has(parsed.protocol)) {
    return null;
  }

  if (
    parsed.hostname.trim().length === 0 ||
    parsed.username.length > 0 ||
    parsed.password.length > 0
  ) {
    return null;
  }

  if (parsed.protocol === "http:") {
    return `https://${parsed.host}`;
  }

  return parsed.origin;
}

export function resolveSiteUrl(
  envValue?: string,
  env: Readonly<Record<string, string | undefined>> = process.env
): string {
  const primaryCandidate =
    envValue !== undefined ? envValue : env.NEXT_PUBLIC_SITE_URL;
  const vercelProductionCandidate =
    env.VERCEL_ENV === "production"
      ? env.VERCEL_PROJECT_PRODUCTION_URL
      : undefined;

  const candidates: ReadonlyArray<{
    readonly value: string | undefined;
    readonly allowBareHostname: boolean;
  }> = [
    { value: primaryCandidate, allowBareHostname: false },
    { value: vercelProductionCandidate, allowBareHostname: true },
    { value: env.VERCEL_URL, allowBareHostname: true },
  ];

  for (const candidate of candidates) {
    const normalized = normalizeSiteUrlCandidate(candidate.value, {
      allowBareHostname: candidate.allowBareHostname,
    });
    if (normalized !== null) {
      return normalized;
    }
  }

  return DEFAULT_SITE_URL;
}

function buildPersonNode(
  data: PortfolioData,
  normalizedSiteUrl: string
): SchemaOrgPerson {
  const { profile } = data;
  const sameAs = collectDefinedStrings([
    profile.links.github,
    profile.links.linkedin,
    profile.links.website,
  ]);
  const email = profile.links.email?.trim();

  return {
    "@type": "Person",
    "@id": `${normalizedSiteUrl}/#person`,
    name: profile.name,
    jobTitle: profile.role,
    description: profile.summary,
    url: `${normalizedSiteUrl}/`,
    knowsAbout: [...profile.coreSkills],
    ...(sameAs.length > 0 ? { sameAs } : {}),
    ...(email && email.length > 0 ? { email } : {}),
  };
}

function buildSoftwareNode(
  project: ProjectMoon,
  normalizedSiteUrl: string,
  personId: string
): SchemaOrgSoftwareSourceCode {
  const projectUrl = `${normalizedSiteUrl}/projects/${project.slug}`;
  const codeRepository = project.links.repo?.trim();
  const sameAs = collectDefinedStrings([
    project.links.live,
    project.links.caseStudy,
  ]);

  return {
    "@type": "SoftwareSourceCode",
    "@id": `${projectUrl}#software`,
    identifier: project.id,
    name: project.title,
    description: project.tagline,
    url: projectUrl,
    author: { "@id": personId },
    programmingLanguage: [...project.techStack],
    datePublished: String(project.year),
    ...(codeRepository && codeRepository.length > 0
      ? { codeRepository }
      : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function buildPortfolioJsonLd(
  data: PortfolioData,
  siteUrl?: string
): PortfolioJsonLdGraph {
  const validated = assertValidPortfolioData(data);
  const normalizedSiteUrl = resolveSiteUrl(siteUrl);
  const person = buildPersonNode(validated, normalizedSiteUrl);
  const projects = validated.projects.map((project) =>
    buildSoftwareNode(project, normalizedSiteUrl, person["@id"])
  );

  return {
    "@context": "https://schema.org",
    "@graph": [person, ...projects],
  };
}

export function serializeJsonLdSafe(payload: unknown): string {
  const serialized = JSON.stringify(payload);
  if (typeof serialized !== "string") {
    throw new TypeError("JSON-LD payload must be serializable to JSON");
  }

  return serialized.replace(
    JSON_LD_ESCAPE_PATTERN,
    (char) => JSON_LD_ESCAPE_MAP[char] ?? char
  );
}
