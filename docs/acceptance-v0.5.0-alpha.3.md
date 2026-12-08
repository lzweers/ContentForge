# Acceptance – ContentForge v0.5.0-alpha.3

## Setup
Stop Next.js, export an existing project as ZIP/JSON where applicable and back up the PostgreSQL data before updating. Run the updater with `-CheckOnly`, then normally. Existing package lock, data volume and media directory stay untouched. Start Docker Desktop and run `npm run db:up` if needed. No npm install is required if alpha.2 dependencies are already installed.

```powershell
$env:CF_TEST_DATABASE_URL = "postgresql://contentforge:contentforge_local@127.0.0.1:5435/contentforge"
npm test
npm run typecheck
npm run lint
npm run build
npm run dev
```

## Manual acceptance
- Existing projects and pages open without loss. Start page has a large preview and Website bearbeiten button.
- In Editor, switch pages using the selector at top and the Seiten sidebar; verify the active name and URL.
- Turn Autosave off, modify a page, switch and return: the change was saved. Simulate a conflict with two tabs; a failed switch must retain the current editor. Export JSON before reloading if there is a conflict.
- Click + Neue Seite from the editor, inspect all nine real thumbnails, select a template, type a title, check suggested URL and create it. The new page should open immediately. Duplicate slugs are rejected.
- Choose another global palette and reopen the template chooser. Verify preview colors. Blank uses no shared layout by default; Landingpage uses shared footer only; other templates use header and footer by default. Change these settings and verify the selected thumbnail.
- On a newly created shared page, edit header/footer on Startseite. Return to the shared page: changes appear without editing the page's content. Existing independent pages are not changed unless explicitly opting in via Seitenverwaltung.
- Open Projektzentrale → Navigation, add/remove pages and change order with arrow buttons. Confirm replacement of old top-level navigation. Verify the logo/brand and links on shared pages. Rename a page and its path; confirm the generated menu follows. Delete a disposable page; its generated menu link disappears.
- Export whole project from project overview, unpack ZIP, check root and nested paths, verify menu and footer links in independent HTML. A page-only export does not package its linked pages.
- Restart server and DB, verify persisted pages/menu/media. Test local editor still works.

## Known limits
Shared source is the home page's top-level semantic header/nav/footer, not a separate layout editor. The original Northline header is recognized by its stable IDs. Custom legacy headers need semantic tags. Existing local headers on shared pages may duplicate; no automatic deletion. Shared content is read-only on subpages. The menu is flat, reordered by buttons; labels/paths managed centrally. No live forms, dynamic content or media IDs. Thumbnail is a scaled viewport, not a full-page screenshot; long pages are clipped. Only local development, no tenant isolation. Full Studio build, PowerShell and live PostgreSQL test require local verification.
