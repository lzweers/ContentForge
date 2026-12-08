# Abnahme v0.5.0-rc.2 — CMS Consolidation II

## Voraussetzungen

RC.1, Docker Desktop gestartet. Entwürfe speichern; Studio stoppen; vor Installation `npm run backup:create` ausführen und Sicherung prüfen. Installationsskript erst mit `-CheckOnly` starten. Neue optionale Felder im bestehenden JSONB: `componentLinks` pro Seite, `mediaLibraryIds` auf der Startseite. Keine DB-Migration. Ein Downgrade auf ältere Versionen kann bei erneutem Speichern diese Metadaten verlieren.

## Prüfungen

- [ ] `npm test` (215 bestanden, ein echter PostgreSQL-Test nur mit CF_TEST_DATABASE_URL), `npm run typecheck`, `npm run lint`, `npm run build`.
- [ ] `npm run dev:local`; bestehendes Projekt öffnen; bestehende Seiten, Design, Medien, CMS und Backup prüfen.
- [ ] Zwei eigenständige Seiten anlegen. Auf einer Seite einen Abschnitt mit Text, Bild und Button gestalten und speichern. In der Projektübersicht Komponenten öffnen, Quelle und Ziel wählen, bestätigen. Auf der Zielseite erscheint eine neue Kopie vor dem Footer oder am Ende.
- [ ] Quelle im Editor ändern und speichern. Ziel bleibt bis zur ausdrücklichen Synchronisierung unverändert. Erneut synchronisieren und prüfen, dass keine zusätzliche Kopie entsteht. Prüfen, dass unabhängige Inhalte unberührt bleiben.
- [ ] Verknüpfung einer Instanz lösen; Inhalt bleibt stehen. Löschen oder Verschachteln eines verknüpften Root-Abschnitts löst dessen Metadaten bei der nächsten Speicherung. Ein Seiten-Undo stellt nicht zwingend eine bereits gelöste Projektverknüpfung wieder her. Projektweite Synchronisierung ist kein Seiten-Undo-Schritt.
- [ ] Projektmedien öffnen, ein unbenutztes Bibliotheksbild zuordnen, speichern und Projekt neu laden. Im Editor, Galerie- und CMS-Picker auf Projektmedien filtern. Referenzierte Bilder bleiben auch ohne explizite Zuordnung sichtbar. Die globale Ansicht erlaubt weiterhin Zugriff auf alle lokalen Bilder. Archivierung bleibt global; nicht als Mandantentrennung interpretieren.
- [ ] Zuordnung entfernen: Dateien und bestehende Referenzen bleiben erhalten. Unbenutztes Bild erscheint nicht mehr im Projektfilter.
- [ ] Projekt-ZIP exportieren (auch mit CMS-Bild und Detailseite) und unabhängig öffnen; Komponenten und lokale Bilder prüfen. Externe Links auf untergeordnete Anker nach Strukturänderung oder Wechsel der Synchronisierungsquelle kontrollieren.
- [ ] Backup erstellen, verifizieren und als separate Test-DB wiederherstellen (docs/backup-restore.md).

## Prüfgrenzen

Komponenten sind explizit synchronisierte, gespeicherte Kopien, keine Live-Instanzen. Nur eigenständige Root-Container und -Sektionen; Navigation, Header und Footer verwenden das bestehende gemeinsame Layout. Pro Gruppe höchstens eine Instanz je Seite. Kein automatischer Drei-Wege-Merge, keine individuellen Overrides; Synchronisierung kann lokale Zieländerungen überschreiben. Root-IDs bleiben bei Updates bestehen, Kind-IDs bleiben bei unveränderter Quelle stabil (sofern keine Kollision). Medienzuordnung gilt für direkt referenzierte Projektseiten, Collections und deren Layouts sowie explizite Zuordnungen; separate gespeicherte Sektionsvorlagen sind noch nicht automatisch eingeschlossen. Kein Multi-Tenant-Schutz. RC.2 bleibt ausschließlich lokal.
