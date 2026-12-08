# Abnahme v0.5.0-rc.3 – Final Consolidation

## Voraussetzungen

RC.2 installiert; gespeicherte Projekte sichern, Dev-Server stoppen, Docker laufen lassen. Vorprüfung des Updaters mit `-CheckOnly`. Keine neue npm-Abhängigkeit oder Datenbankmigration. Neue Relation-Metadaten werden im vorhandenen JSONB gespeichert; ältere Versionen verstehen neue Relationsfelder nicht. Bei Rollback zuerst Backup sichern und bei Bedarf die Daten vor RC.3 in einer separaten DB wiederherstellen (siehe backup-restore.md).

## Prüfungen

- [ ] npm test: 226 bestanden, ein Integrationstest kann ohne separate Test-DB übersprungen werden.
- [ ] npm run typecheck; npm run lint; npm run build
- [ ] npm run dev:local; bestehende Website öffnen; Inspector, Medien, Undo/Redo, Autosave und ZIP-Export prüfen.
- [ ] Zwei Collections mit Kurztextfeld anlegen (z. B. Stellenangebote und Abteilungen).
- [ ] In Stellenangebote ein Beziehungsfeld mit Ziel Abteilungen und Kurztext-Anzeigefeld ergänzen.
- [ ] Ziel auswählen, speichern, neu laden. Leere Zuordnung ebenfalls testen.
- [ ] Karten-/Detailtext oder eigenes Layout mit Beziehung verbinden; Filter und Sortierung nach Anzeigetext prüfen.
- [ ] Ziel umbenennen: aktualisierter Text in Vorschau und neuem Export.
- [ ] Ziel als Entwurf speichern: Name und ID fehlen in öffentlicher Ausgabe; lokale Collection-API liefert leeren Wert.
- [ ] Referenzierten Ziel-Datensatz löschen: verständliche Fehlermeldung. Nach Leeren der Referenz erneut versuchen.
- [ ] Beziehungsfeld mit aktiver Bindung entfernen: blockiert. Nach Entfernen der Bindung Feld löschen: Ziel-Datensätze bleiben bestehen.
- [ ] Backup erstellen, Integrität prüfen und Restore-Kopie nach docs/backup-restore.md testen. Niemals die Original-DB überschreiben.

## Umfang und Grenzen

Einzelne optionale Beziehungen zwischen zwei verschiedenen Collections desselben Projekts; keine Mehrfach-/verschachtelten Relationen, keine projektübergreifenden Referenzen. Ziel-Anzeigefeld ist Kurztext. Kein automatischer Cascade-Delete. Bestehende Limits gelten. Lokale API ist keine authentifizierte Produktions-API. Studio-Design unverändert. Kein Hosting vor Sicherheitsabnahme.

## Prüfstatus bei Erstellung

226 bestanden, 0 fehlgeschlagen, 1 übersprungen; Core- und Studio-TypeScript, ESLint bestanden. Isolierter React-Chromium-Test mit simulierten APIs: Beziehungsfeld anlegen, Ziel auswählen/speichern, Löschung referenzierten Datensatzes blockieren. Vollständiger Next.js-Build versucht, fehlendes natives Linux-SWC-Paket; Windows PowerShell, echte PostgreSQL-Integration und Restore weiterhin lokal prüfen. Memoisierung implementiert; keine repräsentative End-to-End-Performance-Messung. RC.3 bleibt bis zur vollständigen Abnahme ein Release Candidate.
