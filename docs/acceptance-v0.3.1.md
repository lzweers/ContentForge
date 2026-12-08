# ContentForge v0.3.1 – lokale Abnahme

## Installation
- Vorher JSON exportieren. Dev-Server stoppen. Updater mit `-CheckOnly` prüfen, dann anwenden.
- `npm test` (78 Tests), `npm run typecheck`, `npm run lint`, `npm run build`, `npm run dev`.
- Keine neue npm-Installation nötig. Versionsanzeige im Studio 0.3.1, npm-Manifeste unverändert.

## Design Studio
1. Bestehenden Entwurf öffnen: ohne Aktion bleiben bisherige Farben/Styles erhalten.
2. Oben Design Studio öffnen. „Designsystem übernehmen“ bestätigen. Titel, Texte, Reihenfolge und Bilder bleiben erhalten. Bekannte Vorlagenfarben werden global gebunden; exakt passende Northline-Standardmaße werden geerbt. Andere eigene Werte bleiben erhalten. Bei gleichen Farbwerten kann nicht erkannt werden, ob ein Wert absichtlich individuell gewählt wurde.
3. Plum und Ocean auswählen. Hero, Karten, Titel, Button und Kontaktfläche vergleichen. Ein bereits individuell anders gefärbtes Element soll seine Farbe behalten.
4. HEX-Farbe eingeben und OK drücken. Ungültigen Wert eingeben: keine Übernahme möglich. RGB-Regler und Übernehmen ausprobieren. Escape verwirft den Hex-Entwurf.
5. Globale Überschriften-Schrift, H1-Größe, Fließtext, Abstand, Radius und Button-Padding ändern. Abschnitte mit eigenen Werten behalten diese. Mobilvorschau prüfen.
6. Undo/Redo testen. CSS-Ansicht prüfen (`--cf-primary`, `--cf-font-heading`, `--cf-spacing`, etc.).
7. Zum Editor wechseln. Eine individuelle Farbe oder Schriftgröße einstellen, dann Palette ändern: Override bleibt. Ein neues Element hinzufügen: globale Defaults gelten, solange keine individuellen Werte gesetzt sind.
8. Browser neu laden und Design Studio öffnen: Werte erhalten. JSON exportieren/importieren, HTML exportieren und außerhalb des CMS öffnen. Links im Export funktionieren, Vorschau bleibt nicht navigierbar.
9. Optional JSON sichern und Reset: Northline startet bereits mit vollständig angebundenem Designsystem; auch Leere Seite übernimmt die globalen Defaults.

## Einschränkungen
- Farbauswahl über HEX, RGB-Regler und Farbfelder; kein HSV-Farbflächen-Picker in diesem Release.
- Bestehende individuelle Overrides, responsive Werte und interaktive Styles sind nicht pauschal globalisiert. Migration ist optional und als Undo-Schritt implementiert.
- Statischer ZIP-Webexport, Medienbibliothek und wiederverwendbare CSS-Klassen bleiben nächste Entwicklungsphase.
- Vollständige Next.js- und PowerShell-Abnahme erfolgt lokal.
