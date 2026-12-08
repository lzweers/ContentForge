# Local Media Library – Abnahme

## Setup
- [ ] v0.4.0 → v0.5.0-alpha.1 Updater mit `-CheckOnly` prüfen, anschließend ausführen.
- [ ] `npm test` (104 Tests erwartet), `npm run typecheck`, `npm run lint`, `npm run build`.
- [ ] `npm run dev`; lokal `http://localhost:3002` öffnen.

## Medienbibliothek
- [ ] Arbeitsbereich Medien öffnen; zwei bis vier kleine PNG/JPEG/WebP-Dateien gleichzeitig hochladen.
- [ ] Weitere Datei per Drag & Drop hinzufügen. Ordner vor Upload vergeben.
- [ ] Erneuter Upload identischer Datei erzeugt keinen zusätzlichen Eintrag (optimierte Bytes müssen identisch sein).
- [ ] Suche und Ordnerfilter testen, Metadaten bearbeiten und speichern.
- [ ] Browser neu laden, Entwicklungsserver stoppen und neu starten: Bilder und Metadaten bleiben erhalten.
- [ ] SVG oder Datei >8 MB wird abgelehnt; Fehlermeldung sichtbar.

## Editor
- [ ] Im Editor ein Bildelement wählen; „Aus Medienbibliothek auswählen / hochladen“ öffnen.
- [ ] Vorhandenes Bild auswählen, übernehmen, Alt-Text kontrollieren.
- [ ] „Galerie aus Medienbibliothek +“ im Navigator anklicken; mehrere kleine Bilder in bestimmter Reihenfolge auswählen.
- [ ] Neue Galerie erscheint am Seitenende. Reihenfolge stimmt; Grid-Spalten/Gap im Advanced Inspector bearbeiten.
- [ ] Undo/Redo, bestehende globale Design-Einstellungen und Vorschau prüfen.
- [ ] JSON und Website-ZIP exportieren; ZIP entpacken und unabhängig öffnen. Galeriezoom testen.
- [ ] Aus Bibliothek löschen: bereits eingefügte Bilder bleiben als Snapshot erhalten.
- [ ] Große Galerieauswahl, die das Dokumentlimit überschreitet, wird vor dem Einfügen abgelehnt.

## Grenzen und Datenschutz
Nur lokaler Einzelbenutzerbetrieb, keine Cloud oder echte Kundendaten. Keine Authentifizierung. Das Medienverzeichnis separat sichern. Bibliothek speichert optimierte Rasterbilder, nicht Originale. Keine vollständige serverseitige Bilddecodierung oder Malwareprüfung. Bibliotheksdateien sind von Website-Snapshots getrennt. Grid-Galerie neu erstellen, nicht vorhandene Galerie als Ganzes ersetzen. Keine Masonry/Slideshow. Entwürfe bleiben im Browser. PostgreSQL, echte Medienreferenzen und Cloud-Adapter folgen.

## In der Erstellungsumgebung geprüft
104 Node-Tests, Core-Typecheck, separater Typecheck von Store/API/Medienauswahl/Bildverarbeitung, TSX-Syntaxprüfung. Vollständiges Next.js, ESLint, PowerShell und Browserintegration lokal noch offen.
