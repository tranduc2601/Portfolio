# Vercel Deployment Runbook (Hobby Tier)

This runbook documents the production deployment, environment configuration, post-deploy verification, and GitHub branch protection setup for the Portfolio Next.js application on Vercel Hobby.

---

## 1. Vercel Hobby Project Import

1. Sign in to [Vercel](https://vercel.com) (Hobby plan) and click **Add New… -> Project**.
2. Connect your GitHub account/organization and select the portfolio repository.
3. Configure **Build and Output Settings** during import (or later under **Settings -> General / Build and Deployment**):
   - **Framework Preset:** `Next.js`
   - **Root Directory:** `.` (set to the repository root containing `package.json` and `next.config.ts`).
   - **Node.js Version:** `24.x` (matches `node-version: 24` in `.github/workflows/ci.yml`).
   - **Install Command:** `npm ci` (or Vercel default).
   - **Build Command:** `npm run build` (Vercel default for Next.js).
4. Before triggering or finalizing Production, configure the Environment Variables in Sections 2 and 3.
5. Click **Deploy** to run the initial build and verify the deployment succeeds.

---

## 2. System Environment Variables Toggle

In **Project Settings -> Environment Variables**, confirm that **Automatically expose System Environment Variables** is **enabled** (toggled **ON**).

This application relies on Vercel's injected system variables in two places:

- `src/app/robots.ts` checks `process.env.VERCEL_ENV === "preview"` to block indexing on Preview deployments.
- `src/lib/structured-data.ts` (`resolveSiteUrl()`) reads `VERCEL_ENV`, `VERCEL_PROJECT_PRODUCTION_URL`, and `VERCEL_URL` as fallbacks when resolving the canonical origin for JSON-LD, `robots.txt`, and `sitemap.xml`.

If this toggle is turned off, `VERCEL_ENV` will be `undefined` on Preview deployments, causing Preview builds to serve an `Allow: /` `robots.txt` instead of `Disallow: /`.

---

## 3. Production `NEXT_PUBLIC_SITE_URL` Configuration

Add `NEXT_PUBLIC_SITE_URL` in **Project Settings -> Environment Variables**:

| Key | Value | Environments |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://<your-production-domain>` (e.g., `https://your-portfolio.vercel.app` or `https://yourdomain.com`) | **Production** only |

### Rules and Fallback Precedence (`src/lib/structured-data.ts`)

`resolveSiteUrl()` evaluates candidates in strict order:

1. `NEXT_PUBLIC_SITE_URL` — **Must include an explicit `https://` scheme** (`allowBareHostname: false`). Bare hostnames (such as `yourdomain.com`) are rejected and skipped. Any `http://` value is upgraded to `https://`, and only the normalized origin (no trailing slash or path) is returned.
2. `VERCEL_PROJECT_PRODUCTION_URL` — Used only when `VERCEL_ENV === "production"` (`allowBareHostname: true`, automatically prefixed with `https://`).
3. `VERCEL_URL` — Deployment-specific fallback (`allowBareHostname: true`, automatically prefixed with `https://`).
4. `DEFAULT_SITE_URL` — Final fallback (`https://example.com`).

> **Scope note:** Keep `NEXT_PUBLIC_SITE_URL` scoped to **Production** only. Leaving it unset in **Preview** lets Preview deployments resolve their own `VERCEL_URL` origin instead of pointing canonical metadata at production. After adding or changing `NEXT_PUBLIC_SITE_URL`, trigger a fresh Production redeploy so static/cached routes pick up the value.

---

## 4. Preview `robots.txt` Noindex Behavior

`src/app/robots.ts` enforces environment-aware crawl rules:

- **Preview (`VERCEL_ENV === "preview"`):**
  ```text
  User-Agent: *
  Disallow: /
  ```
  No `Sitemap:` directive is emitted. Search engines are instructed not to crawl or index Preview URLs.

- **Production (and non-preview builds):**
  ```text
  User-Agent: *
  Allow: /
  Sitemap: https://<resolved-site-url>/sitemap.xml
  ```

### Quick Preview Verification (Windows PowerShell)

```powershell
$PreviewUrl = "https://<your-preview-deployment>.vercel.app"
curl.exe -sS "$PreviewUrl/robots.txt"
```

Expected output contains `Disallow: /` and omits `Sitemap:`.

---

## 5. Post-Deploy Verification Script (Windows PowerShell + `curl.exe`)

Run the following script from Windows PowerShell after every Production deployment. It uses native `curl.exe` (not PowerShell's `Invoke-WebRequest` alias) to verify:

- **HTTP `200`** on `/`, `/llms.txt`, `/robots.txt`, `/sitemap.xml`, and `/projects/polyglot`
- **Hard HTTP `404`** on `/projects/non-existent-slug` (enforced by `src/proxy.ts`, which returns `404 Not Found` with `text/plain; charset=utf-8` for unknown `/projects/:slug*` paths)
- **Required security headers** on `/`:
  - `Strict-Transport-Security` (HSTS, injected by Vercel on HTTPS)
  - `Content-Security-Policy` (defined in `next.config.ts`)
  - `X-Frame-Options: DENY` (defined in `next.config.ts`)

```powershell
param(
  [Parameter(Mandatory = $true)]
  [string]$BaseUrl
)

$BaseUrl = $BaseUrl.TrimEnd("/")
$Failures = 0

function Test-Status {
  param(
    [string]$Path,
    [int]$ExpectedStatus
  )
  $url = "$BaseUrl$Path"
  $code = & curl.exe -sS -o NUL -w "%{http_code}" $url
  if ([int]$code -eq $ExpectedStatus) {
    Write-Host "[PASS] $Path -> HTTP $code" -ForegroundColor Green
  } else {
    Write-Host "[FAIL] $Path -> HTTP $code (expected $ExpectedStatus)" -ForegroundColor Red
    $script:Failures++
  }
}

# 1. Expected 200 routes
$routes200 = @(
  "/",
  "/llms.txt",
  "/robots.txt",
  "/sitemap.xml",
  "/projects/polyglot"
)

foreach ($route in $routes200) {
  Test-Status -Path $route -ExpectedStatus 200
}

# 2. Expected hard 404 route (src/proxy.ts)
Test-Status -Path "/projects/non-existent-slug" -ExpectedStatus 404

# 3. Required security headers on /
$rawHeaders = (& curl.exe -sS -D - -o NUL "$BaseUrl/") -join "`n"

$headerChecks = @(
  @{ Name = "Strict-Transport-Security"; Pattern = "(?im)^strict-transport-security:\s*.+" },
  @{ Name = "Content-Security-Policy";   Pattern = "(?im)^content-security-policy:\s*default-src 'self'" },
  @{ Name = "X-Frame-Options";           Pattern = "(?im)^x-frame-options:\s*DENY\b" }
)

foreach ($check in $headerChecks) {
  if ($rawHeaders -match $check.Pattern) {
    Write-Host "[PASS] Header present: $($check.Name)" -ForegroundColor Green
  } else {
    Write-Host "[FAIL] Missing or unexpected header: $($check.Name)" -ForegroundColor Red
    $script:Failures++
  }
}

if ($Failures -gt 0) {
  Write-Error "Post-deploy verification failed with $Failures error(s)."
  exit 1
}

Write-Host "All post-deploy checks passed for $BaseUrl." -ForegroundColor Cyan
exit 0
```

### Usage

Save the block above or run inline by setting `$BaseUrl = "https://<your-production-domain>"` (without the `param` block) and executing in PowerShell.

Additional headers configured in `next.config.ts` on `/:path*` that can also be inspected via `curl.exe -sS -I "$BaseUrl/"`:
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`

---

## 6. GitHub `main` Branch Protection (`CI / verify`)

Configure branch protection so that no change reaches `main` (and therefore Production on Vercel) without passing the GitHub Actions workflow defined in `.github/workflows/ci.yml` (`name: CI`, job `verify`: `npm ci`, `npx tsc --noEmit`, `npm run lint`, `npm run test`, `npm run build`).

1. Open the repository on GitHub and go to **Settings -> Branches**.
2. Under **Branch protection rules**, click **Add classic branch protection rule** (or configure an equivalent **Ruleset** under **Settings -> Rules -> Rulesets** targeting `main`).
3. Set **Branch name pattern** to `main`.
4. Enable **Require a pull request before merging** (recommended: dismiss stale approvals when new commits are pushed).
5. Enable **Require status checks to pass before merging**:
   - Enable **Require branches to be up to date before merging**.
   - In the status checks search box, search for and select **`CI / verify`**.
   - *(Note: GitHub only lists `CI / verify` after `.github/workflows/ci.yml` has executed at least once on a push or pull request.)*
6. Enable **Do not allow bypassing the above settings** (recommended for single-maintainer discipline) and keep force-pushes and branch deletion disabled.
7. Click **Create** / **Save changes**.
