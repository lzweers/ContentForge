# Changelog

## v0.6.2.3 — Public Playground

- Separater statischer Next.js-Einstieg mit gemeinsamer Studio-Oberfläche, IndexedDB-Projekt-/Medien-/Vorlagenspeicher, Revisionskontrolle, Quoten und bestätigtem Reset. Keine echte Anmeldung oder Server-API im Playground.
- CI erweitert um statischen Build und echten Chromium-Abnahmetest; Hosting-Anleitung in docs/playground-deployment.md. Keine neuen npm-Abhängigkeiten oder Datenbankmigration. Statischer Production Build und reale Browser-Abnahme noch in CI zu bestätigen.

## v0.6.2.2 — Website & Page Template Library

- Neun vollständige Branchen-Websites, 21 Seitenvorlagen, visuelle Kataloge mit Suche und Kategorien, neun eigene eingebettete Branchenillustrationen. Bestehende Projekte bleiben unverändert.
- Blog mit drei CMS-Einträgen und generierten Detailseiten; gemeinsame Navigation, Footer und automatisch vorgeschlagene konfliktfreie URLs.
- Fiktive Inhalte, rechtliche Ausfüllhilfen und `noindex` für neue Branchenprojekte. Keine neue Abhängigkeit oder Datenbankmigration. Playground und kostenloses statisches Hosting folgen separat.

## v0.6.2.1 — Deployment I: Protected Staging Preparation

- Separater HTTP-Zugangsschutz vor dem loopback-gebundenen Next-Prozess, feste Origin, no-store, Header-Allowlist, nur exakter Healthcheck ohne Zugangsschlüssel. Expliziter Schlüssel und Freigabe erforderlich.
- Geschlossener Disk-Bootstrap prüft tatsächlichen Mount; erzeugt Marker nur auf leerem ContentForge-Verzeichnis. Keine Studio-/DB-Operationen im Bootstrap.
- Production-Smoke mit echter separater Testdatenbank, zufälligem Schema, temporären Medien und vier Rollen; CI führt ihn nach Build aus. Staging-Kennzeichnung im Studio.
- Keine neue Abhängigkeit, keine Datenbankmigration. Render- und echte DB-/Build-/Restore-/HTTPS-Abnahme bleiben offen. Siehe docs/acceptance-v0.6.2.1.md.

## v0.6.2 — Clean Code Engine & Quality Analyzer

- Führende Header/Nav und abschließende Footer außerhalb von main; Reihenfolge, Autorcontainer, IDs und Anker bleiben erhalten.
- Unbenutzte Klassen sowie nicht benötigte Galerie-/Details-/Zoom-Regeln werden ausgelassen; sichere benachbarte CSS-Deduplizierung, getrennte Interaktionslogik, optionale kompakte CSS-Ausgabe.
- Quality Analyzer mit tatsächlichen Exportbytes und DOM-Metriken, konkreten Hinweisen und Elementnavigation; JSON-Bericht für alle exportierten Seiten inklusive CMS-Details und seitenübergreifender Linkprüfung.
- Keine neuen Abhängigkeiten, kein Schemawechsel. Keine allgemeine Wrapper-Löschung, automatische Umbenennung von Klassen, vollständige Accessibility-/Lighthouse-Abnahme oder Staging-Freigabe. Referenzmessungen und Abnahme: docs/acceptance-v0.6.2.md.

## v0.6.1.1 — Workspace & UX Refinement

- Easy und Advanced zeigen standardmäßig denselben Elementekatalog und dieselbe Hierarchie gleichzeitig. Unabhängig einklappbar, eigene Suchfelder, kompakte Elementkarten und visuelle Sektionsvorschauen. Katalogsuche über mehrere Begriffe, deutsche und englische Synonyme sowie Typ-/Kategoriefilter.
- Beide Seitenleisten können unabhängig ausgeblendet und per Maus oder Pfeiltasten in der Breite angepasst werden. Fokusmodus stellt die vorherige Anordnung wieder her. Layout und Bearbeitungsmodus werden lokal im Browser gespeichert; Reset betrifft ausschließlich die UI.
- Canvas-Auswahl öffnet bei Bedarf die zugehörigen Hierarchiezweige und scrollt zur Auswahl. Easy bietet Schriftgröße, eigene Farben, Spalten, Abstände und weitere aufklappbare Gestaltungsoptionen. Advanced behält alle Detail-/Codewerkzeuge.
- Keine neue Abhängigkeit, kein Dokument- oder DB-Schemawechsel, keine Änderung an Rollen, APIs oder Renderer. Vollständige Nutzer-/Touch-/Accessibility-Abnahme und Security-/Staging-Gates bleiben offen.

## v0.6.1 — Smart Editor & UX

- Easy als Standard mit optionalem Navigator, vereinfachtem Inspector und Basisgestaltung; Advanced erhält die bisherigen Detail- und Codewerkzeuge.
- Kontextbezogene Canvas-Aktionen, Textbearbeitung mit expliziter Übernahme/Abbruch, direkte Bildauswahl, Sektions-Einfügezonen, Breitenregler und visueller Ziehgriff für geeignete Layouts. Geschwister-Gruppenverschiebung und Undo-/Redo-Kürzel.
- Model-Commands mit Validierung und Schutz gegen veraltete Text-/Breitenwerte; Editor-Overlay nur in interaktiver Sandbox. Katalog-Button-CSS korrigiert; Windows-Hotfix bleibt erhalten.
- Kein neues Schema, keine DB-Migration, keine Abhängigkeit. Lock/Hide, Drag-Drop-Polish, automatische Smart Layouts und vollständige Nutzer-/Sicherheitsabnahme offen. Neue Produkt-Roadmap priorisiert einfache Bedienung und sauberen Export.

## v0.6.0-rc.1 — Security & Deployment Readiness

- Windows-Hotfix: Fester Linux-Staging-Medienpfad wird plattformunabhängig exakt geprüft; zusätzliche Regression für abweichende Pfade. Keine Lockerung der Staging-Freigabe.

- Feste Origin-/Host-Prüfung, Secure-Cookies im expliziten Staging, defensive HTTP-Header, Healthcheck, Staging-Start mit DB- und Disk-Prüfung.
- Separate Testdatenbank, isolierte DB-Tests, CI-Gate und inaktive Render-Beispielkonfiguration. Lokale Daten und Konten bleiben unverändert.
- Keine öffentliche Freigabe; echte DB-/Build-/Restore-/Rollen-/Hosting-Abnahme und Abuse-Schutz offen. Siehe docs/staging-deployment.md.

## v0.6.0-alpha.3 — Cloud Media Storage

- Optionaler privater S3-kompatibler Bildobjekt-Speicher mit SigV4, pro Installation und Workspace getrennten Objektschlüsseln sowie SHA-256-Prüfung beim Upload und Lesen. Keine öffentlichen Links; lokale Medien bleiben standardmäßig erhalten.
- CLI-Synchronisierung und Integritätsprüfung aller Workspace-Medien; lokale Sicherungskopie für bestehendes Backupformat. Medienbibliothek zeigt Speichermodus.
- Keine neuen Abhängigkeiten oder DB-Migration. Provider- und DB-Abnahme offen; persistenter lokaler Datenträger weiterhin erforderlich, keine öffentliche Bereitstellung.

## v0.6.0-alpha.2 — Workspaces & Permissions

- Benannte lokale Konten mit fester Workspace-Zuordnung und vier Rollen; CLI für Anlage, Liste, Reset und Deaktivierung. Bestehender Owner und Daten bleiben in `personal`.
- Serverseitige Workspace-Filter bei allen Projekt-/Vorlagen-/Medienoperationen, projektbezogene Referenzvalidierung, getrennte lokale Medienordner. Editor- und Publisher-Arbeitsbereiche mit eingeschränkten Aktionen.
- Additive DB-Migration, neue Session- und Kontotabellen; Backupformat 2 mit Workspace-Medien. Kein Downgrade gegen migrierte Datenbank.
- Kein öffentliches Hosting, keine Web-Administration, keine Mehrfachmitgliedschaft; vollständige reale DB-/Restore-/Build-/Windows-Abnahme offen.


## v0.6.0-alpha.1 — Local Identity & Authentication

- Lokales Owner-Konto per CLI mit generiertem Passwort, scrypt-Hash, DB-gestützten widerrufbaren Sessions und Anmeldebegrenzung.
- Login-/Logout-Oberfläche und verpflichtende Sessionprüfung der Projekt- und Medien-API einschließlich Leseoperationen.
- Drei additive Auth-Tabellen. Keine neuen Abhängigkeiten; bestehende Projekte, Medien und Export bleiben unverändert.
- 11 neue lokal ausgeführte Tests und ein separater optionaler PostgreSQL-Integrationstest. Nur lokale Entwicklung; Mandantentrennung und öffentliche Sicherheitsabnahme fehlen.

## v0.5.0-rc.3 — Final Consolidation

- Optionale projektlokale Einzelbeziehungen zwischen Collections, serverseitige Integritätsprüfung, sichere Auflösung freigegebener Anzeigewerte in Vorschau und Export.
- Beziehungsauswahl im Content Manager, Entfernen von Beziehungsfeldern nach Bestätigung und Bindungsprüfung.
- Inspector in separates Modul ausgelagert, Medien-Verwendungsdaten und generierte Detailseiten memoisiert.
- 11 neue Tests. Echte PostgreSQL-/Restore-Abnahme, vollständiger Build, Windows-Updater und repräsentative Performance-Messung bleiben Release-Gates.

## v0.5.0-rc.2 — CMS Consolidation II

- Projektweite, explizit synchronisierte Abschnittsgruppen mit stabilen Root-IDs, Zielseitenwahl und Lösen der Verknüpfung.
- Projektmedien-Zuordnungen und Filter für Editor, Galerie und CMS. Gemeinsamer lokaler Speicher bleibt erhalten.
- Projekt-Hub berücksichtigt CMS-Medien beim Export. Zehn zusätzliche Regressionstests; keine neue Datenbankmigration.
- Offene Release-Gates: echte PostgreSQL-/Restore-Abnahme, vollständiger Build, Collection-Relationen, weitere Editor-Modularisierung und Performance-Messung.

## v0.5.0-rc.1 — CMS Consolidation I

- Lokaler Start mit DB-Healthcheck, DB-Status und Integritätsprüfung für Datensicherungen.
- PostgreSQL-Anwendungstabellen und lokale Medien gemeinsam sichern; Restore ausschließlich in separate Testdatenbank und separaten Medienordner.
- Projektübersicht zeigt keine veralteten Projektlisten nach fehlgeschlagenem Verbindungsversuch; Erstellung bis Reconnect deaktiviert.
- Neun neue Dateisystem-/Backup-Tests. Keine Abhängigkeiten oder DB-Migration. Final-Gate bleibt offen.

## v0.5.0-alpha.15 — Advanced Headless CMS

- Visuell entworfene Container als wiederholbare Karten- und Detailseitenlayouts mit Feldzuordnung und Vorschau.
- CMS-Medienreferenzen inklusive Auswahl, Verwendungsübersicht, serverseitiger Prüfung und statischem Export.
- Filtervergleich: enthält / beginnt mit; bestehende exakte Filter bleiben erhalten.
- Acht zusätzliche Regressionstests; keine neuen Abhängigkeiten oder Datenbankmigration.

## v0.5.0-alpha.14.1 — Advanced Components II

- Zwei neue Sektionsvorlagen: Tabs und modaler Dialog mit frei editierbaren Inhalten.
- Progressive Enhancement, Tastaturbedienung und No-JS-Fallback; alle Inhalte im Editor sichtbar.
- Hierarchiesuche mit sichtbaren Elternpfaden und Erhaltung des Einklappzustands.
- Sieben zusätzliche Regressionstests; keine neuen Abhängigkeiten oder Datenbankmigration.

## v0.5.0-alpha.14 — Components & Responsive Navigation

- Opt-in Hamburger-Menü bis 768 px mit Tastaturbedienung und No-JS-Fallback; optionaler Sticky Header.
- Native aufklappbare Inhalts- und Menügruppen mit frei editierbaren Kindern.
- Fünf neue Sektionsvorlagen (responsive Navigation, Menügruppe, Akkordeon, Preisvergleich, CTA-Banner).
- Export und Live-Demo nutzen die gleiche validierte Rendering Engine; Editor hält Kinder sichtbar.
- Neun zusätzliche automatisierte Tests, keine Abhängigkeits- oder DB-Migration.

## v0.5.0-alpha.13 — Advanced Editor Interaction

- Eigenständige Navigator-Komponente mit auf- und zuklappbaren Zweigen, Mehrfachauswahl (Strg/Shift) und Kontextmenü.
- Inline-Umbenennung mit F2, Gruppen-Duplizieren mit Strg+D und bestätigtes Gruppen-Entfernen mit Entf; gemeinsamer Undo-/Redo-Schritt.
- Gruppen-Inspector; Einzelelement-Aktionen und Drag & Drop bleiben separat.
- Acht zusätzliche Core-Regressionstests; unverändertes Midnight-Blue-Theme und keine Datenmigration.

## v0.5.0-alpha.12 — Studio Redesign

- Midnight-Blue-App-Theme mit zentralen UI-Tokens, einheitlicher Typografie und kompaktem Workspace.
- Projekte, Inhalte, Übersicht, Editor, Design Studio, Medien, Export und Dialoge im selben Theme.
- Blaue Editor-Auswahl und Drop-Markierungen; keine Änderung an Website-CSS, Besucheransicht oder Export.
- Versionsanzeige im Editor und Projekt-Hub synchronisiert; keine Datenmigration oder neuen Abhängigkeiten.

## v0.5.0-alpha.11

- Quick Remove in Navigator, Editor-Vorschau, Inspector und via Entf.
- Eine gemeinsame validierte Baumoperation mit Undo, Bestätigung bei Unterelementen und sinnvoller Folgeauswahl.
- Keine Löschaktion in Texteingaben, geöffneten Dialogen oder Besucheransicht. Keine Änderung der Datenbank oder Abhängigkeiten.

## v0.5.0-alpha.10
- Edit existing galleries in one ordered multi-selection dialog, preserving existing image identities, styles and alt text.
- Hierarchy-first navigator with collapsed quick insert tools and help; visual catalogue drag and drop remains available. Retire click-to-place mode.
- Three regression tests for gallery discovery, atomic editing and validation. No dependencies or database migrations.

## v0.5.0-alpha.9
- Content-addressed media references in managed documents; resolve before preview, visitor rendering and portable exports.
- Recoverable media archive, direct page usage labels and API reference validation.
- Independent PostgreSQL section library with optimistic revision, optional local import and project cascade deletion.
- Existing documents are not automatically migrated; local snapshots and collection image URLs remain compatible.

## v0.5.0-alpha.8
- Prominent Live-Demo actions in the studio header and editor canvas toolbar.
- Native fullscreen for the visitor shell with viewport-sized dialog fallback, exit action and retained preview iframe.
- No changes to rendering, storage, schema or dependencies.

## v0.5.0-alpha.7
- Interactive visitor snapshot with actual gallery controls, FAQ and mediated internal links, history and viewport switching. No publishing or persistence.
- Searchable visual catalogue (9 primitives + 11 section presets), independent generated instances, pointer-driven cross-frame drops with validated destinations, root drops and click fallback.
- Separate sandbox bridges for editor and visitor. No new dependencies or database migrations. Media IDs and server-side saved sections still deferred.

## v0.5.0-alpha.6
- Up to three distinct collection bindings per page, ordering, scalar sort/filter and limits. Backward-compatible with alpha.5.
- Derived detail documents with stable ID routes, preview thumbnails, and relative navigation in the full static site ZIP. Released and filtered records only.
- Append typed fields to existing collections, search records and filter by release status.
- Managed editor ZIP exports all pages including the current valid draft; no automatic save. No DB migration or new dependencies.
- Media IDs and arbitrary block bindings remain deferred.

## v0.5.0-alpha.5
- Project-scoped typed Content Collections, entry CRUD, explicit publication flags.
- Content Manager accessible from project hub and editor (save before leaving).
- One responsive generated card list per page with title, text, optional HTTPS image, and column mapping.
- Local read endpoint for released entries; static export includes only released entries.
- No database schema changes or dependencies. Media references, rich text, arbitrary block bindings, public API authorization deferred.

## v0.5.0-alpha.4
- Visual section library: eleven presets, actual rendered thumbnails, category filters and independent insertion.
- Browser-local project-scoped reusable section snapshots with validated size/count limits.
- Grid, CSS-column masonry and scroll-snap slideshow layouts with optional exported controls and existing lightbox.
- No new dependencies or database migrations. Media IDs, server-side template storage and nested navigation deferred.

## v0.5.0-alpha.3
- Project overview with rendered homepage thumbnail and prominent edit entry.
- In-editor page switch and creation, save-before-switch with conflict handling.
- Nine page templates with actual sandboxed HTML/CSS thumbnails in project colors.
- Opt-in shared header/footer sourced from homepage; flat ID-based menu manager.
- Multi-page export resolves shared layouts. Legacy pages remain independent.
- No new dependencies or database schema changes. Nested menus, media references and dynamic content deferred.

## v0.5.0-alpha.2
- PostgreSQL project aggregate and local project API with revision checks.
- Project and page management, explicit legacy import, debounced autosave.
- Shared global design and CSS classes, multi-page static ZIP export.
- Docker Compose, optional real PostgreSQL integration test.
- Shared layouts, asset references and cloud storage deferred.


## v0.5.0-alpha.1 – Local Media Library
- Persistenter lokaler Medien-Store mit getrennten Binärdaten und Metadaten, SHA-256-Deduplizierung, Limits und lokaler API.
- Medien-Workspace, Mehrfachupload, Drag & Drop, Suche, Ordner, Metadaten und Auswahl-Dialog.
- Einzelbild- und Grid-Galerie-Integration mit portablen Bild-Snapshots für bestehende JSON-/ZIP-Exporte.
- 11 neue Tests für Store, API und Dokumentintegration.
- Noch keine PostgreSQL-/Cloud-Anbindung, Benutzerkonten, Mehrseitenverwaltung oder referenzbasierte Medien. Nur lokale Entwicklung.

## v0.4.0 – Static Export & Advanced Components

- ZIP32-Export mit CRC32, eigenständigen HTML/CSS/optionalen JS-Dateien und deduplizierten lokalen Assets.
- Export- und SEO-Workspace mit strukturellen Prüfhinweisen, Canonical, noindex und Sitemap.
- Wiederverwendbare CSS-Basisklassen mit individuellen Overrides.
- Lokaler Rasterbildimport, FAQ, Galerie mit Dialog, semantische Navigation, zweite Website-Vorlage.
- JS-Quellcode-Ansicht; bestehender Design Studio Hotfix enthalten.
- 15 zusätzliche Core-Regressionstests. Keine neuen npm-Abhängigkeiten.

## 0.3.1 — Global Design Studio
- Eigenständiger Design-Workspace mit fünf Paletten, acht Farb-Tokens, globaler Typografie, Abständen, Radien und Button-Padding.
- Integrierter HEX-/RGB-Farbeditor mit Bestätigung und Undo, auch für einzelne Komponenten.
- Explizite Migration bekannter Vorlagenwerte, individuelle Overrides bleiben erhalten; neue Testwebsites und Bausteine übernehmen globale Defaults.
- 78 Core-Tests bestanden, Core-Typecheck und TSX-Syntax geprüft; isolierte Chromium-Prüfung von Preview und Export für Ocean und Plum einschließlich Mobilansicht. Vollständiger Studio-Build, Lint und PowerShell-Ausführung offen.
- ESLint-Warnung zu colorKeys im Quellcode adressiert; keine Änderungen an npm-Abhängigkeiten.

## 0.3.0 — Visual Interaction & Responsive Design
- Pointer-basiertes Verschieben im Navigator und in der isolierten Vorschau; direkte Auswahl und Platziermodus.
- Erweiterte CSS-Eigenschaften, globale Farb-Tokens, Tablet-/Mobil-Overrides, Hover/Fokus und Übergänge mit Reduced-Motion-Regel.
- Schema v1 bleibt abwärtskompatibel; lokaler Speicherschlüssel und npm-Abhängigkeiten unverändert.
- 67 Core-Tests; isolierte Browserprüfungen erfolgreich, vollständige Studio-Abnahme offen.

## 0.2.0 — Visual Page Builder
- Bausteine und drei zusammengesetzte Sektionen hinzufügen, verschieben, verschachteln, duplizieren und löschen.
- Navigator Drag & Drop und tastaturbedienbare Alternativen; Kopieren/Einfügen, Undo/Redo (40 Schritte).
- Leere Seite, lokale gültige Entwürfe, JSON-Import/Export, Easy/Advanced-Modus.
- Auswahlumrandung ausschließlich in der isolierten Vorschau.
- 53 Core-Tests bestanden; Studio-Browserabnahme offen.
- Abhängigkeiten und Paketmanifest-Versionen unverändert.

## 0.1.1 — Preview isolation hotfix
- Editor-Vorschau ohne navigierbare Links; normale Links bleiben im Export erhalten.
- Blau-weiße Unternehmenswebsite als klar abgegrenztes Testprojekt; Start in der Übersicht.
- Regressionstests für Vorschau-Navigation und Export.
- Paketversionen und Abhängigkeiten bleiben für diesen Hotfix unverändert.

## 0.1.0 — Foundation & Document Engine
- Framework-neutraler TypeScript-Dokumentkern mit Schema v1, acht Bausteintypen und Validierung.
- HTML/CSS-Generator, responsive Regeln, restriktive iframe-Vorschau und statischer Export.
- Editorial-Studio-Oberfläche mit Navigator, Inspector, Übersicht und Quellcode-Ansicht.
- Fiktive Northline-Demo und eigenständige Export-CLI.
- 28 Core-Tests bestanden; vollständige Studio-Abnahme offen (npm-Registry nicht erreichbar).
