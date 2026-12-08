# Alpha.13 – Advanced Editor Interaction / Abnahme

Voraussetzung: Alpha.12 inklusive PS5.1-Updater-Fix installiert, Datenbank und Medien separat gesichert, Entwicklungsserver gestoppt. Quellcode-Update ohne npm install oder Datenmigration. Nur lokal betreiben.

## Installation
- [ ] Updater mit `-CheckOnly` prüfen; erst danach installieren.
- [ ] `npm test` (172 bestanden / 1 PostgreSQL-Test übersprungen ohne Testdatenbank).
- [ ] `npm run typecheck`, `npm run lint`, `npm run build`, `npm run dev`.
- [ ] Versionsanzeige im Hub und Editor: alpha.13.

## Editor
- [ ] Navigator: Zweig einklappen und wieder ausklappen; Inhalte bleiben unverändert.
- [ ] Strg+Klick wählt getrennte Elemente; erneut klicken nimmt das Element aus der Auswahl.
- [ ] Shift+Klick wählt sichtbare Zeilen zwischen aktivem und geklicktem Element.
- [ ] Rechtsklick auf ein Element öffnet Aktionen; Escape / außerhalb klicken schließt das Menü.
- [ ] F2 bei Einzelauswahl im Studio-Fenster startet Inline-Umbenennen; Enter übernimmt, Escape / Fokusverlust bricht ab.
- [ ] Strg+D dupliziert Einzel-/Mehrfachauswahl. Jede Kopie hat neue IDs; ein Undo macht die gesamte Aktion rückgängig.
- [ ] Entf entfernt eine Mehrfachauswahl erst nach Bestätigung. Abbrechen verändert nichts. Ein Undo stellt alle Teilbäume wieder her.
- [ ] Elternteil + Kind auswählen: Teilbaum nur einmal duplizieren oder entfernen.
- [ ] Texteingaben, Dialoge und Live-Demo lösen keine Studio-Shortcuts aus.
- [ ] Drag & Drop bei Einzelauswahl sowie zeilenweises Löschen und Canvas-Löschen weiterhin testen.
- [ ] Klick in der Vorschau setzt Mehrfachauswahl zurück; Vorschau markiert nur das aktive Element.
- [ ] PostgreSQL-Autosave, Neuladen, Medienreferenzen und Website-ZIP-Export prüfen.

## Prüfungen in der Entwicklungsumgebung
- 172 automatisierte Tests bestanden, 0 Fehler, 1 PostgreSQL-Integrationstest übersprungen.
- Core-/Studio-TypeScript und ESLint bestanden.
- Isolierter Chromium-Test des echten React-Frontends mit simulierten APIs und Browser-Speicher; Mehrfachauswahl, Kontextmenü/Escape, F2/Enter, Strg+D, Entf/Bestätigung, Undo, Ein-/Ausklappen und Schutz von Texteingaben überprüft. Kein vollständiger Next.js-/PostgreSQL-End-to-End-Test.
- Windows PowerShell, vollständiger Next.js Production Build und echter PostgreSQL-Betrieb lokal zu prüfen.

## Grenzen
Gruppenverschieben, Mehrfach-Styling, Copy/Paste für Gruppen, Sperren/Ausblenden, Suche, Direkttext und Resize folgen separat. Die neuen Shortcuts gelten im Studio-Fenster, nicht im isolierten Website-iframe; bestehendes direktes Entfernen im iframe bleibt eine Einzelaktion. Klappzustand und Auswahl sind temporärer UI-Zustand, nicht Teil des Website-Dokuments. Keine Änderungen am Renderer oder an der Datenbank.
