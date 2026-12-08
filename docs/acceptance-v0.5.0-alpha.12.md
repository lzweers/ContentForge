# Abnahme — ContentForge v0.5.0-alpha.12 / Midnight Blue

## Umfang
App-Oberfläche, keine Änderung an Kunden-Website-Designs, Datenmodell, Datenbank oder Abhängigkeiten. Die neue Palette liegt in `apps/studio/app/globals.css` (`--studio-*`). Website-Farben im Design Studio bleiben davon getrennt. Bestehende Dokumente und Medien werden nicht migriert. Der Editor-iframe erhält ausschließlich neue Auswahl- und Drop-Markierungen sowie einen abgestimmten Entfernen-Button.

## Prüfung in der Entwicklungsumgebung
- 164 Tests bestanden, 1 PostgreSQL-Integrationstest übersprungen (keine Testdatenbank).
- Core- und Studio-TypeScript-Prüfung bestanden; ESLint über direkten Node-Aufruf bestanden.
- Browser-Smoke-Test: echtes React-Frontend, separat gebündelt mit TypeScript/Webpack, simulierte Projekt- und Medien-APIs; Projekt öffnen, Editor, Übersicht, Design Studio, Medien, Export, Inhalte und Live-Demo geöffnet. Editor bei 1760 und 1280 px geprüft. Kein vollständiger Next.js-/API-End-to-End-Test.
- Vergleich mit Alpha.11: HTML, CSS, JS, Standalone und Visitor-HTML für Northline (alt und neu) und Vertex byteidentisch.
- Next.js-Build nicht erfolgreich ausführbar: ZIP enthält Windows-SWC, Linux-SWC konnte offline nicht nachgeladen werden. PowerShell-Updater hier nicht ausführbar.

## Lokale Abnahme
- [ ] Vorherigen Entwurf sichern, laufenden Entwicklungsserver stoppen.
- [ ] Updater mit `-CheckOnly` prüfen, anschließend installieren. Automatisches Backup im übergeordneten CF-Ordner kontrollieren.
- [ ] `npm test` (164 bestanden und ggf. 1 übersprungen), `npm run typecheck`, `npm run lint`, `npm run build`.
- [ ] `npm run dev`, `http://localhost:3002` öffnen; Alpha.12 in Projekt-Hub und Editor prüfen.
- [ ] Projekte, Inhalte, Übersicht, Editor, Design Studio, Medien und Export & SEO öffnen.
- [ ] Ausgewähltes Element im Navigator und im iframe: blaue Markierung; Drag & Drop, Quick Remove, Undo/Redo testen.
- [ ] Inspector, Eingabefelder, Color Picker, Katalog, Galeriedialog, Seitenvorlagen und Live-Demo prüfen.
- [ ] Schmale und breite Fenster prüfen; keine verdeckten Aktionen.
- [ ] Bestehende Website-Farben, Bilder, Inhalte und gespeicherte Seiten unverändert; ZIP exportieren und separat öffnen.
- [ ] Bei Problemen Fehlermeldung und Screenshot sichern. Backup enthält die geänderten Dateien im Originalpfad; zum manuellen Rollback diese zurückkopieren und die neu angelegte Abnahmedatei entfernen.

## Bewusst nicht enthalten
Light Mode, neue Editor-Interaktionen, Datenbankmigrationen, kundenspezifische Website-Designänderungen. Alpha.13 folgt erst nach visueller Abnahme.
