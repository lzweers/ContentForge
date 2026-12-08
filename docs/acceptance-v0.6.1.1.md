# v0.6.1.1 — Workspace & UX Refinement

## Lokale Bedienungsprüfung

1. Nach Anmeldung eine vorhandene Website öffnen. Easy zeigt Navigator links, Canvas mittig, Inspector rechts. Katalog und Hierarchie sind standardmäßig beide geöffnet. Bei gespeicherter abweichender Anordnung `Layout zurücksetzen` wählen.
2. Katalogsuche: `Foto`, `image`, `CTA`, `Hero` sowie eine nicht passende Eingabe testen. Kategorie und Elemente/Sektionen filtern. Bei Texteingabe werden frühere Typ-/Kategoriefilter auf Alle gesetzt, damit Ergebnisse nicht versehentlich verborgen sind. Filter können danach erneut gesetzt werden.
3. Einen Baustein per Einfügen hinzufügen, danach Undo. Einen Baustein aus der Karte auf den Canvas ziehen, danach Undo. In der Quellcode-Ansicht ist Ziehen deaktiviert; Einfügen schaltet zurück zur Vorschau.
4. Hierarchie- und Katalog-Überschrift jeweils einzeln einklappen. Beide Suchfelder sind unabhängig. Einen Zweig in der Hierarchie schließen, dann ein darin befindliches Element im Canvas auswählen: Der Pfad öffnet sich und die Auswahl wird sichtbar. Bei unpassendem Hierarchiefilter wird dieser für eine neu gewählte Canvas-Auswahl zurückgesetzt. Auch erneutes Anklicken desselben Canvas-Elements öffnet den Pfad.
5. Zwischen Easy und Advanced wechseln: Beide behalten dieselbe Hierarchie, den Katalog und das Dokument. Easy bietet häufige Eigenschaften (Schriftgröße, Farbe, Anordnung, Abstände); weitere Gestaltung aufklappen. Advanced bietet die bisherigen vollständigen Design- und Quellcode-Werkzeuge. Schriftgröße in Easy ändern und rückgängig machen; Direktbearbeitung im Canvas ebenfalls prüfen.
6. Linke und rechte Trennlinie ziehen. Mit Tab fokussieren; Links/Rechts-Pfeile ändern die Breite, Home/End wählen Grenzen. In schmalen Viewports werden die Paneele begrenzt, unter 851 px untereinander angeordnet; Ziehgriffe sind dort nicht verfügbar. Navigator und Inspector unabhängig ausblenden. Fokus aktivieren und beenden; die vorherige Anordnung bleibt erhalten.
7. Browser neu laden und Editor erneut öffnen. Die Anordnung, Breiten und der Bearbeitungsmodus sollten erhalten sein. `Layout zurücksetzen` stellt die Standardansicht einschließlich Easy wieder her, ohne Projektinhalte zu verändern. Der temporäre Fokusmodus wird nicht dauerhaft gespeichert.
8. Vorhandenes Projekt speichern, öffnen, exportieren; Daten, Rollen und bisherige UI-Funktionen unverändert. Kein Backend-, Dokument- oder Export-Schemawechsel.

## Prüfumfang und Grenzen

- Automatisierte Regressionstests für Präferenzvalidierung, Breitenlimits, Suchbegriffe/Filter und Hierarchiepfade. Chromium-Test des tatsächlichen React-Editors mit simulierten API-Antworten und einem Speicherersatz für blockierten Browser-Origin: Katalog, Hierarchie, Auswahl, Einfügen/Undo, Drag & Drop, direkte Textbearbeitung, Typografie, Moduswechsel, Resize, Fokus und Wiederladen der Präferenzen.
- Browserpräferenzen enthalten nur UI-Einstellungen und gelten pro Browser-Origin, nicht pro Benutzerkonto. Der echte lokale Browser-Speicher und das vollständige Next.js-/Windows-/PostgreSQL-System sind bei der lokalen Abnahme zu prüfen.
- Keine frei andockbaren oder vertikal ziehbaren Panels, keine vollständige Touch-/Accessibility-Abnahme. Automatische Layouts, Lock/Hide, weitere Interaktionsverbesserungen und Code Quality Analyzer bleiben Folgearbeit. Die Sicherheitsgates für Staging/Render bleiben unverändert.
