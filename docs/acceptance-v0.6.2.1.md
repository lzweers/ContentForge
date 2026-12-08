# v0.6.2.1 — Deployment I: Protected Staging Preparation

**Status: local release only. No Render service, cloud database or bucket has been provisioned; approval remains NO.** This package prepares the actual deployment and automates additional acceptance; it does not certify tenant security. Keep the existing editor, renderer, database and accounts. No new dependency or migration.

## Local update and acceptance

1. Save all projects and stop Studio. Docker Desktop running. `npm run backup:create`, then verify the printed backup folder with `npm run backup:verify -- "<folder>"`.
2. Install v0.6.2.1 with the updater (`-CheckOnly` first). Run `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`. Do not start Studio yet; the production smoke needs port 3002 exclusively.
3. Prepare the dedicated test database if not already present (the normal `contentforge` DB is not used):

```powershell
npm run db:up
docker compose exec -T postgres createdb -U contentforge contentforge_test
# If it already exists, confirm it is a dedicated test database before continuing.
$env:CF_TEST_DATABASE_URL = 'postgresql://contentforge:contentforge_local@127.0.0.1:5435/contentforge_test'
npm run test:integration
npm run test:production
Remove-Item Env:CF_TEST_DATABASE_URL
```

The production smoke refuses URLs outside localhost, any DB name other than `contentforge_test`, and URL options. It requires the existing Next build and free port 3002. It creates a random dedicated SQL schema, temporary media directory, five synthetic accounts in two workspaces (all four roles), a project with an entry and an image. Real HTTP requests to `next start` check unauthenticated access, foreign origin rejection, role and tenant restrictions, section library, media bytes, revision conflicts, account changes, revocation and logout. It stops its own child and drops only its generated schema on normal success or failure. A forced interruption can leave a `cf_smoke_<uuid>` schema and temporary folder; inspect manually, never drop another schema. No browser, HTTPS or Render proxy is exercised by this local smoke. The application database and data directory are not targeted. A green report in CI or on Windows is still required; no results have yet been obtained for this new real-DB command.

4. Separately test an actual backup restoration using `docs/backup-restore.md` and synthetic data; check the restored app against the original snapshot. Identity is not in this backup, create fresh accounts in the restore DB, **never** reset the original owner. Then test all user roles in separate browser profiles, direct editor operations, logout, preview and ZIP download. The default local start remains `npm run dev:local`.
5. Run `npm audit --omit=dev` and `npm audit` with registry access, review findings and fix relevant vulnerabilities. Do not use `npm audit fix --force` blindly. Keep secrets and personal data out of GitHub. Verify the CI run including production smoke. All open gates from `docs/staging-deployment.md` remain binding.

## Staging gateway and initial disk provisioning

Next binds only to loopback (port 3002 or 3003); the gateway binds the provider PORT. A generated 32-byte random key, stored only in the provider secret environment `CF_STAGING_ACCESS_KEY`, is required; generate via `npm run staging:key`. Browser HTTP Basic username `preview`, password = generated key. This shared gate is independent of the Studio account; it is not individual identity or a replacement for the existing session/role checks. Credentials are stripped before forwarding; forwarded headers are reconstructed, internal Next headers not accepted. The only ungated route is exact `GET /api/health` on the canonical configured host; no query or alternate path; response contains readiness only. The gateway must sit behind trusted HTTPS (Render TLS); never transmit Basic credentials over plain internet HTTP. Rotation requires replacing the secret and restarting. Browser Basic auth may remain cached after Studio logout; use a separate browser profile or close it. No public registration, real customers, or customer data. This gateway is not a DDoS solution; review edge rate limits, access restriction, quotas and request limits separately. No WebSocket upgrade or arbitrary proxy destination.

The original persistent disk marker requires a trusted provisioning step. Render does not mount persistent disks during build/pre-deploy. For the first deployment only, after selecting a paid service with a separate empty disk mounted at `/var/data`, an operator may use `npm run start:staging:bootstrap` instead of normal start. It requires `CF_DEPLOYMENT=staging`, `CF_STAGING_APPROVED=no`, `CF_STAGING_BOOTSTRAP=yes` and `CF_MEDIA_DIR=/var/data/contentforge/media`. Linux mountinfo must confirm the exact mount. It creates the marker only on an empty ContentForge directory; a populated directory without marker is refused. It never starts Next or touches PostgreSQL. `/api/health` returns `bootstrap-only`; all other routes 503. Actual Render mount semantics and permission still require verification. If the mount is not recognized, stop rather than bypassing the check. Once the operator verifies the mount and marker, remove `CF_STAGING_BOOTSTRAP`, set normal start, and keep approval `no` until all gates pass. Regular start checks the exact mount and marker, waits for Next readiness, then starts the protected gateway. On an already running approved test service, use trusted shell access to initialize a separate synthetic owner/account; use only the staging database URL and store generated credentials securely. Never import local customer data. Do not use a public shared account to bypass the gate.

## Actual Render checklist (operator action, not executed)

- Private GitHub repository initially, clean source only. No `.env`, secrets, `node_modules`, data, dumps, local draft, or backups. Review Git diff and CI results first.
- Dedicated paid Render Web Service (Node runtime), separate PostgreSQL database and persistent disk. Confirm actual cost/region before creating resources. See official docs: https://render.com/docs/web-services , https://render.com/docs/disks , https://render.com/docs/health-checks , https://render.com/docs/ssh . The example YAML remains deliberately inactive; no automatic deploy.
- Use fixed canonical `CF_PUBLIC_ORIGIN` with `https://` and exact host; verify provider TLS redirect, cookie flags, healthcheck host, shared-gate failure responses, no direct Next bypass and no leaking headers or cache. Use additional edge protection as appropriate; the custom gateway has not yet been tested on Render.
- Verify separate test database and persistent disk after restart, role and tenant checks with direct HTTP as well as browser, backup/restore including full hosted identity backup strategy, security review of dependencies and infrastructure. S3 remains optional and provider-unverified. Only the operator can set `CF_STAGING_APPROVED=yes` after local and hosting prerequisites; enable invite-only preview with synthetic data, then verify HTTPS and stop if a check fails. No public studio demo until v0.9 and independent security acceptance.

## Implemented tests and limits

Gateway tests use actual loopback HTTP with a synthetic upstream (not Next), including private routes and assets, auth header removal, host/forwarding validation, exact health path, cache controls and cookie forwarding. Disk tests use temporary directories and simulated mountinfo; boot-only server tested over loopback HTTP. Integration and production smoke require a real PostgreSQL server; no production Next build or Render browser/HTTPS acceptance in the development container. No new editor features; v0.6.3 is Smart Layouts & Quick Start after readiness work.
