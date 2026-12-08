# Abnahme v0.5.0-rc.1 — CMS Consolidation I

- [ ] Alpha.15 installiert, Entwicklungsserver gestoppt, Updater `-CheckOnly` erfolgreich.
- [ ] Update installiert; lokale Projekte und Medien unverändert.
- [ ] `npm test` (205 bestanden, ein DB-Test ohne Test-URL übersprungen).
- [ ] `npm run typecheck`, `npm run lint`, `npm run build` lokal erfolgreich.
- [ ] `npm run dev:local` startet DB und Studio, Projekte sind sichtbar.
- [ ] Bei gestoppter DB wird Erstellung einer neuen Website nach erfolglosem Verbindungsversuch deaktiviert; nach erfolgreichem Reconnect wieder möglich.
- [ ] Änderungen speichern, Studio stoppen, `npm run backup:create` ausführen.
- [ ] Ausgabeordner enthält Dump, Manifest und erwartete Medien; `npm run backup:verify -- "<Ordner>"` erfolgreich.
- [ ] Wiederherstellungsprobe nach `docs/backup-restore.md`: separate DB und Medien, Projekte/Collections/Bilder/Vorlagen prüfen, ZIP exportieren.
- [ ] Nach Rückkehr zur Standardkonfiguration Originalprojekte unverändert.
- [ ] Editor, Design Studio, CMS-Feldzuordnung, Medien, Navigation, Tabs, Pop-ups, Vorschau und Export durchtesten.

## Prüfungen in der Entwicklungsumgebung
205 bestanden, 0 fehlgeschlagen, 1 übersprungen; Core- und Studio-TypeScript sowie ESLint erfolgreich. Neun neue Backup-Tests mit simulierten Docker-Kommandos. Vollständiger Next.js-Build versucht, aber fehlendes natives Linux-SWC-Paket und kein Registry-Zugriff. Kein Docker/PostgreSQL- oder Windows-PowerShell-Lauf, keine visuelle Browserabnahme dieses RC. Noch kein Final-Release.

## Verbleibender Umfang
Globale synchronisierte Komponenten, echte projektbezogene Medienverwaltung, Collection-Relationen, weitere Editor-Modularisierung, Performance-Messungen und vollständige Abnahme sind offen. Keine Mandantensicherheit, keine neue Datenbankmigration, keine neuen Abhängigkeiten. Öffentliche Bereitstellung weiterhin nicht vorgesehen.
