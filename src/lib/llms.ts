import type {
  PortfolioData,
  ProfileLinks,
  ProjectLinks,
  ProjectMoon,
} from "@/content/portfolio.types";
import { assertValidPortfolioData } from "@/content/portfolio.validator";

function formatLinkEntries(
  links: ProfileLinks | ProjectLinks
): readonly string[] {
  return Object.entries(links)
    .filter((entry): entry is [string, string] =>
      typeof entry[1] === "string" && entry[1].trim().length > 0
    )
    .map(([label, url]) => `- ${label}: ${url}`);
}

function renderProjectSection(project: ProjectMoon): string {
  const lines: string[] = [
    `### ${project.title} (${project.year})`,
    `- ID: ${project.id}`,
    `- Slug: ${project.slug}`,
    `- Role: ${project.role}`,
    `- Tagline: ${project.tagline}`,
    `- Tech Stack: ${project.techStack.join(", ")}`,
    `- Architecture: ${project.architectureSummary}`,
    `- Hardest Challenge: ${project.hardestChallenge}`,
    `- Orbit: radius=${project.orbit.radius}, speed=${project.orbit.speed}, inclinationDeg=${project.orbit.inclinationDeg}, initialAngleDeg=${project.orbit.initialAngleDeg}`,
  ];

  if (project.metrics.length > 0) {
    lines.push("- Metrics:");
    for (const metric of project.metrics) {
      lines.push(`  - ${metric}`);
    }
  }

  const linkLines = formatLinkEntries(project.links);
  if (linkLines.length > 0) {
    lines.push("- Links:");
    for (const linkLine of linkLines) {
      lines.push(`  ${linkLine}`);
    }
  }

  return lines.join("\n");
}

export function renderLlmsTxt(data: PortfolioData): string {
  const validated = assertValidPortfolioData(data);
  const { profile, projects } = validated;

  const sections: string[] = [
    `# ${profile.name}`,
    "",
    `> ${profile.role} — ${profile.headline}`,
    "",
    "## Profile",
    `- Location: ${profile.location}`,
    `- Summary: ${profile.summary}`,
    `- Core Skills: ${profile.coreSkills.join(", ")}`,
  ];

  const profileLinks = formatLinkEntries(profile.links);
  if (profileLinks.length > 0) {
    sections.push("", "## Links", ...profileLinks);
  }

  sections.push("", "## Projects");
  for (const project of projects) {
    sections.push("", renderProjectSection(project));
  }

  return `${sections.join("\n")}\n`;
}
