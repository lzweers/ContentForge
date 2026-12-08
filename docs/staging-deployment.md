# Security & Deployment readiness

**Aktualisierung v0.6.2.1:** [Protected Staging Preparation](acceptance-v0.6.2.1.md) ergänzt diese Anleitung um verpflichtenden Gateway-Key, geschlossenen Disk-Bootstrap und Production-Smoke. Wo Start- oder Provisionierungsdetails abweichen, gilt die neuere Anleitung. Alle offenen Freigabekriterien bleiben bestehen.

**Status: local release candidate, NOT approved for public internet access.** No deployment, no cloud services provisioned. The integration hub remains separate. Existing local mode, owner credentials, media and projects are unchanged. No new dependencies or database migrations in this update.

## Local acceptance (required before any staging)

1. Save all edits and stop Studio. Keep Docker Desktop running. Run `npm run backup:create`, then `npm run backup:verify -- "<printed backup folder>"`. Run `npm run backup:restore-copy -- "<printed backup folder>"`. This creates a separate database and media copy. See `docs/backup-restore.md` for inspection. Never connect older software to a multi-workspace database. Auth tables are excluded from the application backup; this is not a full identity disaster recovery plan.
2. Install the RC updater after `-CheckOnly`. Run `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`. Start with `npm run dev:local`. `http://localhost:3002/api/health` should return `{ "status": "ready" }` (HTTP 200). With the DB stopped it returns HTTP 503; no credentials or internal diagnostic data appear. Health checks verify DB connectivity, not full schema, provider or access-control correctness.
3. Run real PostgreSQL integration tests on a separate test database. In PowerShell from the project root (local default Docker configuration):

```powershell
npm run db:up
docker compose exec -T postgres createdb -U contentforge contentforge_test
# If it already exists, confirm it is a dedicated test database before using it.
$env:CF_TEST_DATABASE_URL = 'postgresql://contentforge:contentforge_local@127.0.0.1:5435/contentforge_test'
npm run test:integration
Remove-Item Env:CF_TEST_DATABASE_URL
```

The test command refuses a missing URL or a DB name other than `contentforge_test`. Integration tests create random schemas and clean them up. Do not point the command at a live service. CI uses an ephemeral PostgreSQL service and requires integration tests. A normal `npm test` without the URL intentionally skips those tests.

4. Use synthetic data only: create two workspaces and four roles as in Alpha.2 acceptance. Separate browser profiles (or normal and private windows); login as each user, create a project/image in workspace A, confirm B cannot list, read, modify, delete or export it by ID. Test editor-only data changes and publisher read-only; verify stale sessions after reset/disable and browser account switches. Re-test editor, tabs/dialogs, media previews, export/SEO, static ZIP, and local legacy draft. Check security headers do not break preview iframe. No customer accounts or data until all security gates are passed.

## Staging configuration (not yet a deployment instruction)

`render.staging.example.yaml` is deliberately inactive; do not rename it to `render.yaml` or import it until acceptance. Render web services are externally reachable; a login is not equivalent to a private network. Use a separate staging DB and synthetic projects only, with an independent access restriction (e.g. allowlisted proxy) and review how that restriction protects *all* routes. The template is only a single-instance starting point, not a fully hardened deployment or free hosting configuration. Persistent disk and DB incur provider charges; select plan/region before provisioning. Review current official docs: https://render.com/docs/blueprint-spec , https://render.com/docs/disks , https://render.com/docs/health-checks , https://render.com/docs/postgresql-creating-connecting .

`npm run start:staging` refuses to start without explicit `CF_DEPLOYMENT=staging` and `CF_STAGING_APPROVED=yes`, a canonical fixed HTTPS origin (no trailing slash), separate non-loopback DB with nondefault credentials, a persistent media path `/var/data/contentforge/media`, and a disk marker. It creates the existing additive schema before starting Next on the assigned PORT (default 10000). The usual `npm run dev:local` stays loopback-only. Do not set approval yet. No trust in user-controlled `X-Forwarded-*` values; the request Host must match the configured origin; verify the hosting proxy actually preserves that Host. Use the provider's internal DB URL on private network or a properly verified TLS connection; never disable certificate verification. Keep public DB access disabled. Do not put credentials in the repository or `NEXT_PUBLIC_*` variables. Environment variables must be available to the CLI and server. In approved staging, cookie issuance and deletion include `Secure`; local HTTP retains the previous cookie settings. All API mutations require the exact Origin, and cross-site / same-site-but-not-same-origin browser calls are rejected. Headers remove the framework identifier and set nosniff, framing/referrer/device permissions; a strict CSP for Studio remains to be tested against preview behavior. Render handles HTTPS; verify HTTPS redirects and HSTS at the actual edge rather than trusting supplied headers.

Before first startup, operator must attach the persistent disk and provision the media directory and marker **on that disk**, using a trusted shell or equivalent provisioning mechanism. Marker contents: `contentforge-staging-v1` followed by a single LF, path `/var/data/contentforge/.cf-staging-disk`. Do not automatically create a marker on each startup: a missing marker must fail startup/readiness rather than silently accepting an empty disk. The marker is a safety convention, not proof of an actual mount. Provisioning workflow/permissions on Render still need to be verified; if the host cannot initialize this disk before startup, use a separately controlled setup step rather than bypassing the check. The local mirror remains authoritative for metadata; no horizontal scaling, cloud-only mode or provider backup automation. An optional private S3 bucket may be tested only after setup, with HTTPS endpoint, scoped credentials, separate prefix and actual sync/check as in Alpha.3. `/api/health` does not test S3. Establish full hosted DB (including identity) and disk backup/restore separately; local backup CLI intentionally refuses staging.

## Release blockers

- Real integration suite, Windows updater, local production build, restore and role-browser acceptance still need actual results. Next preview/iframes with headers not browser-tested in this update.
- Real HTTPS/proxy/cookie login and logout, cross-workspace API tests on hosted synthetic data, persistent disk restart and S3 provider IAM/TLS tests if used.
- Shared global login rate limit can deny service to all users; add suitable edge rate limits and abuse protection, review per-account/global strategy, quotas and resource usage before any public exposure. Review sessions, security headers, dependency audit and authorization coverage; add independent access restrictions for staging.
- No production approval from passing unit tests or readiness alone. Only after these gates pass, decide whether to promote to v0.6 final, and then implement the Integration Hub with separate SSRF, secrets and outbound-request safeguards.
