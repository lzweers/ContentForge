# Alpha.14 – Components & Responsive Navigation

## Lokale Abnahme

- [ ] PowerShell CheckOnly und Installation, Backup überprüfen.
- [ ] npm test: 181 Tests bestanden, 1 DB-Test ohne CF_TEST_DATABASE_URL übersprungen; typecheck, lint, build.
- [ ] Docker Desktop starten, npm run db:up, npm run dev; vorhandenes Projekt öffnen.
- [ ] Vorhandene Navigation auf der Startseite auswählen; Hamburger und Sticky aktivieren, Undo/Redo testen.
- [ ] Desktop Live-Demo: Navigation sichtbar, Sticky Header beim Scrollen.
- [ ] Mobile Live-Demo (bis 768 px): Menü öffnen, Link auswählen, Escape und Fokus prüfen.
- [ ] Elementekatalog: fünf neue Sektionen einfügen, Texte und Linkziele anpassen.
- [ ] Aufklappbaren Container auswählen; Titel ändern, Kinder hinzufügen, im Editor sichtbar, Live-Demo aufklappen.
- [ ] Galerie-Modi, Mehrfachauswahl und Drag & Drop aus früheren Versionen prüfen.
- [ ] Unterseite mit gemeinsamem Layout prüfen; Menü von der Startseite wird übernommen.
- [ ] Speichern und neu laden; ZIP exportieren, entpacken und index.html öffnen; Navigation testen.

## Hier ausgeführte Prüfungen

181 bestanden, 0 fehlgeschlagen, 1 übersprungen. Core- und Studio-TypeScript per tsc, ESLint per Node-CLI. Chromium mit generiertem Standalone-HTML: Desktop, Sticky, mobile Menübedienung, native Akkordeons, Escape/Fokus, Ankerlinks, No-JS-Fallback und isolierte Besucher-/Editor-Vorschau. Zwei Northline-Dokumente liefern byteidentische Renderer-Ausgaben gegenüber Alpha.13. Keine vollständige Studio-Browserabnahme, kein Next.js Production Build, keine echte PostgreSQL-Integration und keine Windows-PowerShell-Ausführung in dieser Umgebung.
