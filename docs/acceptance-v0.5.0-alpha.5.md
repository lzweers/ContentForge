# Alpha.5 – Content Collections

Local development only. No public deployment or real customer data. No database migration or new npm dependencies. Existing project `pages` JSONB stores collections on the home page and optional bindings on individual pages. Older project documents remain valid. Save operations retain optimistic revision checking.

## Installation and verification

- Stop Next.js; back up database, local draft and media directory. Use the checksum-protected PowerShell updater from the project root (`-CheckOnly` first).
- `npm run db:up`; set `CF_TEST_DATABASE_URL` to the local database URL to enable the real DB integration test. `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, `npm run dev`.
- Expected: 136 tests, 135 passing and 1 skipped without a DB; with a working DB the integration test should also pass.

## Functional acceptance

1. Open a database project, click Inhalte. Existing page tree and media library unchanged.
2. Create Teammitglieder with Name, Beschreibung, a field Position (short text), and optionally Foto (HTTPS image URL). Field keys must be unique lowercase identifiers. Save the collection.
3. Create two entries, release one and keep the other a draft. Edit and delete entries. Browser reload retains saved data.
4. Under Mit Website verbinden choose target page, collection, title and description fields, optional photo and columns. Save and open editor. Cards appear before footer, using project color tokens. Click a generated card: status directs to Inhalte. Page source tree remains untouched.
5. Edit the released entry through Inhalte. Go back to editor. Verify changed text appears on all linked pages. Test removing the binding; referenced collection cannot be deleted until its bindings are removed.
6. Export whole website from project hub, unzip and check cards; draft entries excluded. Local content API link returns released entries only. Previously exported copies do not update automatically.
7. Save a normal page while collections exist, reload, and confirm collections/bindings are retained. Try two browser tabs with the same revision; stale update is rejected.

## Boundaries

- Up to 12 collections/project, 12 fields/collection, 50 entries/collection, 600,000 JSON characters in collection data, 20 visible released cards per page. Existing page/node/request limits still apply.
- One generated list per page, appended before the first top-level footer; no arbitrary component binding or draggable list yet. Schema fixed after creation. No rich text or automatic detail pages. Values are escaped by renderer.
- Images are HTTPS URLs, not central media IDs, and external images are not copied to the ZIP. Existing media library remains available for regular page elements. No live cloud storage, public API, role-based permissions, version history or tenant isolation.
- Automated tests exercise the model and ZIP renderer; full Next.js UI, API with real PostgreSQL, PowerShell and browser acceptance remain local tasks.
