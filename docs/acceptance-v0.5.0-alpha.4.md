# Alpha.4 — Acceptance

Install on Alpha.3. Stop the development server and back up the project/database as usual. Run `npm run db:up`, set `CF_TEST_DATABASE_URL` if testing against local PostgreSQL, then `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, `npm run dev`. No dependency change or schema migration.

## Manual acceptance

- Open an existing project. Confirm existing pages and media are preserved.
- In Editor, choose Sektionen & Vorlagen; browse all eleven previews, filter by category. Change global palette, reopen and inspect previews.
- Insert Hero with image, then insert it again; select/edit one copy, undo/redo; other remains independent.
- Select a section or container; open library, name and save selection. Switch page in same project and reopen Eigene; insert. Reload browser; saved section remains. Other project should have its own library. Delete the saved template; inserted copies remain.
- Insert gallery from media library; select gallery grid container. Change grid, masonry and slideshow via inspector. Test responsive widths and undo. For slideshow, select offscreen images in navigator or use scrollbar.
- Save and switch page; return, confirm gallery mode persisted. Export full ZIP; unpack and open index.html; test slide controls, image zoom, Escape and mobile widths. Verify old shared header/footer and navigation links.

## Known limitations

Own templates live in browser localStorage, not database or cloud. Shared class definitions are flattened into local styles at snapshot time; global color tokens remain. Inserting a template clones node IDs; anchors targeting nodes outside the copied subtree remain unchanged. The gallery modes are a container-level layout; masonry uses column-major CSS ordering with fixed 3/2/1 columns, slideshow does not autoplay. Gallery controls run only in exported websites; no slideshow controls in editor. Existing media copies and per-document limits remain unchanged. No authentication or public deployment.

## Checks in release environment

128 passed, 1 skipped (real PostgreSQL), no failures; core TypeScript and TSX transpile diagnostics passed. Chromium standalone HTML checks: desktop grid and masonry, slideshow next/previous, image zoom and Escape, mobile grid/masonry. Full Next.js typecheck/build/lint, complete Studio UI interaction, PowerShell execution and live DB integration require local acceptance.
