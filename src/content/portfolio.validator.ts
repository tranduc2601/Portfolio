import type {
  PortfolioData,
  ProfileLinks,
  ProjectLinks,
  ProjectMoon,
  ValidationResult,
} from "./portfolio.types";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HTTPS_ONLY_PROTOCOLS: ReadonlySet<string> = new Set(["https:"]);
const MAILTO_ONLY_PROTOCOLS: ReadonlySet<string> = new Set(["mailto:"]);

function isNonEmptyString(value: string): boolean {
  return typeof value === "string" && value.trim().length > 0;
}

function validateLinkUrl(
  value: string | undefined,
  fieldPath: string,
  allowedProtocols: ReadonlySet<string>
): string | null {
  if (value === undefined) {
    return null;
  }

  if (!isNonEmptyString(value)) {
    return `${fieldPath} must be a non-empty URL string when provided`;
  }

  let parsed: URL;
  try {
    parsed = new URL(value.trim());
  } catch {
    return `${fieldPath} must be a valid URL (received "${value}")`;
  }

  if (!allowedProtocols.has(parsed.protocol)) {
    return `${fieldPath} uses disallowed protocol "${parsed.protocol}" (allowed: ${Array.from(allowedProtocols).join(", ")})`;
  }

  if (parsed.protocol === "https:" && parsed.hostname.trim().length === 0) {
    return `${fieldPath} must include a non-empty hostname`;
  }

  if (
    parsed.protocol === "mailto:" &&
    (!parsed.pathname.includes("@") || parsed.pathname.trim().length < 3)
  ) {
    return `${fieldPath} must contain a valid mailto: address`;
  }

  return null;
}

function validateProfileLinks(links: ProfileLinks): readonly string[] {
  const candidates: readonly (string | null)[] = [
    validateLinkUrl(links.github, "profile.links.github", HTTPS_ONLY_PROTOCOLS),
    validateLinkUrl(
      links.linkedin,
      "profile.links.linkedin",
      HTTPS_ONLY_PROTOCOLS
    ),
    validateLinkUrl(
      links.website,
      "profile.links.website",
      HTTPS_ONLY_PROTOCOLS
    ),
    validateLinkUrl(links.email, "profile.links.email", MAILTO_ONLY_PROTOCOLS),
  ];

  return candidates.filter((error): error is string => error !== null);
}

function validateProjectLinks(
  links: ProjectLinks,
  prefix: string
): readonly string[] {
  const candidates: readonly (string | null)[] = [
    validateLinkUrl(links.repo, `${prefix}.links.repo`, HTTPS_ONLY_PROTOCOLS),
    validateLinkUrl(links.live, `${prefix}.links.live`, HTTPS_ONLY_PROTOCOLS),
    validateLinkUrl(
      links.caseStudy,
      `${prefix}.links.caseStudy`,
      HTTPS_ONLY_PROTOCOLS
    ),
  ];

  return candidates.filter((error): error is string => error !== null);
}

function validateProject(
  project: ProjectMoon,
  index: number,
  seenIds: ReadonlySet<string>,
  seenSlugs: ReadonlySet<string>
): readonly string[] {
  const prefix = `projects[${index}]`;
  const errors: string[] = [];

  if (!isNonEmptyString(project.id)) {
    errors.push(`${prefix}.id must be a non-empty string`);
  } else if (seenIds.has(project.id)) {
    errors.push(`${prefix}.id duplicate id "${project.id}"`);
  }

  if (!isNonEmptyString(project.slug)) {
    errors.push(`${prefix}.slug must be a non-empty string`);
  } else {
    if (!SLUG_PATTERN.test(project.slug)) {
      errors.push(
        `${prefix}.slug "${project.slug}" must be lowercase kebab-case`
      );
    }
    if (seenSlugs.has(project.slug)) {
      errors.push(`${prefix}.slug duplicate slug "${project.slug}"`);
    }
  }

  if (!isNonEmptyString(project.title)) {
    errors.push(`${prefix}.title must be a non-empty string`);
  }

  if (!Number.isFinite(project.orbit.radius) || project.orbit.radius <= 0) {
    errors.push(
      `${prefix}.orbit.radius must be a finite number > 0 (received ${String(project.orbit.radius)})`
    );
  }

  if (!Number.isFinite(project.orbit.speed)) {
    errors.push(`${prefix}.orbit.speed must be a finite number`);
  }

  if (!Number.isFinite(project.orbit.inclinationDeg)) {
    errors.push(`${prefix}.orbit.inclinationDeg must be a finite number`);
  }

  if (!Number.isFinite(project.orbit.initialAngleDeg)) {
    errors.push(`${prefix}.orbit.initialAngleDeg must be a finite number`);
  }

  if (!Number.isInteger(project.year)) {
    errors.push(`${prefix}.year must be an integer`);
  }

  if (
    project.techStack.length === 0 ||
    project.techStack.some((item) => !isNonEmptyString(item))
  ) {
    errors.push(`${prefix}.techStack must contain non-empty strings`);
  }

  errors.push(...validateProjectLinks(project.links, prefix));

  return errors;
}

export function validatePortfolioData(data: PortfolioData): ValidationResult {
  const errors: string[] = [];

  if (!isNonEmptyString(data.profile.name)) {
    errors.push("profile.name must be a non-empty string");
  }

  if (!isNonEmptyString(data.profile.role)) {
    errors.push("profile.role must be a non-empty string");
  }

  if (!isNonEmptyString(data.profile.headline)) {
    errors.push("profile.headline must be a non-empty string");
  }

  if (!isNonEmptyString(data.profile.summary)) {
    errors.push("profile.summary must be a non-empty string");
  }

  errors.push(...validateProfileLinks(data.profile.links));

  if (data.projects.length === 0) {
    errors.push("projects must contain at least one project");
  }

  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();

  for (let index = 0; index < data.projects.length; index += 1) {
    const project = data.projects[index];
    const projectErrors = validateProject(project, index, seenIds, seenSlugs);
    errors.push(...projectErrors);

    if (isNonEmptyString(project.id)) {
      seenIds.add(project.id);
    }
    if (isNonEmptyString(project.slug)) {
      seenSlugs.add(project.slug);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function assertValidPortfolioData(data: PortfolioData): PortfolioData {
  const result = validatePortfolioData(data);
  if (!result.valid) {
    throw new Error(
      `Invalid portfolio SSOT data:\n- ${result.errors.join("\n- ")}`
    );
  }
  return data;
}
