# v0.6.0-alpha.2 — Workspaces & Permissions (local only)

## Upgrade

Stop Studio, keep Docker running. `npm run backup:create` BEFORE the updater. Save the backup outside the project. Apply the updater with `-CheckOnly` first. Run `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, then `npm run dev:local`. No npm dependency changes. The first projects request adds the `workspace` column with default `personal` and an index. The auth API creates two new tables. The existing singleton Owner account, password, sessions, projects and media stay in `personal`; no new setup is necessary. Log in using username `owner` and your previous password.

## Local account administration

OS/DB administrator only; not a public registration API. Commands are run from the project directory with Docker running. All identifiers are lowercase ASCII letters, numbers and hyphens, beginning with a letter, max 32 characters. A username is globally unique; `owner` is reserved for the existing account. Workspace labels are stable identifiers, not a path or a request parameter. Use distinct names for distinct customer workspaces. A named account has exactly one fixed workspace and role. A new workspace starts empty. Additional accounts with that same workspace identifier share its data. Using `personal` gives access to existing projects according to the assigned role; do not use it for an unrelated customer. Workspace labels are not secrets.

```powershell
npm run workspace:list
npm run workspace:add -- demo-owner demo owner
npm run workspace:add -- demo-dev demo developer
npm run workspace:add -- demo-editor demo editor
npm run workspace:add -- demo-publisher demo publisher
npm run workspace:add -- other-owner other owner
npm run workspace:disable -- demo-dev
npm run workspace:reset -- demo-dev
```

Passwords are randomly generated and displayed once. Store them in a password manager; do not paste into chats or commits. Reset generates a new password, revokes old sessions and re-enables a disabled account. Disable revokes existing sessions by changing the credential tag; it does not delete content. There is no UI account administration, password recovery email, registration, workspace switching or role reassignment in this milestone. The local Owner is not a global data-browsing superuser; trusted CLI/DB administration is a separate capability.

## Server-side role matrix

| Action | Owner | Developer | Editor | Publisher |
| --- | --- | --- | --- | --- |
| List/read projects and media in own workspace | yes | yes | yes | yes |
| Create project, pages, design, collection schema and section templates | yes | yes | no | no |
| Change content entries (incl. release flag) | yes | yes | yes | no |
| Upload, edit or archive media | yes | yes | no | no |
| Delete whole project | yes | no | no | no |
| ZIP export via UI | yes | yes | no (UI only) | yes |

Editor gets a dedicated entry editor (all field types, image URLs/media references as text, relations via select); no schema/design editing. Publisher gets read-only project/page overview and ZIP export; actual online publishing is not yet implemented. All roles with read rights can technically obtain project and media data via API and generate exports; UI export buttons are not a confidentiality control. Local browser drafts and legacy import are exposed only for the existing `owner` account. Same-browser profiles and local OS/DB access are not security boundaries. Use separate browser profiles for account tests; do not use real confidential customer data in this alpha.

## Isolation and migration

Every project query is scoped by the authenticated server-derived workspace, including list, individual fetch, collections, section library, write and delete. The full-project PUT for an editor compares validated structure excluding entries and uses the existing optimistic revision. Media lookups, uploads, edits, archive and project references use the same authenticated scope. `personal` keeps the original media directory; other workspaces use `workspace-<id>` inside it. The same image hash may exist independently in two scopes. Auth sessions are opaque; named accounts use hashed credentials and separate DB sessions. The existing login limiter is global across local accounts. Authenticated requests from old tabs with mismatching account headers are rejected. Login/logout reload the application to clear in-memory editor state. The local Origin/Host restriction remains enforced. This is application-layer scoping, not PostgreSQL RLS or an independently audited multi-tenant service.

## Backup and rollback

Backup format 2 includes all workspace media folders and the existing two application tables, including the new workspace column. Version 1 backups still verify. Account tables and sessions remain excluded. Record the non-secret username/workspace/role mapping securely and recreate accounts in a separate restore DB using the exact same workspace IDs (new passwords). Never restore private data into a public demo. **Do not downgrade to Alpha.1 against an Alpha.2 database**: the older code lacks workspace filtering. If rollback is needed, stop the app and restore the pre-update data backup in an isolated environment; do not use older binaries with mixed-workspace data. The updater backs up source only. The media/database backup is not an atomic snapshot, so stop all writers first. Backup format currently caps the number of populated workspace media directories at 64; individual limits remain 100 assets / 50 MB. Account metadata must be backed up separately; no complete disaster recovery of identities yet.

## Acceptance on Windows

- Existing `owner` login works; existing websites, templates and images visible; no unexpected project migration.
- Create `demo-owner` and `other-owner` and a project/media in each, then check lists, direct IDs, templates, collection endpoints, edit, delete, archive and export from the other account. They must be rejected or absent. Use the same image in both accounts and check independent metadata.
- Create `demo-dev`, `demo-editor`, `demo-publisher` in `demo`; verify correct UI, permitted actions and rejected forbidden API requests. Verify developer cannot delete projects, editor cannot change schema/layout or upload, publisher cannot mutate. Editor can create/edit/remove entries subject to validation, and publisher can export.
- Disable/reset a named account, verify its old session no longer authorizes API access. Test stale tabs, logout, login, account switch, and legacy draft availability only for original owner.
- Run a backup and verify/restore-copy into a separate test DB. Recreate named accounts and confirm scope/media ownership survives.
- Run the optional PostgreSQL integration tests against a separate **test** database via `CF_TEST_DATABASE_URL`, never a production database. Full Next.js production build, real DB migration/restore, Windows updater, and deployment security review are release gates.

Public hosting is prohibited at this stage: HTTPS, production session settings, cloud object storage, robust rate limits, secure account lifecycle and deployment hardening are still missing.

## Build-side checks at packaging

- 248 automated tests: 245 passed, 0 failed, 3 PostgreSQL integration tests skipped (no test database available). New tests use the actual API route handlers with injected SQL, temporary media files and simulated Docker commands. They are not a live PostgreSQL test.
- Core + Studio TypeScript and ESLint passed.
- Chromium actual React UI with simulated APIs: incorrect login, initial Owner/Developer/Editor/Publisher sessions, entry editing/saving, role-specific controls, account-bound headers and expiry. Full successful login/logout page navigation and reload could not be exercised due to browser network restrictions.
- Production build attempted but blocked by missing native Linux SWC; PowerShell 5.1 execution, actual PostgreSQL migration, restore and live end-to-end testing pending on local Windows.
