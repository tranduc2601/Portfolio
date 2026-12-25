export interface OrbitConfig {
  readonly radius: number;
  readonly speed: number;
  readonly inclinationDeg: number;
  readonly initialAngleDeg: number;
}

export interface ProjectLinks {
  readonly repo?: string;
  readonly live?: string;
  readonly caseStudy?: string;
}

export interface ProjectMoon {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly tagline: string;
  readonly role: string;
  readonly year: number;
  readonly orbit: OrbitConfig;
  readonly techStack: readonly string[];
  readonly architectureSummary: string;
  readonly hardestChallenge: string;
  readonly metrics: readonly string[];
  readonly links: ProjectLinks;
}

export interface ProfileLinks {
  readonly github?: string;
  readonly linkedin?: string;
  readonly website?: string;
  readonly email?: string;
}

export interface Profile {
  readonly name: string;
  readonly role: string;
  readonly headline: string;
  readonly summary: string;
  readonly location: string;
  readonly coreSkills: readonly string[];
  readonly links: ProfileLinks;
}

export interface PortfolioData {
  readonly profile: Profile;
  readonly projects: readonly ProjectMoon[];
}

export interface ValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
}
