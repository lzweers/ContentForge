# v0.6.1 – Smart Editor & User Experience

Basis: v0.6.0-rc.1 inklusive Windows-Fix. Keine DB-Migration oder neue Abhängigkeit. Vorher Anwendungsbackup erstellen. Konten, Projekte und bestehende Dokumente werden nicht migriert.

## Lokale Abnahme

1. `npm test`, `npm run typecheck`, `npm run lint`, `npm run build` und `npm run dev:local`. Mit bestehendem Konto anmelden; Website öffnen und bearbeiten.
2. Easy: Navigator ist standardmäßig ausgeblendet. „Struktur anzeigen“ öffnet ihn, Advanced bietet alle ursprünglichen Einstellungen und Code-Tabs. Modi ändern das Modell nicht.
3. Überschrift, Absatz, Button oder Link doppelklicken. Textfeld direkt am Element öffnen. Text eingeben, übernehmen (auch Strg+Enter) oder mit Esc/Abbrechen verwerfen. Ein Undo muss den ursprünglichen Wert wiederherstellen, Redo den neuen. HTML-Zeichen bleiben normaler Text. Während des Textdialogs keine anderen Studio-Aktionen; Autosave pausiert. Unbestätigter Text ist kein gespeicherter Entwurf und kann z. B. bei Reload/Sitzungsablauf verloren gehen.
4. Bild auswählen und „Bild wechseln“ anklicken. Bibliothek öffnen, Bild auswählen und übernehmen. Bestehende Medien- und Rollenregeln bleiben aktiv.
5. Plus-Zone vor einem lokalen Seitenblock bzw. am Ende anklicken. Vorlage auswählen und bestätigen. Neue Sektion muss an dieser Position erscheinen; Undo entfernt die neue Sektion in einem Schritt. Auch leere Seite prüfen.
6. Abschnitt/Container/Bild wählen. Breitenregler verwenden; Ziehgriff am rechten Rand bei geeigneten Layouts. Ziehgriff wird bei Grid-Eltern bewusst nicht angeboten; Breitenregler bleibt. Die Basis-, Tablet- und Mobilansicht bearbeiten jeweils die entsprechende Style-Ebene. Bestehende Max-Width-, Grid-, Flex- und Responsive-Regeln können die sichtbare Breite begrenzen; Desktop-Viewport ist weiterhin abhängig von verfügbarer Fläche. Tablet 900 px, Mobil 390 px, bei Bedarf horizontal scrollen. Keine Pixelpositionierung oder freie Skalierung.
7. Mehrere Geschwister im Navigator per Strg/Shift auswählen und gemeinsam hoch/runter verschieben. Reihenfolge und Teilbäume bleiben erhalten; gemischte Eltern werden abgelehnt. Gruppen-Duplizieren/Entfernen weiterhin möglich. Strg+Z / Strg+Y / Strg+Shift+Z im Studio und in der Vorschau, nicht in Texteingaben. Bestehendes Drag & Drop prüfen.
8. Gemeinsame Layoutbereiche und generierte CMS-Inhalte bleiben an ihrer Quelle zu bearbeiten; zentrale Menütexte nicht per direktem Texteditor ändern. Export und Live-Demo dürfen keine Smart-Editor-Controls enthalten. Speichern und neu öffnen.

## Nachweis dieses Updates

- 278 bestandene automatisierte Tests, 0 Fehler, 3 echte DB-Integrationstests übersprungen (keine Test-DB). Neun neue Tests: Text und History, veraltete Werte, Grenzwerte, responsive Breite, Kontext, Einfügen, Gruppenverschiebung, Export-Isolation, zentrale Menütexte.
- Core-/Studio-TypeScript und ESLint bestanden (direkte Node-Aufrufe aus vorhandenen Abhängigkeiten). Chromium mit tatsächlichem React-Studio, webpack-Bundle, synthetischem Projekt und simulierten API-Antworten: Easy/Advanced, direkte Texteingabe/Abbrechen, Undo/Redo, responsive Breite, Vorlagen-Einfügen und Undo, Medien-Dialog öffnen, visueller Ziehgriff. Kein echter DB-/Medien-Upload in diesem Browser-Test.
- Production Build, Windows-PowerShell, echte Datenbank-/Restore-/Rollen-/Hosting-Abnahme nicht bestätigt. Kein öffentliches Hosting. Sicherheits- und Staging-Gates unverändert.

## Noch offen

Lock/Hide, weitere Drag-Drop-Verbesserungen, freie Höhen-/Padding-Anfasser, Rich Text/FAQ-Direktbearbeitung, vollständige Tastatur-/Touch-/Screenreader-Abnahme, echte Vergleichstests mit Anfängern, Smart Layouts/Website-Assistent und Clean Code Engine. Diese Version verändert den HTML/CSS/JS-Export nicht absichtlich; neue UI-Overlays sind rein editorseitig. Kein gemessener Clean-Code- oder Performancevorsprung gegenüber anderen Buildern.
