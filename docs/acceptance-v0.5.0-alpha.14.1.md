# Abnahme – Alpha.14.1

- [ ] Updater mit `-CheckOnly` prüfen, installieren, Backup verifizieren.
- [ ] `npm test` (188 bestanden, 1 DB-Test ohne Testdatenbank übersprungen), `npm run typecheck`, `npm run lint`, `npm run build` lokal ausführen.
- [ ] Docker Desktop starten, `npm run db:up`, `npm run dev`.
- [ ] Vorhandenes Projekt öffnen; Design, Navigation, Speichern, Export und Undo/Redo überprüfen.
- [ ] Editor → Elementekatalog → Sektionen → Tabs · freie Inhalte einfügen. Direkte Kinder umbenennen und Inhalte bearbeiten. Live-Demo: Tabs anklicken, Pfeiltasten und Home/End testen.
- [ ] Dialog · Pop-up hinzufügen; Container umbenennen und Inhalte gestalten. Live-Demo: Öffnen, Schließen, Escape und Fokus-Rückgabe testen.
- [ ] Mobilansicht, unabhängigen ZIP-Export und mehrseitiges Projekt überprüfen.
- [ ] Hierarchie nach Name filtern; Elternpfad sichtbar, Suchbegriff löschen, Einklappzustand bleibt erhalten. Drag & Drop ist bei aktivem Filter absichtlich deaktiviert.

## Durchgeführte Prüfungen
188 automatisierte Tests bestanden, ein DB-Test übersprungen; Core- und Studio-TypeScript und ESLint (direkter Node-Aufruf) bestanden. Chromium: generierte Website, mobile Dialogbreite, No-JS-Fallback, isolierte Live-Vorschau, Tabs-Tastatursteuerung, Dialog-Escape und Fokus-Rückgabe. React-Studio in separatem Browser-Bundle mit simulierten APIs: Hierarchiesuche, Wiederherstellung des Einklappzustands, Eingabeschutz und Mehrfachauswahl. Kein vollständiger Next.js-Production-Build, keine echte PostgreSQL-Integration und keine Windows-PowerShell-Ausführung in dieser Umgebung.
