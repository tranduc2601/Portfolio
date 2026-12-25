import type {
  OrbitConfig,
  ProjectLinks,
  ProjectMoon,
} from "./portfolio.types";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HTTPS_ONLY_PROTOCOLS: ReadonlySet<string> = new Set(["https:"]);

const DEFAULT_BASE_RADIUS = 6.5;
const DEFAULT_RADIUS_STEP = 3;
const DEFAULT_BASE_SPEED = 0.28;
const DEFAULT_SPEED_DECAY = 0.04;
const MIN_ORBIT_SPEED = 0.08;
const DEFAULT_INCLINATION_BASE_DEG = 8;
const DEFAULT_INCLINATION_STEP_DEG = 4;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function computeDefaultOrbitConfig(index: number, total: number): OrbitConfig {
  const safeTotal = Number.isInteger(total) && total > 0 ? total : 1;
  const safeIndex = Number.isInteger(index) && index >= 0 ? index : 0;

  const radius = Number(
    (DEFAULT_BASE_RADIUS + safeIndex * DEFAULT_RADIUS_STEP).toFixed(4)
  );
  const speed = Number(
    Math.max(
      MIN_ORBIT_SPEED,
      DEFAULT_BASE_SPEED - safeIndex * DEFAULT_SPEED_DECAY
    ).toFixed(4)
  );
  const sign = safeIndex % 2 === 0 ? 1 : -1;
  const inclinationDeg =
    sign *
    (DEFAULT_INCLINATION_BASE_DEG +
      (safeIndex % 3) * DEFAULT_INCLINATION_STEP_DEG);
  const initialAngleDeg = Number(
    (((safeIndex % safeTotal) * 360) / safeTotal).toFixed(4)
  );

  return {
    radius,
    speed,
    inclinationDeg,
    initialAngleDeg,
  };
}

function parseRequiredString(
  record: Record<string, unknown>,
  field: string,
  errors: string[]
): string {
  const value = record[field];
  if (!isNonEmptyString(value)) {
    errors.push(`${field} must be a non-empty string`);
    return "";
  }
  return value.trim();
}

function parseStringArray(
  record: Record<string, unknown>,
  field: string,
  requireNonEmpty: boolean,
  errors: string[]
): readonly string[] {
  const value = record[field];
  if (!Array.isArray(value)) {
    errors.push(`${field} must be an array of non-empty strings`);
    return [];
  }
  if (requireNonEmpty && value.length === 0) {
    errors.push(`${field} must contain at least one non-empty string`);
    return [];
  }
  if (value.some((item) => !isNonEmptyString(item))) {
    errors.push(`${field} must contain non-empty strings`);
    return [];
  }
  return value.map((item: string) => item.trim());
}

function validateHttpsLink(
  value: unknown,
  fieldPath: string,
  errors: string[]
): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (!isNonEmptyString(value)) {
    errors.push(`${fieldPath} must be a non-empty URL string when provided`);
    return undefined;
  }

  const trimmed = value.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    errors.push(`${fieldPath} must be a valid URL (received "${value}")`);
    return undefined;
  }

  if (!HTTPS_ONLY_PROTOCOLS.has(parsed.protocol)) {
    errors.push(
      `${fieldPath} uses disallowed protocol "${parsed.protocol}" (allowed: https:)`
    );
    return undefined;
  }

  if (parsed.hostname.trim().length === 0) {
    errors.push(`${fieldPath} must include a non-empty hostname`);
    return undefined;
  }

  return trimmed;
}

function parseOrbitNumber(
  rawValue: unknown,
  fallback: number,
  fieldPath: string,
  mustBePositive: boolean,
  errors: string[]
): number {
  if (rawValue === undefined) {
    return fallback;
  }
  const isValidNumber =
    typeof rawValue === "number" &&
    Number.isFinite(rawValue) &&
    (!mustBePositive || rawValue > 0);
  if (!isValidNumber) {
    const constraint = mustBePositive
      ? `a finite number > 0 (received ${String(rawValue)})`
      : "a finite number";
    errors.push(`${fieldPath} must be ${constraint}`);
    return fallback;
  }
  return rawValue;
}

function parseOrbitConfig(
  rawOrbit: unknown,
  index: number,
  total: number,
  errors: string[]
): OrbitConfig {
  const defaults = computeDefaultOrbitConfig(index, total);

  if (rawOrbit === undefined) {
    return defaults;
  }

  if (!isRecord(rawOrbit)) {
    errors.push("orbit must be a plain object when provided");
    return defaults;
  }

  return {
    radius: parseOrbitNumber(
      rawOrbit.radius,
      defaults.radius,
      "orbit.radius",
      true,
      errors
    ),
    speed: parseOrbitNumber(
      rawOrbit.speed,
      defaults.speed,
      "orbit.speed",
      false,
      errors
    ),
    inclinationDeg: parseOrbitNumber(
      rawOrbit.inclinationDeg,
      defaults.inclinationDeg,
      "orbit.inclinationDeg",
      false,
      errors
    ),
    initialAngleDeg: parseOrbitNumber(
      rawOrbit.initialAngleDeg,
      defaults.initialAngleDeg,
      "orbit.initialAngleDeg",
      false,
      errors
    ),
  };
}

function parseProjectLinks(
  rawLinks: unknown,
  errors: string[]
): ProjectLinks {
  if (rawLinks === undefined) {
    return {};
  }

  if (!isRecord(rawLinks)) {
    errors.push("links must be a plain object when provided");
    return {};
  }

  const repo = validateHttpsLink(rawLinks.repo, "links.repo", errors);
  const live = validateHttpsLink(rawLinks.live, "links.live", errors);
  const caseStudy = validateHttpsLink(
    rawLinks.caseStudy,
    "links.caseStudy",
    errors
  );

  return {
    ...(repo !== undefined ? { repo } : {}),
    ...(live !== undefined ? { live } : {}),
    ...(caseStudy !== undefined ? { caseStudy } : {}),
  };
}

export function parseProjectMoonJson(
  rawJson: string,
  index: number,
  total: number
): ProjectMoon {
  if (typeof rawJson !== "string") {
    throw new Error("Invalid JSON: rawJson must be a string");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Invalid JSON: ${message}`);
  }

  if (!isRecord(parsed)) {
    throw new Error("Invalid project JSON: root value must be a JSON object");
  }

  const errors: string[] = [];

  const id = parseRequiredString(parsed, "id", errors);
  const slug = parseRequiredString(parsed, "slug", errors);
  if (slug.length > 0 && !SLUG_PATTERN.test(slug)) {
    errors.push(`slug "${slug}" must be lowercase kebab-case`);
  }

  const title = parseRequiredString(parsed, "title", errors);
  const tagline = parseRequiredString(parsed, "tagline", errors);
  const role = parseRequiredString(parsed, "role", errors);

  const rawYear = parsed.year;
  let year = 0;
  if (typeof rawYear === "number" && Number.isInteger(rawYear)) {
    year = rawYear;
  } else {
    errors.push("year must be an integer");
  }

  const techStack = parseStringArray(parsed, "techStack", true, errors);
  const architectureSummary = parseRequiredString(
    parsed,
    "architectureSummary",
    errors
  );
  const hardestChallenge = parseRequiredString(
    parsed,
    "hardestChallenge",
    errors
  );
  const metrics = parseStringArray(parsed, "metrics", false, errors);
  const orbit = parseOrbitConfig(parsed.orbit, index, total, errors);
  const links = parseProjectLinks(parsed.links, errors);

  if (errors.length > 0) {
    throw new Error(`Invalid project moon JSON:\n- ${errors.join("\n- ")}`);
  }

  return {
    id,
    slug,
    title,
    tagline,
    role,
    year,
    orbit,
    techStack,
    architectureSummary,
    hardestChallenge,
    metrics,
    links,
  };
}

export function loadProjectsFromJsonMap(
  jsonMap: Readonly<Record<string, string>>
): readonly ProjectMoon[] {
  const keys = Object.keys(jsonMap).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  if (keys.length === 0) {
    return [];
  }

  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();
  const projects: ProjectMoon[] = [];

  for (let index = 0; index < keys.length; index += 1) {
    const key = keys[index];
    let moon: ProjectMoon;

    try {
      moon = parseProjectMoonJson(jsonMap[key], index, keys.length);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to load project "${key}": ${message}`);
    }

    if (seenIds.has(moon.id)) {
      throw new Error(
        `Failed to load project "${key}": duplicate id "${moon.id}"`
      );
    }
    if (seenSlugs.has(moon.slug)) {
      throw new Error(
        `Failed to load project "${key}": duplicate slug "${moon.slug}"`
      );
    }

    seenIds.add(moon.id);
    seenSlugs.add(moon.slug);
    projects.push(moon);
  }

  return projects;
}
