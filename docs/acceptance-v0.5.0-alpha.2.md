# v0.5.0-alpha.2 – CMS Foundation acceptance

## Setup (Windows PowerShell)
- Stop Studio. Keep a JSON export of the old draft, and preserve the media directory.
- Apply updater with `-CheckOnly` first, then without it.
- Run `npm install` (new dependencies: pg and @types/pg).
- Start Docker Desktop; `npm run db:up` (PostgreSQL 17, loopback port 5435, named volume).
- `$env:CF_TEST_DATABASE_URL = 'postgresql://contentforge:contentforge_local@127.0.0.1:5435/contentforge'`
- `npm test`; `npm run typecheck`; `npm run lint`; `npm run build`; `npm run dev`.
- Open http://localhost:3002. The project API creates its initial SQL table automatically, on first request, not during the build.

## Acceptance
- [ ] Existing local draft still opens via Lokaler Editor; media library remains available.
- [ ] Create two distinct projects from Northline / Vertex and open each.
- [ ] Import local draft using the explicit template option; verify old draft remains untouched.
- [ ] Create /ueber-uns and /leistungen/architektur; duplicate, rename, delete a disposable page.
- [ ] Invalid/duplicate URLs and deletion of homepage are rejected.
- [ ] Edit a page; wait for PostgreSQL saved status (1s debounce + network), or turn Autosave off and use Seite speichern.
- [ ] Open a second page; previous page's content remains independent, global design and CSS classes are shared after save.
- [ ] Verify conflict protection: edit same project in two tabs, save first, then second; second gets 409. Export unsaved draft before reloading.
- [ ] Restart Studio and PostgreSQL (stop/up, never down -v); projects and media persist.
- [ ] In editor add links to / and /leistungen/architektur; save. In project overview export the whole website, extract ZIP and open index.html; follow links both ways.
- [ ] Rename and delete a disposable project; media library is unchanged.
- [ ] Database outage: UI shows error, local editor still works; unsaved editor data remains in current tab.

## Limits
Local single-user development only. No authentication or tenant separation. Project state is one JSONB aggregate per project, revision-checked on writes; per-page limits 2M characters, request max 16 MB, max 30 pages. Autosave is debounced, not offline sync; save status must be confirmed before leaving. Per-page undo history resets when leaving. Shared design and classes are synchronized at save; deleting a class still in use on another page is rejected. Header/footer and nav components are still page-local; links to known paths are converted on export. No project-wide sitemap yet. Embedded image copies and shared local media store remain unchanged. No cloud storage, live asset IDs, dynamic collections or publishing yet. Back up PostgreSQL separately from .contentforge-data and browser localStorage.
