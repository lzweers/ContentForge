# Abnahme – ContentForge v0.5.0-alpha.7

## Voraussetzungen
- Alpha.6, Node/npm, Docker/PostgreSQL wie bisher; keine zusätzlichen Pakete oder Migrationen.
- `npm run db:up`, `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`, `npm run dev`.
- Für den DB-Integrationstest `CF_TEST_DATABASE_URL` auf die lokale Testdatenbank setzen.

## Live-Demo
1. Projekt mit Startseite und Unterseite öffnen; interne Menülinks einrichten.
2. Einen Text im Editor verändern; bei ausgeschaltetem Autosave **Live-Demo** öffnen. Der aktuelle Text muss sichtbar sein. Die Demo darf kein Speichern erzwingen.
3. Links zwischen bekannten Seiten anklicken; Zurück/Weiter und Seitenauswahl testen. Lokale Anker müssen zum Element scrollen. Externe Links oder unbekannte Pfade zeigen einen Hinweis.
4. FAQ öffnen, Galeriezoom öffnen/schließen, Slideshow vor/zurück. Desktop, Tablet, Mobil auswählen; Hover- und Focus-Stile prüfen.
5. Eine freigegebene Collection mit Detailseiten testen. Entwürfe dürfen nicht angezeigt werden. Die Vorschau darf keine Änderungen im Editor erzeugen.
6. Demo schließen, weiterbearbeiten, ZIP exportieren: im Export darf kein Vorschau-Bridge-Code enthalten sein.

## Elementekatalog
1. Editor → Elementekatalog öffnen. Suche und Filter (Alle / Elemente / Sektionen, Kategorie) testen.
2. Bild, Button, Hero und Galerie ansehen. Globale Farbe ändern und Katalog erneut öffnen: gerenderte Miniaturen verwenden die Projektfarben.
3. Karte (Vorschau/Name, nicht Einfügen-Button) ziehen. Obere Kante = davor; untere Kante = danach; Mitte eines Containers = hinein. Grün markiert die Zielposition.
4. Auf leerer Seite ablegen; außerhalb der Vorschau loslassen; gemeinsames Layout und generierte Datenliste als Ziel versuchen. Nur gültige bearbeitbare Ziele dürfen angenommen werden.
5. Je zwei gleiche Bausteine einfügen, Undo/Redo prüfen, Seite wechseln und Persistenz prüfen. Click-Fallback über Einfügen, bestehende eigene Vorlagen im Vorlagendialog prüfen.
6. Katalog schließen und normales Ziehen im Navigator und innerhalb des Editors erneut testen.

## Grenzen
- Keine Veröffentlichung, externe Navigation und reale Formulare/Serveraktionen deaktiviert bzw. nicht vorhanden. Externe HTTPS-Bilder benötigen weiterhin eine Verbindung. Keine Auto-Scroll-Funktion beim Katalog-Drag; bei längeren Seiten vorher zur Zielposition scrollen. Die bestehenden eigenen Vorlagen sind noch im separaten Dialog. Kein Zugriff auf öffentliche Kundenkonten.
- Vollständige Browser-/React-/Next.js-Abnahme und PowerShell unter Windows bleiben lokal erforderlich. Isolierter Chromium-Test prüfte die tatsächliche Renderer-Bridge und einen äquivalenten Parent-Pointer-Handler, nicht die vollständige Studio-App.
