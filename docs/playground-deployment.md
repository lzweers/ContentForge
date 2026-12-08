# ContentForge Playground — public development preview

Separate static Next.js application in `playground/`, using the actual Studio UI and document/renderer packages. Its entry point selects a browser-only transport before mounting Studio. No database, auth API, S3, gateway, server secrets or user data should be configured in Render. Full Studio stays unchanged in its server-backed mode. Never publish the Studio `.next` directory or your source tree as static files.

## Local and CI acceptance

1. Install from the existing repository lockfile (`npm ci --include=dev`), then `npm test`, `npm run typecheck`, `npm run lint`, `npm run typecheck:playground` and `npm run build:playground`.
2. The static output is `playground/out`. Test it over HTTP on loopback or HTTPS, not by opening `index.html` from disk. For example `python -m http.server 3003 --bind 127.0.0.1 --directory playground/out` then open `http://127.0.0.1:3003/`. No Docker required for this mode.
3. GitHub CI must pass both normal Production Smoke and static build, then `tests/playground-browser.py`. This checks the actual exported app with real IndexedDB and a fresh browser context; no API mocks. Locally it requires Python and Playwright 1.57.0 plus Chromium (`python -m pip install playwright==1.57.0`, `python -m playwright install chromium`).
4. Review `npm audit --omit=dev` and `npm audit`, resolve relevant findings before exposing the app. Review Git history for secrets; rotate any accidentally committed secrets. Do not publish private project data. The separate full Studio staging has its own acceptance gates and remains disabled.

## Render Static Site (free allowance)

- Create **Static Site**, not Web Service, from private GitHub repository `lzweers/ContentForge`, branch `main`. Grant Render access only to the required repository. Name `contentforge-playground` if available.
- Root Directory: leave empty (repository root). Build Command: `npm ci --include=dev && npm run build:playground`. Publish Directory: `playground/out`. `NODE_VERSION=24` and optionally `SKIP_INSTALL_DEPS=true` (the build command installs dependencies). No database, disk or other environment variables. No start command. Do not choose paid resources; review workspace allowance and billing settings, leave payment method absent if no charges accepted. Auto Deploy Off; manually deploy a CI-green commit. No rewrite to backend.
- Verify Render URL HTTPS, create and reopen a demo project after reload, open an independent private window to confirm no shared projects, upload a small test image, download ZIP and reset the demo. Check developer tools for unexpected requests and errors. Consider static response headers (nosniff, strict-origin-when-cross-origin, DENY or SAMEORIGIN frame policy) after confirming previews; no strict CSP claim.
- Publish the portfolio link only after these checks. Do not use real customer information or credentials. Static deployment is not full Studio or a multi-tenant production service.

## Browser limits

The local IndexedDB database `contentforge-playground-v1` stores a bounded transactional snapshot of projects, section libraries and optimized images. Up to 10 projects; 24 million serialized content characters; up to 100 images / 50 MB raw raster bytes. Browser quota may be lower. A reset deletes all sandbox data for this origin, after confirmation; editor layout preferences remain. Tabs of the same browser profile and origin share data and revision checks prevent stale project writes. Private windows or separate profiles have independent storage. Clearing site data, eviction or changing hosting origin can lose work. Export websites regularly; website ZIP is not a complete editable backup. No user login, server REST endpoints, cross-device sync, or cloud upload. External image URLs may cause requests to their providers; uploaded local files do not leave the browser. Snapshot reads/writes may be slower near the cap; production-scale storage and full editable backups are future work.
