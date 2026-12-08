# Alpha.10 – Gallery Editing & Navigator UX

Requires v0.5.0-alpha.9. Stop the development server before applying the updater. No new dependencies or database migrations. The source backup does not include PostgreSQL or media data.

## Local checks

- Run `npm test` (160 tests, one requires CF_TEST_DATABASE_URL), `npm run typecheck`, `npm run lint`, `npm run build`.
- Open a saved project, select a gallery or one of its images. The right inspector shows **Galeriebilder** above element actions.
- Open **Bilder auswählen & sortieren**; existing images are visible in order. Select multiple library pictures; reorder with arrows. Remove a picture, restore it using the disclosure, then apply. Confirm gallery count, mode, existing styles and alt text. Check that Undo/Redo restores the entire operation, not just one picture. Cancel without applying must not change the document; uploads themselves remain in the library.
- Try clearing the list and selecting replacement images. An empty gallery may also be saved intentionally. Existing external/embedded images are represented separately in the ordered list, and are not matched automatically to library files. Existing referenced images are selected in the library grid if active. Archived pictures already in a gallery can be retained or removed. Mixed galleries containing non-image children cannot be batch edited.
- In a database project confirm new images remain references, persist after reload, and work in Live-Demo and the independent ZIP. Local drafts still use embedded data.
- Check that the hierarchy occupies most of the navigator when insert options and help are closed. Open **Weitere Einfügeoptionen** and close it again. Open/close visual element catalogue; test direct Drag & Drop and the + Einfügen fallback. Clicking a preview item selects it instead of inserting a block.
- Test page navigation and fullscreen live preview as before.

Batch editing supports 20 images (existing larger galleries may keep their current count). All changes to the gallery are one history transaction; library files are never deleted by gallery editing. Studio browser interaction and full Next.js build need local acceptance.
