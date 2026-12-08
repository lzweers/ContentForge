# Abnahme v0.5.0-alpha.15 – Advanced Headless CMS

## Installation
- [ ] Alpha.14.1 als Ausgangsstand; CheckOnly, Update und Backup prüfen.
- [ ] npm test: 196 bestanden, 1 DB-Test ohne CF_TEST_DATABASE_URL übersprungen.
- [ ] npm run typecheck, npm run lint, npm run build.
- [ ] Docker Desktop starten, npm run db:up, npm run dev.

## CMS
- [ ] Test-Collection mit Kurztext, Langtext, Bild und zwei veröffentlichten Einträgen plus Entwurf anlegen.
- [ ] Bild aus Medienbibliothek auswählen, Datensatz speichern, nach Neuladen prüfen.
- [ ] Kartenliste verbinden, Filter „enthält“ und „beginnt mit“ testen.
- [ ] Im Editor einen Container mit Überschrift, Text und Bild gestalten und Seite speichern.
- [ ] Im Inhaltsbereich Kartenlayout übernehmen, Felder zuordnen, Vorschau überprüfen, speichern.
- [ ] Eigenes Detailseitenlayout übernehmen, Details aktivieren, Link in Live-Demo anklicken.
- [ ] Datensatz ändern, Veröffentlichung zurückziehen; alle abgeleiteten Seiten prüfen.
- [ ] Medien-Verwendungsübersicht im Editor prüfen; Archivierung erhält bestehende Referenzen.
- [ ] ZIP entpacken; Listen, Detailseiten, Rücklinks und lokale Bilder unabhängig öffnen. Keine Entwurfseinträge im Export.
- [ ] Bestehende Standardlisten und Navigation bleiben unverändert.

## Grenzen
Lokale Alpha ohne Authentifizierung. Layout-Kopien sind nicht synchronisiert; keine Relationen oder frei positionierbaren Wiederholungsblöcke. Quelle bleibt normale Seite. 40 Elemente / 120 KB / 60 Zuordnungen je Layout, 300 Nodes pro generiertem Dokument. Kein PostgreSQL-Schemawechsel. Vollständiger Next.js-Build, Windows PowerShell und echte DB-Integration lokal prüfen.
