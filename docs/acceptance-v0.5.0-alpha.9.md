# Abnahme – v0.5.0-alpha.9

Voraussetzung Alpha.8. Vorher PostgreSQL-Daten und `.contentforge-data/media` separat sichern. Updater sichert nur Quellcode. Keine neuen Abhängigkeiten; Projekt-API legt zusätzliche Tabelle an.

1. Bestehende Projekte und alte Bilder öffnen. Neue Bilder in einem Datenbankprojekt aus der Medienbibliothek einfügen, speichern, Server neu starten und erneut öffnen. Im lokalen Editor weiterhin portable Kopien prüfen.
2. Mehrere Bibliotheksbilder als Galerie einfügen, Undo/Redo, Wechsel auf andere Seiten, Header-Bild auf verbundenen Seiten und Live-Demo/Vollbild testen.
3. Medien-Arbeitsbereich öffnen: direkte Seitenreferenzen prüfen, Bild archivieren, Seite und Live-Demo erneut öffnen, exportieren. Archiv einblenden, Bild wiederherstellen. Archivdateien belegen weiterhin Speicher.
4. ZIP der gesamten Website exportieren, entpacken und ohne CMS öffnen. Fehlende Medien müssen zu einer Fehlermeldung statt einem defekten Export führen. JSON-Export bei großen Referenzentwürfen testen.
5. Abschnitt wählen, Sektionen & Vorlagen öffnen, eigene Vorlage speichern, Dialog schließen, anderen Browser/Tab öffnen und Vorlage erneut laden. Alte lokale Vorlagen über den Importbutton übernehmen; lokale Daten bleiben erhalten. Konflikt mit zwei gleichzeitig geöffneten Bibliotheken prüfen. Projektvorlagen sind unabhängig von der Seitenrevision.
6. npm run db:up; CF_TEST_DATABASE_URL setzen; npm test; npm run typecheck; npm run lint; npm run build.

Noch offen: projektbezogener Medienbestand, echte Cloud-Anbindung, dynamische Detailvorlagen, Navigation-Untermenüs. Medien-IDs sind inhaltsadressiert und unveränderlich. Ersetzen bedeutet eine andere ID wählen; Metadatenänderungen überschreiben keine individuellen Alt-Texte. Bestehende eingebettete Bilder werden nicht automatisch migriert. Keine dauerhafte Löschfunktion in der Medien-API. Nicht öffentlich betreiben.
