# v0.6.2 — Clean Code Engine & Quality Analyzer

## Benutzung

- Unter **Export & SEO** zeigt der Quality Analyzer die aktuelle Seite einschließlich gemeinsamer und dynamisch erzeugter Bereiche an. Die Größen beziehen sich auf den formatierten Einzelseiten-Export; bei Mehrseiten-ZIPs ändern relative Linkpfade die tatsächliche HTML-Größe. Fehlende Medien werden als Messfehler gemeldet, nicht durch einen erfundenen Messwert ersetzt.
- Prüfhinweise mit bearbeitbarer Element-ID besitzen einen Link zurück in den Editor. Generierte CMS-Elemente oder gemeinsam genutzte Inhalte sind an ihrer Quelle zu bearbeiten.
- Zwei ZIP-Optionen: formatiert (Standard) oder kompaktes CSS. HTML und JS bleiben gleich; keine Studio-Runtime nötig. Der JSON-Bericht `quality-report.json` enthält Messwerte für Einzel- oder alle tatsächlich exportierten Seiten, inklusive generierter Details. Externe Bilder bleiben externe Referenzen.
- Messwerte: unkomprimierte UTF-8-Bytes der HTML-/CSS-/JS-Dateien, lokale Asset-Bytes, HTML-Elementzahl (innerhalb body, ohne Script), maximale Tiefe ab body, div-Anzahl, doppelte IDs, main-Anzahl, Bilder, leere Alt-Texte und externe Bilder. Gemessen wird statisch vor JS-Enhancement. Die Analyse ist für unseren validierten Generator ausgelegt, kein allgemeiner HTML-Parser oder WCAG-/Lighthouse-Audit. Leere Alt-Texte können für dekorative Bilder korrekt sein.

## Renderer-Entscheidungen

- Führende Header-/Navigationselemente und abschließende Footer werden auf oberster Ebene außerhalb von main ausgegeben. Ungewöhnliche Reihenfolgen werden nicht automatisch verändert; es gibt Hinweise. Alle Dokument-IDs, Anker und bewusst angelegten Container bleiben erhalten.
- Unbenutzte benannte CSS-Klassen werden nicht emittiert. Identische unmittelbar aufeinanderfolgende Deklarationen werden innerhalb derselben CSS-Ebene gruppiert, ohne Kaskadenreihenfolge oder unterschiedliche Pseudozustände zu vermischen. Galerie-, Zoom- und Details-Regeln werden bedarfsgerecht erzeugt. Die bestehenden Klassenreferenzen und ihre Spezifität bleiben unverändert.
- Zoom, Slideshow, Tabs und Dialoge werden nur mit der jeweils verwendeten JS-Logik erzeugt. Native FAQ benötigen kein JS. Dateiname gallery.js bleibt aus Kompatibilitätsgründen erhalten. Kein allgemeiner HTML-/JS-Minifier.
- Keine automatische Entfernung authorierter divs: auch ungestylte Container können Grid-/Flex-Items, Anker oder für spätere Änderungen wichtig sein. Semantische Komponenten, lesbarere automatische Klassennamen und weitere Wrapper-Optimierung folgen nur nach einem gezielten Modell-/Layout-Audit.

## Messung gegen v0.6.1.1

Dieselben Dokumentinstanzen wurden mit beiden Renderer-Versionen exportiert; lokale Assets werden aus HTML ausgelagert. Unkomprimierte Bytes, keine Netzwerk-/Performance-Messung. Aktuelle Ergebnisse reproduzierbar mit `npm run example:quality`.

| Referenz | HTML vorher / nachher | CSS vorher / nachher / kompakt | JS vorher / nachher |
|---|---:|---:|---:|
| Northline | 3053 / 3053 | 5211 / 3654 / 3200 | 0 / 0 |
| Vertex | 7071 / 7059 | 6506 / 5487 / 4922 | 2313 / 1179 |
| Components (Vertex + Masonry, Slideshow, Tabs, Dialog, Footer) | 13270 / 13252 | 10091 / 9535 / 8622 | 5214 / 5215 |

Northline: 32 Inhaltselemente, max. Tiefe 6, 9 divs, 0 doppelte IDs, 4798 lokale Bildbytes. Die Anzahl bewusst angelegter Elemente wurde nicht reduziert. Kein gemessener Vergleich mit WordPress oder Elementor.

## Abnahme

- Automatisiert: CSS-Kaskade und Pseudozustände, unbenutzte Regeln, semantische Landmark-Reihenfolge, bedarfsgerechte Interaktionsmodule, unveränderte Anker und Container, Byte- und DOM-Messwerte, konkrete Prüfhinweise, kompaktes CSS, Mehrseiten-/CMS-Export inklusive fehlender seitenübergreifender Anker und Ausschluss von Entwürfen.
- Chromium-Vergleich (isolierter Test): Northline, Vertex und Components bei 1440, 1024, 768, 390 px, alter Renderer / neuer Renderer / kompakt. Positions-/Größenvergleich aller cf-IDs und ausgewählter berechneter CSS-Eigenschaften; DOM-Zähler gegen Browser-DOM verglichen. HTML, CSS und Bilder inline in die Testseite geladen, weil Dateinavigation hier blockiert war. JS-Enhancement getrennt mit Zoom, Tabs-Tastatursteuerung, Dialog und Slideshow geprüft.
- React-Studio mit simulierten APIs und Browser-Speicher: Quality Analyzer, Navigation zum bemängelten Bild, Easy-/Advanced-Panels, Textbearbeitung und Undo, Download und Überprüfung des tatsächlichen kompakten ZIPs.
- Lokal erforderlich: npm test, typecheck, lint, build; eigene bestehende Websites, insbesondere komplexe Layouts und gemeinsame Bereiche, mobil prüfen. DB-/Rollen-/Restore-/Security-/Hosting-Gates aus docs/staging-deployment.md bleiben bestehen. Kein Deployment und keine Produktionsfreigabe in diesem Update.
