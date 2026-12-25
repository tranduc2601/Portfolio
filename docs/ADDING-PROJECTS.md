# Adding Projects

Portfolio projects are stored as individual JSON files under `src/content/projects/` and registered in `src/content/projects/index.ts`. Because the portfolio uses a Single Source of Truth (SSOT), registering a project automatically propagates it to the orbital 3D scene, the home page, `/projects/[slug]`, `/llms.txt`, `/sitemap.xml`, and JSON-LD structured data.

## Step 1: Create a Project JSON File

Add a new JSON file inside `src/content/projects/` using a zero-padded numeric prefix so lexicographical sorting preserves your intended order:

```text
src/content/projects/04-my-project.json
```

### Minimal Valid JSON Template

Omit the `orbit` object so **Auto-Orbit** (`src/content/project-loader.ts`) computes orbital radius, speed, inclination, and starting angle automatically from the project's sorted index and total project count.

```json
{
  "id": "moon-my-project",
  "slug": "my-project",
  "title": "My Project",
  "tagline": "Concise one-line summary of what the project does.",
  "role": "Fullstack Engineer",
  "year": 2026,
  "techStack": [
    "TypeScript",
    "Next.js"
  ],
  "architectureSummary": "High-level overview of the system design and key components.",
  "hardestChallenge": "The trickiest engineering constraint solved and how it was addressed.",
  "metrics": [],
  "links": {
    "repo": "https://github.com/your-handle/my-project"
  }
}
```

### Field Rules (`src/content/portfolio.types.ts` & `src/content/project-loader.ts`)

| Field | Required | Validation Rule |
| --- | --- | --- |
| `id` | Yes | Unique, non-empty string (e.g., `"moon-my-project"`) |
| `slug` | Yes | Unique lowercase kebab-case (`^[a-z0-9]+(?:-[a-z0-9]+)*$`); determines `/projects/[slug]` |
| `title` | Yes | Non-empty string |
| `tagline` | Yes | Non-empty string |
| `role` | Yes | Non-empty string |
| `year` | Yes | Integer (e.g., `2026`) |
| `techStack` | Yes | Non-empty array of non-empty strings |
| `architectureSummary` | Yes | Non-empty string |
| `hardestChallenge` | Yes | Non-empty string |
| `metrics` | Yes | Array of non-empty strings (`[]` is valid) |
| `links` | No | Plain object with optional `repo`, `live`, `caseStudy`; all provided URLs must use `https:` |
| `orbit` | No | Omit to use Auto-Orbit defaults (see below) |

### How Auto-Orbit Works

When `orbit` is omitted, `loadProjectsFromJsonMap()` sorts registered keys lexicographically and assigns each project at `index` (out of `total`) deterministic orbital values:

- `radius`: `6.5 + index * 3`
- `speed`: `max(0.08, 0.28 - index * 0.04)`
- `inclinationDeg`: alternates sign (`+` on even index, `-` on odd index) with magnitude `8 + (index % 3) * 4`
- `initialAngleDeg`: `((index % total) * 360) / total`

If you ever need custom placement for a specific moon, you can add a partial or full `orbit` object (`radius > 0`, finite numbers for `speed`, `inclinationDeg`, and `initialAngleDeg`); any omitted sub-fields still fall back to Auto-Orbit defaults.

## Step 2: Register the Project in `src/content/projects/index.ts`

Import your new JSON file and add an entry to `REGISTERED_PROJECT_JSON_MAP`:

```ts
import type { ProjectMoon } from "@/content/portfolio.types";
import { loadProjectsFromJsonMap } from "@/content/project-loader";
import polyglotProject from "./01-polyglot.json";
import elmsProject from "./02-elms.json";
import portfolioCoreProject from "./03-portfolio-core.json";
import myProject from "./04-my-project.json";

const REGISTERED_PROJECT_JSON_MAP: Readonly<Record<string, string>> = {
  "01-polyglot.json": JSON.stringify(polyglotProject),
  "02-elms.json": JSON.stringify(elmsProject),
  "03-portfolio-core.json": JSON.stringify(portfolioCoreProject),
  "04-my-project.json": JSON.stringify(myProject),
};

export function loadRegisteredProjects(): readonly ProjectMoon[] {
  return loadProjectsFromJsonMap(REGISTERED_PROJECT_JSON_MAP);
}
```

## Step 3: Verify Locally (Windows PowerShell)

From `repo/`, run tests and linting to confirm schema validation, unique IDs/slugs, and route generation pass:

```powershell
npm.cmd run test
npm.cmd run lint
```
