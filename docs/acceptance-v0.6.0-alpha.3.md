# v0.6.0-alpha.3 — Cloud Media Storage (opt-in)

## Scope and guarantees

This release introduces a private S3-compatible image-object adapter while preserving the original local default. It does **not** make Studio internet-ready. Authentication and authorization remain as in Alpha.2. The account/workspace comes from the authenticated server session; the client cannot select a bucket or object key. Object keys contain the installation prefix, workspace and SHA-256 ID. All browser image requests and export requests use the same protected `/api/media` endpoint, not direct public or presigned URLs. No credentials enter the browser or exported HTML.

The local media catalog (`meta.json`) and local binary mirror (`image.bin`) remain the source of the inventory and backup. In S3 mode, GET downloads from S3 and checks length and SHA-256. No automatic local fallback. PUT uploads and reads back the object before committing new local metadata. A remote success followed by a local failure can leave an unreferenced private object; it is not exposed through Studio. Archive/unarchive retains both copies. No remote deletion or garbage collection is implemented. Metadata is not in PostgreSQL yet. A persistent local volume and **one** Studio instance are required even in cloud mode. This is a staged transition, not cloud-only media hosting.

The minimal path-style S3 adapter signs GET and PUT with SigV4 (AWS documentation: https://docs.aws.amazon.com/AmazonS3/latest/developerguide/sig-v4-header-based-auth.html). Endpoint and keys are configured only by the installation operator. Requests use HTTPS (HTTP only for a trusted loopback test endpoint), no redirects, 15-second timeout per request, bounded payload and digest verification. A real S3 provider still needs an interoperability and permission test. There is no bucket management or public ACL configuration in the application.

## Default local installation (no S3 account required)

Stop Studio, keep Docker running, take and verify an application backup, run the updater and `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`. Then `npm run dev:local`. Existing accounts/passwords, data, media paths and project references stay unchanged. No database migration or package install is required. Check media listing, upload, archive/restore, editor preview and export. Check roles and cross-workspace access as described in the Alpha.2 acceptance file.

## Optional S3 configuration (only for a trusted private test bucket)

Keep Studio stopped while migrating. Do not copy real customer images to an unapproved provider. Provision a private bucket with public access blocked and encryption enabled. Use a dedicated credential restricted to `GetObject`/`PutObject` on a unique prefix for this installation; no delete, no list and no admin permissions needed. Choose the correct provider endpoint and signing region. This adapter uses path-style requests (`https://endpoint/bucket/prefix/workspace/hash/image.bin`); the provider must support them. Use a fresh private test bucket/prefix first. Do not commit credentials, include them in logs/screenshots or paste them into chat.

Set these environment variables in the same PowerShell session that will run both CLI and Studio (examples below are placeholders, not actual credentials):

```powershell
$env:CF_MEDIA_MODE = 's3'
$env:CF_S3_ENDPOINT = 'https://YOUR-S3-ENDPOINT'
$env:CF_S3_BUCKET = 'your-private-bucket'
$env:CF_S3_REGION = 'your-region'
$env:CF_S3_PREFIX = 'cf-your-unique-installation'
$env:CF_S3_ACCESS_KEY = 'YOUR-ACCESS-KEY'
# Prompt without putting the secret in shell history. Keep it private.
$secret = Read-Host 'S3 secret access key' -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
try { $env:CF_S3_SECRET_KEY = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) }
finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr); Remove-Variable secret,ptr }
# Optional CF_S3_SESSION_TOKEN for temporary provider credentials.
```

Prefer a local secret manager/environment injection for actual secrets. Restart the process when changing settings. Use the same configuration for the CLI and the server; do not put these in `NEXT_PUBLIC_*` variables. With the default local media directory, stop Studio and run:

```powershell
npm run media:cloud:sync
npm run media:cloud:check
npm run dev:local
```

Sync uploads all existing locally cataloged objects, including archived objects in all workspace directories, and verifies them. Check downloads and verifies without modifying either store. With zero local images neither command proves connectivity; upload one test image after starting. If an operation fails, stop and investigate; do not expose Studio publicly. Re-running sync is safe for content-addressed objects in your own dedicated prefix. No files are removed by these commands. CLI uses process environment, not Next.js `.env.local` loading.

## Backups and switching back

Keep existing application backup schedule: with Studio stopped `npm run backup:create` captures the full local catalog and binary mirror and the supported project DB tables; credentials, sessions and auth tables remain excluded. This does not back up bucket settings or verify the remote copy. `media:cloud:check` checks the remote bytes against the local inventory. After restoring to a separate test environment, restore the local media directory and re-run sync to a **separate** prefix before enabling S3 mode. Do not restore an older application against the newer multi-workspace DB. To switch storage mode back to local, stop Studio, set `$env:CF_MEDIA_MODE = 'local'`, clear provider secrets from the shell, then restart. Local copies remain available. No remote objects are automatically deleted, and the cloud provider can continue charging storage costs.

## Automated and manual acceptance

Automated tests cover the published AWS GET signature vector, signed requests against a loopback HTTP test endpoint, mock storage writes/readbacks, integrity failures, missing objects, workspace key separation, local mirrors, sync/check (including archived assets), fail-closed authorization and export bytes through actual route handlers with simulated SQL and mock S3. Test workers force local storage unless a test explicitly overrides it with isolated mock credentials. No actual provider account is used. Local DB integration, Windows PowerShell, production build, real provider IAM/TLS and cross-workspace manual tests must pass before any deployment. Public hosting is forbidden at this stage. No browser presigned URLs, DB catalog or cloud-only restore in this release; deferred to hosting readiness work.
