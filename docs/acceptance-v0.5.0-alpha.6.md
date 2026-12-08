# Alpha.6 – Advanced Content Management

Local development only. No public Studio deployment, authentication or tenant isolation.

## Installation

Back up important DB data and JSON drafts. Stop Next.js. Run updater from the project root with `-CheckOnly`, then without. `npm run db:up`; no dependency install or schema migration needed. Set `CF_TEST_DATABASE_URL` for the PostgreSQL integration test as before. Run `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, `npm run dev`.

## Acceptance

1. Open a project saved in Alpha.5. Confirm its existing collection and list still work. Add a field to a collection; verify that existing records retain their data and that the new field has a default value.
2. Create two distinct collections (e.g. Team and Referenzen) with published and draft entries. Try the search and status filter. Under Inhalte / Mit Website verbinden, choose a page and connect both lists. Change their order and save. Verify both lists in the editor, before the footer.
3. Set a sort field, descending direction, filter and card limit. Check numbers and booleans. Verify no draft entry appears. Change a record and reload the project; the list should reflect saved data.
4. Activate detail pages, select a long text field and save. Open the detail previews under the list configuration. Export the entire site ZIP from the project hub or managed editor. Extract all files into a clean folder and open index.html. Follow links to details and back. Check the same project with a shared header/footer and nested source path. Change a record title or source page slug: the generated detail path should remain stable. Unpublish an entry and export again: the new ZIP should not contain its detail file. Replace old deployed output rather than merging old and new folders.
5. Duplicate a page with bindings and verify the copy has its own generated detail URLs. Remove a binding and verify the referenced collection can only be deleted if no other page uses it. Try a colliding manual URL; saving must fail without modifying the project.
6. Verify existing image uploads, static templates, design system, galleries and database persistence are unchanged.

## Limits

Three distinct collections per page, 20 cards per list, 100 generated detail pages per project; existing node/ZIP limits still apply. Detail pages are generated from the selected fields, not freeform templates, and are not separate editable database pages. All details correspond to visible entries after filter/limit. No public/live runtime; changes to exported sites require re-export and clean redeployment. The local API still returns all released collection entries regardless of page filter. Field types/keys cannot be changed or deleted. Images in collection fields still use HTTPS URLs; editor media library still uses portable copies. Actual media IDs, cloud and arbitrary visual binding follow separately.

## Verification in build environment

Node test suite: 144 passing, one PostgreSQL test skipped (no database connection). Core TypeScript and TSX transpilation syntax checks pass. Full Next.js TypeScript/build, ESLint, PowerShell and UI acceptance require local dependencies/runtime.
