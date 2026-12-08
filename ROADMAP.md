# ContentForge — Entwicklungsfahrplan

Planungsstand: 8. Dezember 2026 | Zielrelease: v1.0.0 | Status: geplant

> Build visually. Own your code.

## Verbindliche Produktprioritäten ab v0.6.1

**Simple to build. Clean by design. Yours to own.** Anfänger sollen ohne Code eine Website bauen können; Entwickler sollen den exportierten Code nachvollziehen und unabhängig betreiben können. Easy, Advanced und später Developer Mode verwenden dasselbe Dokumentmodell. Modi verleihen keine zusätzlichen Benutzerrechte. Unreal-inspirierte Hierarchie, Inspector, Tastaturkürzel und Viewport bleiben; Blueprint-/Node-Programmierung ist kein v1.0-Gate und wird nur für konkrete Anwendungsfälle nach v1.0 bewertet.

| Reihenfolge | Meilenstein | Umfang und Abnahmekriterien |
|---|---|---|
| 1 | v0.6.1 Smart Editor & UX | Direktes Textbearbeiten, Kontextleiste, Bildwechsel, Einfügezonen, Breitenänderung, Easy/Advanced, Gruppenoperationen und History. Lock/Hide, weitere Drag-and-Drop-Verbesserungen und vollständige Tastatur-/Touch-Abnahme bleiben Folgearbeit. |
| 1a | v0.6.1.1 Workspace & UX Refinement | Gemeinsamer sichtbarer Katalog und Hierarchie in Easy/Advanced, separate Suche, aufklappbare Panels, Breitenanpassung, Fokusmodus, Browserpräferenzen, synchronisierte Auswahl, progressive Gestaltung. |
| 2 | v0.6.2 Clean Code Engine | Renderer-Audit mit Referenzexporten; semantisches HTML, sichere Wrapper-Reduktion ohne Layoutregression, stabile lesbare Klassen, CSS-Deduplizierung, bedarfsgerechtes JS, formatierter und optional minimierter Export; Quality Analyzer mit DOM-Tiefe, Elementanzahl, Dateigrößen, IDs, Alt-Text und zugänglichen Hinweisen. |
| 3 | v0.6.2.2 Website & Page Template Library | Neun vollständige Beispiel-Websites, 21 Seitenvorlagen, visuelle Auswahl, Suche und CMS-Blog. |
| 3a | v0.6.2.3 Public Playground | Kostenloser browserlokaler Demo-Modus, isolierte Daten, sichere Vorschau, Export, Reset, keine Server-Secrets oder Kundendaten. Statisches Hosting erst nach Abnahme. |
| 3b | Deployment I | Kostenloser statischer Playground (Render oder Alternative) innerhalb Freikontingent. Vollständiges geschütztes Cloud-Staging später, nur nach Restore-, Sicherheits-, Abuse-, HTTPS- und Hosting-Abnahme und Zustimmung zu Kosten. Kein `next dev` im Internet. |
| 4 | v0.6.3 Smart Layouts & Quick Start | Responsive Layouts, Vorlagen-/Sektionsbibliothek, Markenkit, Website-Assistent, Onboarding, Live-Komponenten mit kontrollierter Synchronisierung, offene Editor-Verbesserungen. |
| 5 | v0.7 Integration Hub | REST, Secrets, Mapping, Sync, Cache und Fehlerzustände, simulierte Recruiting-Integration; echte externe APIs nur autorisiert. |
| 6 | v0.8 Developer Studio | Code-Inspektor, CSS-Werkzeuge, HTML/CSS/JS- und begrenzter React/TS-Export, keine beliebige Codeausführung. Vollständiges öffentliches Component SDK nach v1.0. |
| 7 | v0.9 Publishing & Public Sandbox | Draft/Published, Snapshots, Rollback, isolierte Demo mit Quoten/TTL; Deployment II nach Abnahme. |
| 8 | v1.0 RC / v1.0 | Sicherheit, Performance, Accessibility, Nutzer-/E2E-Tests, Case Study, Demo, Video, Portfolio-Release. |
| 9 | v1.1+ / v2.0+ | Professionelle Erweiterungen, SDK und optional visuelle Programmierung bei belegtem Nutzen. |

**Messbare Ziele (nicht bereits erreicht):** einfache Referenzwebsite in unter 10 Minuten, Unterseite in unter 30 Sekunden, direkte Text-/Bildbearbeitung, responsive Grundlayouts ohne manuelle Anpassung, statischer Export ohne Studio-Runtime, valides HTML und keine unnötigen Wrapper in geprüften Grundkomponenten, Lighthouse Performance ≥ 90 bei optimierten Referenzseiten, WCAG 2.2 AA als Entwicklungsziel, kein Datenverlust in Abnahmeszenarien. Vergleich mit aktuellen Buildern anhand gleicher Inhalte, Aufgaben, Zeit, Fehlern, Hilfebedarf und Zufriedenheit; keine ungemessenen Wettbewerbsvorteile behaupten. Diese Prioritäten ersetzen ältere Termin- und SDK-/Blueprint-Pläne unten, ohne Sicherheitsgates aufzuheben.

## Aktueller Arbeitsstand (v0.6.2.2)

- Vorlagenbibliothek: neun Branchenprojekte, 21 Seitenvorlagen, gemeinsame Navigation und echte CMS-Beiträge im Journal. GitHub CI für v0.6.2.1 laut Abnahme erfolgreich; neue Version erneut in CI prüfen. Kostenloses Playground-Hosting vor kostenpflichtigem Staging: Browser-Modus implementiert, statischer Build, reale Browser-Abnahme und Render-Veröffentlichung noch zu bestätigen.

- Deployment I Vorbereitung: separater Staging-Gateway, geschlossener Disk-Bootstrap, echte Production-Smoke-Abnahme in CI. Noch keine Online-Installation; echte DB-/Build-/Restore- und Hosting-Gates bleiben offen. Danach v0.6.3 Smart Layouts & Quick Start.

- Clean Code Engine: semantische Landmark-Struktur, selektive CSS-/JS-Ausgabe, konservative CSS-Deduplizierung, kompaktes CSS, integrierter Quality Analyzer und ZIP-Berichte. Referenzvergleich dokumentiert; vollständige HTML-/WCAG-/Lighthouse- und Nutzerabnahme sowie weitergehende sichere Wrapper-/Klassennamen-Optimierung bleiben offen. Nächster Schritt: Deployment-I-Abnahme, nicht automatisch öffentliche Freigabe.
- Workspace & UX Refinement: Beide Modi teilen die wesentlichen Werkzeuge. Easy ist keine funktionsreduzierte Einsteiger-Sandbox. UI-Präferenzen sind lokal, ohne Rechte- oder Schemaänderungen. Clean Code Engine in v0.6.2 umgesetzt.
- Smart Editor & UX: Easy als Standard, kontextbezogene Canvas-Aktionen, direkte Textbearbeitung, Bilddialog, Einfügezonen, responsive Breitenänderungen, Geschwister-Gruppenverschiebung und History-Kürzel. Kein Schemawechsel. Vollständige Nutzerabnahme offen. Nächster Fokus: Clean Code Engine und offene UX-Punkte nach Priorität; Deployment nur nach Sicherheitsgates.


- Alpha.1: lokales Owner-Konto, Login/Logout, Passwort-Hashing, DB-Sessions, Login-Limit und Auth-Schutz aller Projekt-/Medien-API-Methoden. Keine öffentlichen Zugriffe.
- Alpha.2: lokal implementiert — benannte Konten, feste Workspace-Zuordnung, vier Rollen, serverseitige Projekt-/Medienberechtigungen, additive Migration nach `personal`, Backupformat 2. CLI-Verwaltung; echte DB-/Restore-Abnahme und produktive Sicherheitsprüfung offen. Keine Mehrfachmitgliedschaft.
- Alpha.3: optionaler S3-kompatibler Bildspeicher mit SigV4, Workspace-Schlüsseln, authentifizierter API-Auslieferung, lokaler Sicherungskopie, Sync/Check und Integritätsprüfungen. Kein direkter Browser-Link, keine DB-Metadaten oder Cloud-only-Betriebsart; echte Provider-Abnahme und dauerhafte Metadatenhaltung vor Deployment offen.
- v0.6 RC.1: Staging-Konfiguration, feste HTTPS-Origin, Secure-Cookies, Sicherheitsheader, Healthcheck, separates Startskript, inaktive Render-Vorlage und verpflichtende DB-Integrationsprüfung in CI. Echte lokale und Hosting-Abnahme, Backup/Restore, Abuse-Schutz und Freigabe offen. Kein öffentliches Hosting.
- Nächste Freigabestufe: reale lokale Abnahme, anschließend eingeschränktes Staging mit synthetischen Daten; v0.7 Integration Hub erst getrennt von Sicherheitsfreigabe.
- RC.3 lokal als lauffähig gemeldet; vollständige v0.5-Final-Abnahme (DB/Restore/Build/Performance) bleibt dokumentierter Release-Gate.


- RC.1: lokale Start- und Backup-Werkzeuge, Integritätsprüfung und Restore-Probe in separater DB; echte PostgreSQL- und Build-Abnahme offen.
- RC.2: explizite projektweite Komponenten-Synchronisierung, Medienzuordnung und Filter; Korrektur von CMS-Medien beim Projekt-Export.
- RC.3: einzelne Collection-Relationen mit referenzieller Integrität, Inspector-Auslagerung und Memoisierung. Vor v0.5 Final: vollständige lokale Abnahme (Build, echte Datenbank, Backup/Restore, Editor/Export), repräsentative Performance-Messung. Mehrfachrelationen, automatische Live-Synchronisierung und echte Medien-Zugriffsgrenzen bleiben offen. Keine öffentliche Bereitstellung.

- Alpha.15: eigene Karten-/Detailseitenlayouts mit Feldzuordnung, CMS-Medienreferenzen und erweiterte Filter. Lokale Abnahme offen.
- Alpha.14.1: Advanced Components II – Tabs, modale Dialoge und Hierarchiesuche. Lokale Abnahme offen.
- Alpha.14: Components & Responsive Navigation – Hamburger, Sticky Header, native Menügruppen und Akkordeons, fünf neue Sektionsvorlagen. Lokale Abnahme offen.
- Alpha.13: Advanced Editor Interaction – Navigator-Kontextmenü, aufklappbare Hierarchie, Mehrfachauswahl, Gruppen-Duplizieren/Entfernen, Inline-Umbenennen. Lokale Abnahme offen.
- Alpha.12: Studio Redesign / Midnight Blue.
- Nächste Schritte: v0.5 Final Konsolidierung (inklusive DB- und Export-Abnahme); verbleibende Editor-Interaktionen, globale Komponenten, Formulare und Overlay-Menüs nach Priorität in Teilupdates. Danach v0.6–v1.0 wie unten beschrieben.

- Alpha.8: Live-Demo UX – sichtbare Einstiege, Vollbild und browserfensterfüllender Fallback.

- Visitor Preview: interaktive lokale Besucheransicht mit Mehrseiten-Navigation und Detailseiten.
- Visual Element Catalog: Suche, Kategorien, gerenderte Miniaturen und Platzierung per Pointer-Drag.
- Nächster Schritt: Medienreferenzen und CMS-Konsolidierung vor Identity/Security.

- Lokale Alpha: Editor, Designsystem, Medienbibliothek, PostgreSQL-Projekte, Unterseiten, gemeinsame Layouts, Seiten-/Sektionsvorlagen und statischer Mehrseitenexport.
- Alpha.5: strukturierte Collections, lokale Content API, Freigabe und generierte Kartenlisten.
- Alpha.6: mehrere Listen, Sortierung, Feldwertfilter, Detailseiten mit stabilem ID-Pfad, Felder ergänzen, Datensatzsuche und Statusfilter.
- Offen: projektbezogene Medienverwaltung, Beziehungen zwischen Collections, frei platzierbare Listen, eigenständiger Template-Editor und globale Komponenten.
- Danach v0.6 Sicherheit/Identity/Cloud Storage, v0.7 Integrationen, v0.8 Entwickler-SDK/React-Export, v0.9 Publishing/Sandbox, v1.0 Portfolio-MVP. Öffentliche Studio-Demo erst nach Sicherheitsabnahme.

## 1. Produktziel und Umfang

ContentForge ist eine visuelle Webentwicklungsplattform mit integriertem CMS. Kunden erstellen und pflegen Websites ohne Code; Entwickler können Komponenten, Styles, Datenquellen und serverseitige Integrationen erweitern. Ein framework-neutrales Dokumentmodell ist die Quelle der Wahrheit. Statische Exporte sind ohne ContentForge lauffähig. Dynamische Exporte deklarieren ihre Laufzeitabhängigkeiten ausdrücklich.

**v1.0:** demonstrierbarer, sicher begrenzter Portfolio-MVP mit Editor, HTML/CSS/JS-Export, CMS, Plattform-Login, Mandantentrennung, Publishing, Datenbindung, einem React-Export für unterstützte Komponenten und einer simulierten Recruiting-Integration. Kein Versprechen einer produktionsreifen SaaS-Plattform.

**Nicht im v1.0-Pflichtumfang:** öffentliche Kundenregistrierung, beliebige fremde Codeausführung, echtes Bewerberdatenmanagement, Abrechnung, automatische Kundendomains, Website-Besucher-Login, universeller Code-Import, Workflow-Graphen, Next.js-/Astro-Fullstack-Export.

## 2. Architekturentscheidungen (zu Beginn als ADRs dokumentieren)

- TypeScript, React, Next.js App Router; npm workspaces; modularer Monolith. Keine Microservices ohne konkreten Bedarf.
- Zod für Laufzeitvalidierung; reine TypeScript-Domainlogik, ohne Browser-/React-/Datenbankabhängigkeit.
- Dokumentmodell mit `schemaVersion`, stabilen Node-IDs, semantischen Elementtypen, typisierten Props, Kindern, Styles, responsive Overrides und optionalen Datenbindungen. Keine beliebigen HTML-/JS-Strings im Kundeneditor.
- Component Registry: erlaubte Kinder, Props, Defaults, Inspector-Metadaten, Exportfähigkeiten, Versionsmigrationen.
- Ein Normalizer und eine gemeinsame HTML/CSS-Generierung für Vorschau, statischen Export und Publishing; React-Adapter benutzt dasselbe normalisierte Modell. Vorschau im isolierten iframe, kein privilegierter Studio-Origin für Kundeninhalte.
- CSS-Compiler: stabile Klassennamen, Design Tokens, Deduplizierung, Media Queries, klar definierte Kaskade. Escaping und sichere URL-/CSS-Wertvalidierung. Keine automatische Rückübersetzung beliebigen Quellcodes in den visuellen Baum.
- Editor: Zustand, dnd-kit, bei Bedarf Tiptap; Undo/Redo über transaktionale Dokumentänderungen. Developer Studio zunächst nur mit geprüften Erweiterungen und schreibgeschütztem generiertem Code.
- PostgreSQL und Drizzle; Workspace-Zuordnung ab Einführung der Persistenz. S3-kompatibler Speicher hinter einer Schnittstelle; lokal dateibasiert oder per Entwicklungs-Container.
- Etablierte Auth-Library nach Prüfung der benötigten Funktionen (Sessions, MFA/Passkeys, Reset, Einladungen); keine eigene Kryptografie. Authentifizierung und Autorisierung getrennt.
- Vitest, Playwright, ESLint, TypeScript, Prettier; GitHub Actions, Docker Compose. Versionen bei Projektstart auf Kompatibilität prüfen und im Lockfile fixieren.

```text
contentforge/
  apps/studio/           # Next.js: Studio, API, geschützte Vorschau
  packages/document/     # Schema, Normalizer, Migrationen
  packages/renderer/     # HTML, CSS, später React-Adapter
  packages/editor-core/  # Commands, History (ab v0.2)
  packages/server/       # DB, Auth, Publishing, Integrationen (ab Bedarf)
  examples/              # Dokumente und exportierte Test-Websites
  tests/                 # Integration, Security, E2E
  docs/adr/              # Architekturentscheidungen
  .github/workflows/     # CI
```

Nur tatsächlich benötigte Pakete anlegen. Server-only Module dürfen nicht in Browser-Bundles gelangen.

## 3. Releases und Abnahmekriterien

### v0.1.0 — Foundation & Document Engine
- [ ] Repository, npm workspaces, TypeScript strict, lint, test, build, Lockfile, README, CI.
- [ ] Editorial-Studio Designsystem, Studio-Shell, minimaler Editor mit Navigator/Canvas/Inspector.
- [ ] Dokument-Schema v1, sichere Validierung, stabile IDs, Registry, gültige Kind-Beziehungen.
- [ ] Acht Primitives: Section, Container, Heading, Text, Image, Link, Button, Spacer.
- [ ] Eine Beispielseite Northline Studio; Auswahl und Änderung von Text/Farbe/Abstand.
- [ ] HTML/CSS-Generator, einfache responsive Regeln und isolierte Vorschau.
- [ ] Tests für deterministische Ausgabe, Escaping, fehlerhafte Dokumente, unzulässige URLs.

**Gate:** Beispielseite aus JSON erzeugen; Änderung im Inspector erscheint in Vorschau und generiertem Code; HTML/CSS können ohne Studio geöffnet werden. Keine echte Anmeldung oder öffentliche Bereitstellung.

### v0.2.0 — Visual Builder
- [ ] Baumoperationen hinzufügen, löschen, duplizieren, verschieben, verschachteln; Zyklen verhindern.
- [ ] Drag & Drop inklusive Tastatur-Alternative; Auswahl, Breadcrumbs, Canvas-Markierung.
- [ ] Undo/Redo, Copy/Paste, lokale Entwurfsspeicherung, Import/Export des Dokument-JSON.
- [ ] Inspector anhand Registry; Easy Mode mit gesperrten Struktur-/Designeigenschaften (zunächst UI-Regeln).
- [ ] Desktop-, Tablet- und Mobil-Preview; erste Compositions Hero, Services, CTA, Footer.

**Gate:** Seite ohne Code aus Bausteinen erstellen, umsortieren, Änderung rückgängig machen, neu laden und weiterbearbeiten. Tests für Baum-Invarianten und History.

### v0.3.0 — Design & Responsive Engine
- [ ] Flexbox, Grid, Größen, Abstände, Typografie, Farben, Border, Shadow.
- [ ] Globale Design Tokens, Klassen/Varianten, responsive Overrides und Pseudostates.
- [ ] CSS-Compiler mit deterministischer Deduplizierung und validierten Werten.
- [ ] Wiederverwendbare Sektionen, zwei Designvarianten je ausgewählter Composition.
- [ ] Einfache CSS-Transitions und reduced-motion-Unterstützung.

**Gate:** Beispielseite bei 390, 768 und 1440 px prüfen; keine horizontalen Überläufe in den Referenzlayouts; globale Farbänderungen aktualisieren alle gebundenen Elemente.

### v0.4.0 — Static Export & Quality
- [ ] Mehrseitiger Export mit relativen Assetpfaden, CSS, bedarfsgerechtem JS, Bildern und README.
- [ ] Formatierung, ZIP-Erzeugung, SEO-Metadaten, Sitemap bei bekannter öffentlicher Basis-URL.
- [ ] Navigation, FAQ und Galerie mit zugänglicher Interaktion; keine unnötige React-Runtime.
- [ ] Export-Manifest (Dateien, Abhängigkeiten, nicht unterstützte Funktionen).
- [ ] Browser-Tests für Export, Links, Tastaturbedienung und Preview-Parität.

**Gate:** ZIP entpacken und unabhängig über einen statischen HTTP-Server bereitstellen. Keine Anfragen an das CMS für rein statische Websites. Kein Secret in Artefakten. Bei nicht unterstützten Funktionen klarer Fehler statt stiller Auslassung.

### v0.5.0 — CMS & Persistence
- [ ] PostgreSQL-Migrationen für workspaces, sites, pages, revisions, themes, menus, media_assets, content_models, content_entries.
- [ ] Seitenhierarchie, Slugs, SEO, Header/Footer, Medienbibliothek, strukturierte Inhalte.
- [ ] Rich Text mit kontrolliertem Schema; Medienvalidierung, Größenlimits und private Speicherung.
- [ ] Dynamische Content Models (Text, Zahl, Boolean, Datum, Bild, einfache Referenz) und Collection-Bindings.
- [ ] Optimistische Versionsprüfung gegen versehentliches Überschreiben paralleler Änderungen.

**Gate:** Website und strukturierte Inhalte bleiben nach Neustart erhalten; Änderung eines Inhaltsdatensatzes aktualisiert die Entwurfsvorschau; ungültige Daten werden serverseitig abgelehnt. Nur lokale Nutzung bis Auth-Gate.

### v0.6.0 — Platform Identity & Tenant Security
- [ ] Login, Logout, sichere serverseitige Sessions, Einladung, Reset, E-Mail-Verifikation nach Bedarf; etablierte Auth-Library.
- [ ] Rollen Owner, Developer/Designer, Publisher, Editor; serverseitige Feld- und Objektberechtigungen.
- [ ] Tenant-Kontext serverseitig aus Mitgliedschaften bestimmen; mandantenbezogene DB-Abfragen, RLS als zusätzliche Schutzschicht nach Prüfung.
- [ ] TLS im Deployment, sichere Cookies, CSRF-/XSS-Schutz, Rate Limits; Argon2id bei eigener Passwortspeicherung durch Bibliothek.
- [ ] MFA/Passkeys für privilegierte Rollen vor realer Kundennutzung; Session-Widerruf, Audit-Log ohne Geheimnisse.
- [ ] Private Medienzugriffe, mandantenbezogene Cache-Keys, zwei Testmandanten.

**Gate:** automatisierte Negativtests für fremde Seiten, Medien, Inhalte und Rollenänderungen; unberechtigte Requests werden verweigert, auch ohne UI. Keine echten Kundendaten in der Portfolio-Demo.

### v0.7.0 — Integration Hub & Data Binding
- [ ] Adaptervertrag, REST/JSON-Reader, normalisierte Datenschemas, Mapping, Repeater, Filter, Lade-/Leer-/Fehlerzustände.
- [ ] Simulierte Recruiting-API mit Stellenliste, Detail und Bewerbungslink; bewusst keine echten Bewerberdaten.
- [ ] Serverseitige Secrets über Vault/KMS oder sichere Deployment-Secrets, kein Browserzugriff; Cache, Timeouts, Limits, erlaubte Zielhosts und SSRF-Schutz.
- [ ] Lesende Integrationen zuerst; signierte Webhooks und Schreibaktionen nach Bedarf und Sicherheitsprüfung.
- [ ] Reale coveto-Integration optional nach autorisiertem Zugang, Instanz- und API-Prüfung.

**Gate:** neue Mock-Stelle erscheint in der gebundenen Karriereseite; API-Ausfall wird sinnvoll behandelt; Secret-Leak-, SSRF- und Tenant-Tests. Export kennzeichnet Laufzeit-API-Abhängigkeit.

### v0.8.0 — Developer Studio & React Export
- [ ] Generierter Code einsehbar/kopierbar (Monaco optional), Custom CSS separat und validiert, geschützte Entwickleraktionen.
- [ ] Component SDK mit Schema, Defaults, Renderer, Manifest, Version und Exportfähigkeiten.
- [ ] Eine geprüfte eigene interaktive React-Komponente, z. B. Preisrechner.
- [ ] React/TypeScript/Vite-Export für unterstützte Komponenten inklusive Projektdateien und Assets.
- [ ] Individuelle Entwicklerdateien getrennt von generierten Dateien; keine Überschreibung beim Re-Export.

**Gate:** Export entpacken, Abhängigkeiten installieren, Typecheck und Build ausführen; Interaktion im Browser testen. Keine beliebige Codeausführung in Studio/Server oder öffentlicher Demo; inkompatible Komponenten melden.

### v0.9.0 — Publishing, Sandbox & Release Hardening
- [ ] Draft/Published-Trennung, geschützte Preview, unveränderliche Snapshots inkl. Theme, Navigation, Content und versionierter Medienreferenzen.
- [ ] Validierung und atomare Aktivierung eines fertigen Releases; Rollback, Versionshistorie, Audit-Log.
- [ ] Öffentliche Demo mit isoliertem temporärem Workspace, TTL, Quotas, Reset, temporären URLs; keine echten API-Schlüssel oder freien Netzwerkzugriffe.
- [ ] Security-/E2E-Tests, Accessibility- und Performance-Audits, Backup-/Restore-Übung.
- [ ] Docker-Produktionsbuild, CI, Monitoring und dokumentierte bekannte Einschränkungen.

**Gate:** Draft ist öffentlich nicht zugänglich; fehlerhaftes Publishing lässt alte Version aktiv; Rollback funktioniert; Demo-Sitzungen sind getrennt und werden bereinigt.

### v1.0.0 — Portfolio Release
- [ ] Zwei vollständige, editierbare Beispielwebsites: Northline Studio und eine Recruiting-Demo. Drittes Template optional.
- [ ] README mit Quickstart, Architekturdiagrammen, Screenshots, Grenzen, Testbefehlen und Demo-URL.
- [ ] Case Study mit ADRs, dokumentierten echten Messwerten, Testnachweisen und nachvollziehbarem Eigenanteil.
- [ ] Release-Tag, Changelog, reproduzierbarer Build, öffentliche Demo und Portfolio-Integration.

**Gate:** Ein fremder Nutzer kann eine Vorlage bearbeiten, mobil prüfen, veröffentlichen, zurückrollen und als unabhängige statische Website exportieren. Dynamische Exportgrenzen sind sichtbar. Alle Release-Blocker behoben.

## 4. Sicherheit und Exportvertrag

| Ziel | Unterstützt | Einschränkung |
|---|---|---|
| Static | HTML/CSS/JS, statische Inhalte, öffentliche Daten-Snapshots | Kein privater API-Key, Login oder Serverlogik ohne externen Dienst |
| React | Eigenständiges Vite-Projekt, unterstützte interaktive Komponenten | Geschützte Daten benötigen Backend; nicht jede Komponente ist portabel |
| Connected | Frontend plus definierte Content-/Integrations-API | Laufzeitabhängigkeit muss dokumentiert sein |
| Fullstack (später) | Selbst hostbares Projekt mit Backend und DB | Separate Secrets, Migrationen, Betrieb, Sicherheitsprüfung |

- Datenübertragung über HTTPS; Passwörter hashen, nicht reversibel verschlüsseln; API-Secrets verschlüsseln bzw. einem geeigneten Secrets Manager anvertrauen. Schlüssel getrennt halten.
- Generierte Websites und Studio auf getrennten Sicherheitskontexten/Origins betreiben. Studio-Cookies nicht an Kundenwebsites freigeben.
- Browser, API, DB, Objektspeicher, Caches und Publishing jeweils auf Mandantentrennung prüfen.
- Kein `eval` beliebiger Nutzereingaben, keine ungeprüften npm-Plugins, keine freie HTML-/JS-Injektion im Kundenmodus. Entwicklercode zunächst aus vertrauenswürdigen, geprüften Paketen.
- Vor kommerzieller Nutzung: Bedrohungsmodell, unabhängige Sicherheitsprüfung, Backups, Restore, Datenschutz-/Löschkonzept, Betriebs- und Updateprozesse.

Referenzen: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html ; https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html ; https://nextjs.org/docs/app/guides/static-exports

## 5. Arbeitsweise und Portfolio-Nachweise

- Jede Version: klarer Scope, Implementierung, Unit-/Integrationstests nach Bedarf, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, relevanter Browser-Smoke-Test. Skriptnamen beim Setup definieren.
- Erst nach erfolgreichen Prüfungen taggen. Nicht ausgeführte Tests und bekannte Fehler transparent dokumentieren.
- ZIP für initiales Projekt, danach versionierte PowerShell-Updater mit CheckOnly, Backup und Prüfsummenschutz; Git-Commits pro sinnvoller Änderung. Lockfile erhalten, keine Secrets committen.
- Pro Meilenstein ein ADR, ein konkreter reproduzierbarer Test und eine kurze Demo-Notiz; tatsächliche Testergebnisse sammeln, keine erfundenen Kennzahlen.
- Interviewvorbereitung: erklären können, wie der Komponentenbaum validiert wird, CSS generiert wird, ein Request autorisiert wird, ein Secret geschützt wird, ein Release atomar aktiviert wird und wie Fehler getestet werden. KI-Unterstützung und Eigenanteil transparent darstellen.

## 6. Nach v1.0

- SDK/Professionelle Erweiterungen und visuelle Programmierung nur nach belegtem Anwendungsfall; Blueprint nicht Pflichtumfang.

- v1.1: Website-Besucheridentitäten (getrennt von Studio), Mitgliederbereiche, geschützte Inhalte.
- v1.2: Workflow-Graphen, geprüfte Serveraktionen, Jobs/Webhooks, idempotente Verarbeitung.
- v1.3: Next.js-/Astro-Adapter und Fullstack-Export, sofern der gemeinsame Exportvertrag tragfähig ist.
- v2.x: kommerzielle Kundenplattform nach Sicherheitsprüfung, Domainverwaltung, Betriebsprozesse, Abrechnung und Datenschutz. Beliebiger Custom Code nur mit tatsächlich isolierter Ausführungsumgebung.

Die Roadmap beschreibt Entwicklungsziele, keine bereits implementierten oder getesteten Funktionen. Der tatsächliche Aufwand wird nach jedem Gate neu bewertet.

### Alpha.2 delivery
- PostgreSQL projects, nested page paths, project-wide design/class sync, autosave, multi-page ZIP.
- Next: shared layout/navigation, asset IDs, normalized media metadata, dynamic content collections, then identity and cloud.

- Alpha.9: Media references, recoverable archive, project section library. Remaining v0.5: scoped media metadata, flexible detail templates and advanced navigation.
