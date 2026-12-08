# ContentForge v0.4.0 – lokale Abnahme

Voraussetzung: v0.3.1 inklusive TypeScript-Hotfix; JSON-Entwurf sichern. Server stoppen, Updater mit -CheckOnly und danach regulär ausführen. Abhängigkeiten und package-lock.json unverändert.

## Automatisierte Abnahme

- [ ] `npm test` – 93 Core-Tests erwartet.
- [ ] `npm run typecheck`
- [ ] `npm run lint`
- [ ] `npm run build`
- [ ] `npm run example` – Northline und Vertex ZIP unter examples/generated.

## Bestehendes Projekt & Design

- [ ] Lokaler Entwurf wird unverändert geladen; Design Studio, Palette und responsive Einstellungen funktionieren.
- [ ] Auswahl und Drag & Drop im Navigator sowie in der Vorschau, Undo/Redo, JSON-Sicherung und Wiederherstellung.

## Klassen

- [ ] Advanced wählen, Container gestalten, unter Wiederverwendbare CSS-Klasse einen eindeutigen Namen (z. B. service-card) eingeben, Stile als Klasse speichern.
- [ ] Auf anderen Container anwenden; vorhandene individuelle Basis-Werte gegebenenfalls zurücksetzen, damit die Klasse sichtbar wird.
- [ ] Neue Eigenschaft im Inspector setzen und Änderungen in Klasse übernehmen; andere verbundene Elemente ohne eigene Overrides ändern sich.
- [ ] Individuelle Werte behalten Vorrang; Klasse lösen & Stile behalten; Undo.

## Bilder und Komponenten

- [ ] Bild wählen, Lokales Bild auswählen; echtes PNG/JPEG/WebP, Alt-Text eingeben.
- [ ] Ungültige Datei und Datei >8 MB werden abgelehnt; prüfen, ob der Entwurf nach Neuladen erhalten bleibt.
- [ ] Neue Sektionen Navigation, Galerie, FAQ einfügen. FAQ-Frage und Antwort bearbeiten.
- [ ] Bildzoom aktivieren und exportieren (Vorschau enthält keine ausführbare Galerie).
- [ ] Übersicht → Vertex-Vorlage laden; vorher JSON sichern. Mit Undo zum alten Entwurf zurückkehren.

## Export & SEO

- [ ] Metadaten, Sprache und Canonical mit tatsächlich eigener URL oder fiktiver Test-URL konfigurieren.
- [ ] Ungültige Canonical-URL zurückweisen; noindex setzen und später zurücknehmen.
- [ ] Fehlenden Anker oder leeren Titel erzeugen und Hinweis sehen; korrigieren.
- [ ] ZIP herunterladen, vollständig entpacken; index.html in einem Browser öffnen. CMS stoppen, Website funktioniert weiter.
- [ ] Bilddateien vorhanden, keine data-URLs bei lokalen Bildern, CSS separat, optional gallery.js, Manifest und README.
- [ ] FAQ öffnen/schließen, Bildzoom per Klick und Escape schließen, Tastaturfokus prüfen. Desktop und Mobil.
- [ ] ZIP ohne Galerie/Zoom enthält kein gallery.js; Sitemap nur bei Canonical und ohne noindex.
- [ ] Externe Bild-URLs sind nicht offline verfügbar; andere Seiten müssen im Zielhosting selbst vorhanden sein.

## Nachweis dieser Version

Erstellt mit Node 22.16 und TypeScript 5.8.3: 93 Core-Tests, Core-Typecheck und TSX-Syntax-/className-AST-Prüfung. Python zipfile CRC-Prüfung. Isolierter Chromium-Test (aus ZIP extrahierte HTML/CSS/JS/Bilddaten via set_content) für native FAQ, Bildzoom/Escape/Fokus, gemeinsame CSS-Klassen und individuelle Overrides, Mobil-Grid sowie isolierte Vorschau. Direkte Datei- und localhost-Navigation ist in der Entwicklungsumgebung gesperrt. Kein vollständiger Next.js-/ESLint-/PowerShell-Test in dieser Umgebung; npm-Pakete nicht im Offline-Cache verfügbar. Upload-UI und Studio-Interaktionen lokal prüfen.
