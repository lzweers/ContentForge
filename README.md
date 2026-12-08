# ContentForge Studio · v0.6.2.3

> Build visually. Own your code.

Lokaler Alpha-Starter einer visuellen Webentwicklungsplattform. Kein produktionsreifes CMS. Der Framework-neutrale Document Core und der HTML/CSS-Generator sind bereits eigenständig verwendbar. Das Next.js-Studio ist für den lokalen Betrieb vorgesehen.

## Public Playground (v0.6.2.3)

Anmeldungsfreier statischer Browser-Modus: `npm run build:playground` erzeugt `playground/out`. Keine Server-API oder Datenbank für diese Demo. Abnahme und Render-Konfiguration: [docs/playground-deployment.md](docs/playground-deployment.md). Hosting-Freigabe erst nach grüner CI und Browser-Abnahme.

## Website & Page Template Library (v0.6.2.2)

- Neun vollständige Branchen-Websites mit gemeinsamen Headern/Footern, realer Navigation, eigenen lokal eingebetteten Branchenillustrationen und bearbeitbaren Beispielinhalten. Journal mit drei echten CMS-Einträgen und generierten Detailseiten.
- 21 Seitenvorlagen mit Suche, Kategorien, Namens-/URL-Vorschlag und optionaler Aufnahme ins bestehende zentrale Menü. Keine echten Buchungs- oder Kontaktformulare. Rechtliche Seiten sind Ausfüllhilfen. Beispiel-Websites starten mit `noindex`; Inhalte und SEO vor Veröffentlichung prüfen.
- Öffentlicher browserlokaler Playground bleibt nächster Deployment-Schritt; dieses Update aktiviert kein Hosting.

## Deployment I — Protected Staging Preparation (v0.6.2.1)

- Separater Staging-Gateway vor Next, generierter Zugangsschlüssel, feste HTTPS-Origin, nur exakter Healthcheck ohne Zugangsschlüssel. Studio-Login und Rollen bleiben separat. Development Preview wird serverseitig gekennzeichnet.
- `npm run test:production` startet nach Build eine isolierte Production-Abnahme mit echter Testdatenbank und synthetischen Konten, Projekten und Medien. `npm run test:integration` und CI bleiben verpflichtend.
- Geschlossener Disk-Bootstrap für Erstinstallation, der ausschließlich den Mount/Marker vorbereitet und niemals Studio startet. **Keine Hosting-Freigabe.** [Lokale Abnahme und Staging-Anleitung](docs/acceptance-v0.6.2.1.md).

## Clean Code Engine & Quality Analyzer (v0.6.2)

- Semantischer Seitenaufbau, kompakte CSS-Generierung, weniger ungenutzte Regeln und bedarfsgerechte Interaktionsskripte. Dokumentbaum, Anker-IDs und bestehende Nutzercontainer bleiben erhalten.
- **Export & SEO:** echte Dateigrößen, statische DOM-Metriken und elementbezogene Hinweise mit direktem Sprung in den Editor. Formatierter Standardexport oder ZIP mit kompaktem CSS; `quality-report.json` in Einzel- und Mehrseitenexporten.
- `npm run example:quality` erzeugt reproduzierbare Metriken für Referenzseiten. [Messwerte, Grenzen und Abnahme](docs/acceptance-v0.6.2.md). Kein Lighthouse-/WCAG-Zertifikat und kein behaupteter Wettbewerbsvorsprung ohne Vergleichstest.

## Workspace & UX Refinement (v0.6.1.1)

- Easy und Advanced: Elementekatalog und Hierarchie sind gemeinsam sichtbar, unabhängig aufklappbar und separat durchsuchbar. Suche im Katalog z. B. nach „Foto“, „Image“ oder „CTA“. Katalogkarten per Klick oder Drag & Drop einfügen.
- Navigator und Inspector über die Toolbar ein-/ausblenden, Trennlinien ziehen oder fokussieren und mit Pfeiltasten verändern. Fokusmodus blendet beide aus; Beenden stellt die vorherige Anordnung wieder her. Layout zurücksetzen setzt nur die Ansicht zurück.
- Arbeitsbereich-Einstellungen liegen lokal im Browser und werden nicht mit Projekten gespeichert. Easy bietet häufige Gestaltungseigenschaften, Advanced vollständige Detailsteuerung. [Bedienung und Abnahme](docs/acceptance-v0.6.1.1.md).

## Smart Editor & UX (v0.6.1)

- Easy ist der Standard: größere Vorschau, optionaler Navigator, vereinfachte Gestaltung (Markenfarben, Ausrichtung, Anordnung, Innenabstand), weniger technische Aktionen. Advanced zeigt sämtliche bisherigen Funktionen und Quellcode-Tabs.
- Doppelklick auf Überschrift, Text, Link oder Button: Textfeld direkt am Element, Übernehmen (Strg+Enter) oder Abbrechen (Esc). Ein bestätigter Vorgang = ein History-Schritt; während der Eingabe sind andere Studio-Bedienelemente vorübergehend gesperrt.
- Kontextleiste: Text, Bildbibliothek, Duplizieren, Verschieben und Entfernen. Breitenregler für Abschnitte, Container, Bilder; zusätzlicher Ziehgriff bei geeigneten Layouts, Basis-/Tablet-/Mobil-Ebene entsprechend der Vorschauauswahl.
- Plus-Zonen vor lokalen Seitenblöcken und am Ende öffnen die bestehende Sektionsbibliothek mit gewählter Einfügeposition; Katalog-Klickblockade behoben. Gruppenoperationen: Geschwister gemeinsam hoch/runter, Undo/Redo zusätzlich per Strg+Z, Strg+Y bzw. Strg+Shift+Z.
- Keine neue DB-Migration, kein Schemawechsel, keine npm-Abhängigkeit, keine Editor-Overlays im Website-Export. [Bedienung, Grenzen und Abnahme](docs/acceptance-v0.6.1.md).
- Neue priorisierte Roadmap: UX → Clean Code Engine → geschütztes Staging (nach Sicherheitsabnahme) → Smart Layouts/Quick Start → Integrationen → Developer Studio → Publishing → v1.0; Blueprint optional danach.

## Security & Deployment (v0.6.0-rc.1, historisch)

- Lokaler Betrieb bleibt Standard; feste HTTPS-Origin und Secure-Cookies für explizit freigegebenes Staging, strikte Host-/Origin-Validierung ohne Vertrauen in Forwarded-Header.
- `/api/health` prüft DB-Erreichbarkeit, im Staging zusätzlich den vorbereiteten persistenten Medienpfad. `npm run test:integration` verlangt eine separate Testdatenbank; CI führt die Integrationstests aus.
- Inaktive Render-Beispielkonfiguration, separates Staging-Startskript und [Abnahme-/Deployment-Anleitung](docs/staging-deployment.md). Noch keine öffentliche Freigabe. Keine neuen Abhängigkeiten oder Tabellen.

## Cloud Media Storage (v0.6.0-alpha.3, historisch)

- Optional privater S3-kompatibler Bildspeicher (SigV4, Workspace-Präfix, serverseitig authentifizierte Auslieferung). Standard bleibt `local`; keine Cloud-Zugangsdaten erforderlich.
- `npm run media:cloud:sync` überträgt vorhandene Medien inklusive Archiv, `npm run media:cloud:check` verifiziert die Cloud-Kopie. Lokale Dateien und Metadaten bleiben für Backups erhalten; S3-Modus erfordert weiterhin persistente lokale Medienablage.
- Cloud-GET prüft Größe und SHA-256; kein stiller lokaler Fallback. Export erhält die bisherigen Bilddateien über die authentifizierte Medien-API. Kein öffentliches Hosting, keine Browser-Presigned-URLs, keine neue DB-Migration oder npm-Abhängigkeit.
- [Einrichtung, Einschränkungen und Abnahme](docs/acceptance-v0.6.0-alpha.3.md). Reale Provider-, DB-, Build-, Windows- und Sicherheitsabnahme offen.

## Workspaces & Permissions (v0.6.0-alpha.2, historisch)

- Bestehendes Konto `owner` mit bisherigem Passwort anmelden: vorhandene Projekte und Medien bleiben im Workspace `personal`. Additive Migration beim ersten Projektzugriff, keine neuen npm-Abhängigkeiten.
- Lokale Konten mit `npm run workspace:add -- demo-owner demo owner` anlegen; `workspace:list`, `workspace:reset -- demo-owner` und `workspace:disable -- demo-owner` sind ebenfalls verfügbar. Genau ein Workspace je Konto, kein öffentlicher Registrierungsprozess.
- Serverseitige Workspace-Filter für Projekte, Collections, Vorlagen und Medien; getrennte lokale Medienordner. Owner/Developer bearbeiten Websites, Editor bearbeitet nur bestehende Collection-Datensätze, Publisher hat lesenden Zugriff und ZIP-Export. Keine echte Online-Veröffentlichung.
- Backupformat 2 berücksichtigt alle Workspace-Medien; Auth-Konten und Sessions bleiben ausgeschlossen. Vor der Migration Datenbackup erstellen. Kein Downgrade auf Alpha.1 gegen eine Alpha.2-Datenbank. [Einrichtung, Einschränkungen und Abnahme](docs/acceptance-v0.6.0-alpha.2.md).
- Weiterhin ausschließlich lokal. Echte PostgreSQL-, Build-, Restore-, Sicherheits- und Windows-Abnahme stehen aus.

## Local Identity & Authentication (v0.6.0-alpha.1, historisch)

- Nach Installation und `npm run db:up` einmalig `npm run auth:setup` ausführen. Generiertes Passwort im Passwortmanager speichern. `npm run auth:reset` erzeugt ein neues Passwort und widerruft alte Sitzungen; kein öffentliches Setup.
- `npm run dev:local` startet weiterhin die lokale Anwendung. Login/Logout im Midnight-Blue-Studio, serverseitige Sessionprüfung vor sämtlichen Projekt- und Medien-API-Operationen. Lokaler Owner hat Zugriff auf alle Projekte; Rollen und Mandanten kommen erst in Alpha.2.
- Neue additive Auth-Tabellen, keine Änderungen an Projekt-/Medienstruktur und keine neuen npm-Abhängigkeiten. Auth-Daten sind bewusst nicht in den bestehenden Anwendungsbackups enthalten. Keine öffentliche Bereitstellung; echte DB-/Build-/Restore-Abnahme offen. [Anleitung und Abnahme](docs/acceptance-v0.6.0-alpha.1.md).

## Final Consolidation (v0.5.0-rc.3)

- Inhalte → bestehende Collection um ein Feld erweitern → Beziehung (ein Datensatz). Ziel-Collection und deren Kurztext-Anzeigefeld auswählen. In einem Datensatz anschließend den verknüpften Eintrag auswählen oder die Beziehung leeren.
- Beziehungen speichern stabile IDs innerhalb desselben Projekts. Listen, Kartenlayouts und Detailseiten nutzen den aktuellen Anzeigetext freigegebener Ziele; unveröffentlichte Ziele bleiben leer. Filter und Sortierung verwenden Anzeigetexte. Die lokale Collection-API liefert nur IDs freigegebener Ziele.
- Referenzierte Datensätze können erst nach dem Lösen aller Referenzen gelöscht werden. Ziel-Collections können erst nach Entfernen aller abhängigen Beziehungsfelder gelöscht werden. Beziehungsfelder können ausdrücklich entfernt werden, sofern keine Website-Bindungen mehr darauf zugreifen; die Ziel-Datensätze bleiben erhalten.
- Inspector als eigenes Modul; abgeleitete Medien-Verwendungsdaten und Detailseiten werden für unveränderte Eingaben zwischengespeichert. Keine gemessene End-to-End-Beschleunigung behauptet.
- Keine neue DB-Migration oder npm-Abhängigkeit. 11 zusätzliche Tests. Lokale Abnahme: [RC.3](docs/acceptance-v0.5.0-rc.3.md). Noch keine öffentliche Bereitstellung.

## CMS Consolidation II (v0.5.0-rc.2)

- Projektübersicht → Komponenten: gespeicherten Abschnitt auf oberster Ebene als Quelle wählen, Zielseiten auswählen und ausdrücklich synchronisieren. Verknüpfte Instanzen behalten ihre Position und Root-ID; neue erscheinen vor dem Footer oder am Seitenende. Erneute Synchronisierung aktualisiert alle verbundenen Instanzen. Verknüpfung lösen behält den Inhalt. Keine automatischen Live-Updates oder Instanz-Overrides; lokale Änderungen einer verbundenen Kopie können beim Synchronisieren überschrieben werden. Header/Footer/Navigation bleiben über gemeinsame Layouts verwaltet.
- Projektübersicht → Projektmedien: bestehende Bibliotheksbilder zuordnen, auch ohne Seitenreferenz. Verwendete Bilder erscheinen zusätzlich automatisch. In Editor, Galerie- und CMS-Medienauswahl zwischen allen Medien und Projektmedien filtern. Dateien bleiben gemeinsam und lokal; keine Mandanten- oder Zugriffstrennung.
- Der ZIP-Export aus der Projektübersicht berücksichtigt CMS- und Layout-Medienreferenzen. Unbenutzte zugeordnete Bilder werden nicht zusätzlich exportiert.
- Metadaten liegen im bestehenden Seiten-JSONB; keine neuen Tabellen, Abhängigkeiten oder Migration. 10 neue Regressionstests. Abnahme: [RC.2](docs/acceptance-v0.5.0-rc.2.md).

## CMS Consolidation I (v0.5.0-rc.1)

- `npm run dev:local`: Docker Desktop vorher starten; PostgreSQL wird hochgefahren und auf Healthcheck gewartet, danach Studio.
- `npm run db:status`: Containerstatus anzeigen.
- `npm run backup:create`, `npm run backup:verify`, `npm run backup:restore-copy`: Datensicherung der Anwendungstabellen und Medien inkl. SHA-256, Wiederherstellung nur in getrennte Testdatenbank. Nur lokale Standardkonfiguration; Studio vor Sicherung stoppen. Details: [Backup und Restore](docs/backup-restore.md).
- Projektübersicht leert veraltete Projektliste bei fehlgeschlagenem Verbindungsversuch und deaktiviert Projekterstellung, bis die Verbindung wieder bestätigt ist.
- Keine neuen Abhängigkeiten oder DB-Migration. RC statt Final; lokale Abnahme inklusive echter Wiederherstellung und Build offen. [Abnahme](docs/acceptance-v0.5.0-rc.1.md).

## Advanced Headless CMS (v0.5.0-alpha.15)

- Eigene Karten- und Detailseitenlayouts: Container mit dem visuellen Editor gestalten und speichern. Unter Inhalte → Mit Website verbinden → Kartenlayout / Detailseitenlayout gestalten die Seite und den Container auswählen, übernehmen, Text-, Bild- und Alt-Text-Felder zuordnen und die Kartenliste speichern.
- Layouts sind unabhängige Kopien; keine automatisch synchronisierten globalen Komponenten. CSS-Klassen werden beim Kopieren in lokale Basis-Styles aufgelöst. Die Quellseite bleibt eine normale Seite und wird unverändert exportiert. Die Liste wird weiterhin vor dem Footer eingefügt, Detail- und Rücklinks werden automatisch erzeugt. Kartentitel-Feld bleibt für Linktexte und Metadaten erforderlich.
- Vorschaubild mit erstem sichtbaren Eintrag; ohne Einträge wird das Layout ohne Datenbindung gezeigt. Leere Bildfelder erhalten einen transparenten Platzhalter. Max. 40 Nodes, 120 KB und 60 Zuordnungen je Layout; das Gesamtdokumentlimit (300 Nodes) gilt weiter. Bei großen Kartenlayouts das Listenlimit reduzieren.
- CMS-Bildfelder akzeptieren jetzt Medienreferenzen und HTTPS-URLs; Medienbibliotheksauswahl direkt beim Bearbeiten eines Datensatzes. Referenzen aus Collections und Layouts werden serverseitig überprüft und in der Medien-Verwendungsübersicht des Projekts angezeigt. Der Export enthält verwendete Bibliotheksbilder lokal; Entwürfe werden nicht als Einträge exportiert. Die lokale JSON-API liefert bei Bibliotheksbildern interne Referenzen, keine öffentlichen Cloud-URLs.
- Zusätzliche Filter: enthält / beginnt mit (Groß-/Kleinschreibung egal), bestehende exakte Filter unverändert.
- Keine neuen Abhängigkeiten oder DB-Migration; bestehende Standardlisten und Detailseiten behalten ihr Verhalten. Noch offen: Relationen zwischen Collections, frei platzierbare dynamische Listen, eigenständiger Template-Editor, gemeinsame Komponenten, projektbezogene Medien, Cloud/Identity.

## Advanced Components II (v0.5.0-alpha.14.1)

- Zwei neue Sektionen im Elementekatalog: Tabs · freie Inhalte und Dialog · Pop-up (18 Sektionen, 27 Katalogeinträge).
- Im Inspector eines Nicht-Galerie-Containers den Modus „Tabs“ oder „Modales Pop-up“ wählen. Direkte Kinder eines Tab-Containers sind jeweils ein Tab; deren Elementnamen sind die sichtbaren Tab-Titel. Der Name eines Dialog-Containers ist die Beschriftung der Öffnen-Schaltfläche und der Dialogname.
- Im Editor bleiben Inhalte sichtbar. Live-Demo und statischer Export nutzen Tastaturbedienung der Tabs sowie einen nativen modalen Dialog mit Escape, Schließen-Schaltfläche und Fokus-Rückgabe. Ohne JavaScript bleiben Tabs als Inhaltsblöcke und der Dialog als aufklappbarer Inhalt zugänglich.
- Hierarchiesuche im Navigator: nach Namen oder internem Elementtyp filtern, Elternpfade sichtbar lassen, bestehende Einklappzustände nach Löschen des Suchbegriffs wiederherstellen. Drag & Drop im Suchmodus deaktiviert, um mehrdeutige Einfügeziele zu vermeiden.
- Galerie, Akkordeon und interaktiver Container sind alternative Modi. Keine neuen Abhängigkeiten oder Datenbankmigration; lokale Sicherheitsgrenze unverändert.
- Offen: globale Komponenten, frei positionierte Menü-Overlays, Formulare, Gruppenverschieben, Sperren/Ausblenden, Direkttext und Resize. Sie werden nicht als implementiert ausgewiesen.

## Components & Responsive Navigation (v0.5.0-alpha.14)

- Bestehende Navigation: Abschnitt mit semantischem HTML-Element `nav` wählen, dann im Inspector „Mobiles Hamburger-Menü“ aktivieren. Bis 768 px klappt die Navigation ein (inklusive Marke); Desktop bleibt sichtbar. Ohne JavaScript bleiben alle Links zugänglich.
- Optionaler Sticky Header für `nav` und `header` (oben beim Scrollen, innerhalb des Seitencontainers). Eigene Farben bleiben erhalten; ohne Hintergrundfarbe wird der Surface-Token verwendet.
- Aufklappbarer Container mit frei editierbaren Kindern und Titel: Menügruppe oder Inhaltsakkordeon via nativem `details`/`summary`. Inhalt ist vertikal gestapelt; keine frei positionierten Overlay-Dropdowns. Galerien und aufklappbare Container sind alternative Modi.
- Fünf neue Sektionsvorlagen (Navigation · Hamburger, Navigation · Menügruppe, Akkordeon · freie Inhalte, Preise · Vergleichskarten, Call to Action · Banner). Im Elementekatalog verfügbar; Beispiel-Links und Texte bitte anpassen.
- Im Editor bleiben Inhalte offen, Sticky-Verhalten ist deaktiviert; Live-Demo und statischer Export zeigen die Interaktion. Der optionale JS-Dateiname `gallery.js` bleibt aus Kompatibilitätsgründen erhalten und enthält nun bei Bedarf auch die Menülogik.
- Bei gemeinsamen Layouts auf der Startseite editieren; die Änderung wird auf Unterseiten übernommen. Die automatische Neu-Konfiguration der Seitennavigation baut weiterhin eine flache Menüstruktur neu auf. Eigene Menügruppen danach anlegen.
- Schema v1 bleibt erhalten, keine neuen Abhängigkeiten oder Datenbankmigration. Bestehende Dokumente sind unverändert, solange die neuen Optionen nicht aktiv sind.
- Zum Stand Alpha.14 noch offen: Overlay-Dropdowns, Tabs, modale Website-Komponenten, Formularverarbeitung, globale Komponenten jenseits gemeinsamer Layouts, erweiterte Animationen sowie die übrigen Editor-Interaktionen.

## Advanced Editor Interaction (v0.5.0-alpha.13)

- Navigator: Strg-Klick (macOS Cmd) für Mehrfachauswahl, Shift-Klick für den sichtbaren Bereich zwischen aktivem Element und Ziel. Pfeile klappen Unterbäume ein/aus, ohne das Dokument zu ändern.
- Rechtsklick: Umbenennen (ein Element), Duplizieren und Entfernen. F2 startet eine Inline-Umbenennung; Enter übernimmt, Escape oder Fokusverlust bricht ab. Strg+D dupliziert, Entf entfernt im Studio-Fenster; nicht in Eingabefeldern oder offenen Dialogen.
- Mehrfachauswahl: eigener Inspector für gemeinsames Duplizieren/Entfernen. Eltern mit ausgewählten Nachfahren werden als ein Teilbaum behandelt; alle Änderungen einer Gruppenaktion bilden einen Undo-Schritt. Kopien erhalten frische IDs. Interne Anker innerhalb eines kopierten Teilbaums folgen der Kopie; Verweise zwischen getrennten Teilbäumen bleiben auf ihren bisherigen Zielen.
- Vorschau markiert weiterhin nur das aktive Element. Ein Klick in die Vorschau setzt die Mehrfachauswahl zurück; die direkte Entfernen-Schaltfläche und die zeilenweisen Papierkörbe beziehen sich jeweils nur auf das jeweilige Element. Mehrfach-Drag-and-Drop, gemeinsames Styling, Sperren/Ausblenden, Direkttext und Resize sind noch nicht implementiert.
- Keine neuen Abhängigkeiten oder Datenbankmigrationen. Sicherheitsgrenze unverändert: nur lokale Nutzung.

## Studio Redesign (v0.5.0-alpha.12)

- Einheitliches Midnight-Blue-Design für alle Studio-Arbeitsbereiche, Dialoge und Bedienelemente.
- Ruhige dunkle Flächen, blaue Fokus-/Auswahlzustände und kompaktere Editor-Navigation.
- Website-Design, Dokumente, Datenbank, Medien und Export bleiben unverändert. Nur Editor-Markierungen im iframe erhalten die neue Akzentfarbe.
- Keine neuen Abhängigkeiten oder Migrationen.

## Quick Remove (v0.5.0-alpha.11)

- Papierkorb neben jedem Element im Navigator; entfernt genau diese Zeile.
- Auswahl im Editor: kleiner Entfernen-Button am markierten Element. Entf funktioniert auch bei Fokus im Vorschau-iframe.
- Inspector: Entfernen oben bei Element-Aktionen und zusätzlich ganz unten. Texteingaben, Dialoge und Besucheransicht sind vom Lösch-Shortcut ausgenommen. Container mit Kindern erfordern eine Bestätigung; Undo stellt den Baum wieder her. Medienbibliothek und andere Projekte werden nicht gelöscht.

## Gallery Editing & Navigator UX (v0.5.0-alpha.10)

- Im Editor eine Galerie, deren Sektion oder eines ihrer Bilder auswählen. Rechts unter **Galeriebilder** die Aktion **Bilder auswählen & sortieren** öffnen. Vorhandene Bilder sind bereits in der Liste, können neu sortiert, entfernt oder wieder hinzugefügt werden. Weitere Bibliotheksbilder werden per Mehrfachauswahl ergänzt. Erst Übernehmen ändert das Dokument; Undo stellt den vorherigen Stand wieder her.
- Vorhandene Bild-IDs, individuelle Styles und Alt-Texte bleiben beim Umsortieren erhalten. Neue Bibliotheksbilder verwenden im Datenbankprojekt Medienreferenzen, im lokalen Entwurf portable Bilddaten. Bilder aus gemischten Containern werden nicht automatisch gelöscht.
- Der Navigator zeigt standardmäßig die Struktur. **Weitere Einfügeoptionen** und die Hilfe sind eingeklappt. Der visuelle Elementekatalog und sein Drag & Drop bleiben erhalten. Der frühere Klickmodus „In Vorschau platzieren“ wurde aus der UI und der Auswahl-Logik entfernt.
- Keine neuen Abhängigkeiten oder Datenbankmigration. Weiterhin ausschließlich lokale Entwicklung.

## Media References & Server Templates (v0.5.0-alpha.9)

- Neue Bibliotheksbilder in Datenbankprojekten speichern `cf-media:<sha256>` statt Base64-Kopien. Bestehende eingebettete Bilder und lokale Entwürfe bleiben unverändert. Direkte lokale Einzeluploads und Collection-Bild-URLs verwenden noch das alte Modell.
- Studio, Live-Demo, Vorlagen und ZIP-Export lösen Referenzen auf. Fehlende Medien blockieren den Export; beim Bearbeiten erscheint ein Lade-/Fehlerhinweis. Der JSON-Seitenexport versucht portable Kopien und bietet sonst einen Referenz-Entwurf mit separater Mediensicherung an.
- Medien werden archiviert statt physisch gelöscht. Archivierte Dateien belegen weiterhin Speicher und können wiederhergestellt werden. Die Bibliothek bleibt installationsweit; direkte Seitenreferenzen im aktuellen Projekt werden angezeigt (keine vollständige Verwendungsanalyse).
- Eigene Sektionsvorlagen in Datenbankprojekten werden in `cf_section_libraries` mit eigener Revisionsprüfung gespeichert. Bisherige lokale Vorlagen können bewusst übernommen werden. Der lokale Editor verwendet weiterhin LocalStorage.
- Keine neuen npm-Abhängigkeiten. Die zusätzliche Tabelle entsteht beim ersten Zugriff auf die Projekt-API. Vor Updates PostgreSQL und das Medienverzeichnis separat sichern. Nicht öffentlich bereitstellen.

## Live-Demo Vollbild (v0.5.0-alpha.8)

- Hervorgehobener Live-Demo-Einstieg in der Kopfleiste und direkt an der Editor-Vorschau.
- Vollbild mit nativer Fullscreen API auf der inneren Vorschau-Hülle, alternativ browserfensterfüllende Ansicht. Seitenverlauf, Gerätegröße und iframe bleiben erhalten.
- Kein Datenmodell-, Export- oder Datenbankwechsel.

## Visitor Preview & Visual Element Catalog (v0.5.0-alpha.7)

- **Live-Demo** im Studio: aktueller gültiger Entwurf, interne Seiten und generierte Detailseiten, zurück/weiter, Desktop/Tablet/Mobil, FAQ, Lightbox und Slideshow. Kein Publish und keine Änderungen am Entwurf. Externe Links und unbekannte Seiten werden bewusst nicht geöffnet.
- **Elementekatalog** im Navigator: neun Grundelemente und elf Sektionsvorlagen mit gerenderten Miniaturen im Projektdesign, Suche, Typ-/Kategorie-Filter, Drag-and-Drop oder Einfügen per Button. Eigene Vorlagen weiterhin über den vorhandenen Dialog.
- Der Editor-iframe bleibt opaque-origin (`sandbox="allow-scripts"` ohne `allow-same-origin`). Während des Ziehens hält eine transparente Ebene die Zeigerereignisse im Studio; der iframe meldet ausschließlich das Ziel zurück.
- Keine neuen Abhängigkeiten oder Datenbankmigration. Medienreferenzen und Authentifizierung bleiben offen.

## Advanced Content Management (v0.5.0-alpha.6)

- **Inhalte → Mit Website verbinden → + Kartenliste verbinden**: bis zu drei unterschiedliche Collections je Seite. Bestehende Alpha.5-Bindungen bleiben erhalten; beim Ändern wird die neue Listenstruktur gespeichert. Pfeile ändern die Reihenfolge.
- Je Liste: exakter Feldwertfilter (Groß-/Kleinschreibung egal), Sortierung nach skalarem Feld, maximal 1–20 Karten. Nur freigegebene Einträge erscheinen. Bei Zahlen muss der Filterwert der gespeicherten Zahl als Text entsprechen (z. B. `2`); bei Boolean Ja/Nein auswählen.
- **Detailseiten**: aktivieren, ausführliches Textfeld wählen, speichern. Die Vorschau der erzeugten Seiten steht unter den Listen. Im gesamten Website-ZIP erhält jede sichtbare Karte eine verlinkte statische Detailseite samt Rücklink. Stabile ID-basierte URL, max. 100 generierte Detailseiten je Projekt. Detailseiten sind abgeleitet und nicht einzeln im Seiteneditor bearbeitbar. Beim erneuten Veröffentlichen das alte Ausgabeverzeichnis ersetzen, damit entfernte Dateien nicht online verbleiben.
- Bestehende Collections um neue Felder ergänzen; bestehende Werte bleiben erhalten. Datensätze nach Freitext und Status filtern. Feldschlüssel und -typen bleiben unveränderlich.
- Im Datenbankeditor exportiert der ZIP-Button die gesamte Website inklusive aktuellem gültigen Entwurf (ohne diesen automatisch zu speichern). Einzel-HTML-Dateien enthalten keine verlinkten Detailseiten. Keine neuen Abhängigkeiten oder DB-Migration. Medien-IDs, Cloud Storage, flexible Block-Bindungen und öffentliche Authentifizierung bleiben offen.

## Content Collections (v0.5.0-alpha.5)

In einem PostgreSQL-Projekt auf **Inhalte** klicken (auch direkt im Editor erreichbar). Collections mit typisierten Feldern erstellen, Datensätze speichern und einzeln freigeben. Unter „Mit Website verbinden“ eine Seite und die Feldzuordnung für eine responsive Kartenliste wählen (ab Alpha.6 bis zu drei). Freigegebene Datensätze erscheinen in der Vorschau und im nächsten statischen Export; Entwürfe bleiben ausgeschlossen. Die lokale JSON-API kann über den Link in der Inhaltsverwaltung geprüft werden. Keine öffentliche API oder Live-Aktualisierung bereits exportierter Websites.

Collections werden als projektbezogene Metadaten der Startseite im vorhandenen `pages`-JSONB gespeichert. Kein neues DB-Schema, keine neuen Abhängigkeiten. Siehe `docs/acceptance-v0.5.0-alpha.5.md` für Grenzen und Abnahme.

## Section Library (v0.5.0-alpha.4)

- Editor → Navigator → „Sektionen & Vorlagen“: elf gerenderte Sektionsvorschauen in den aktuellen Projektfarben, Kategorien und eigene Vorlagen. Die eingefügte Sektion erhält neue Element-IDs und wird am Seitenende hinzugefügt.
- Abschnitt/Container im Navigator markieren, Bibliothek öffnen und unter „Auswahl als eigene Vorlage speichern“ benennen. Eigene Vorlagen liegen pro Projekt in diesem Browser (LocalStorage; max. 20 Vorlagen / 1,5 Mio. Zeichen), nicht in PostgreSQL. Die Vorlage ist eine Kopie; referenzierte CSS-Klassen werden in lokale Stile übernommen. Sie ist nicht automatisch mit bereits eingefügten Sektionen verbunden. Browserdaten sichern; für ein dauerhaftes Backup einer eingefügten Vorlage kann das Seitendokument als JSON exportiert werden.
- Galerie aus Medienbibliothek einfügen, den Bildcontainer auswählen und rechts „Galerie-Layout“ ändern. Grid nutzt die bekannten Grid-Einstellungen; Masonry verwendet CSS-Spalten (3/2/1), Slideshow Scroll-Snap mit Zurück/Weiter im HTML-/ZIP-Export. In der Editor-Vorschau sind die Export-Steuerelemente deaktiviert; horizontal scrollen oder Bilder im Navigator auswählen. Kein automatischer Bildwechsel. Masonry hat eine spaltenweise Lesereihenfolge.
- Die lokale Medienbibliothek, portable Bildkopien und das PostgreSQL-Schema bleiben unverändert. Keine neuen Abhängigkeiten. Echte Medienreferenzen, projektbezogene Medienverwaltung, serverseitige Vorlagenspeicherung und Dropdown-Navigation sind weiterhin offen.

## Start (Windows / VS Code)

Voraussetzungen: Node.js 22.16+ (Node 24 empfohlen), npm, optional Git. Aus dem Projektordner:

```powershell
node -v
npm -v
npm install
npm run typecheck
npm test
npm run dev
```

Öffnen: http://localhost:3002 (Server bindet nur an 127.0.0.1). Beenden mit Strg+C. Produktionsbuild lokal: `npm run build`, danach `npm run start`. `npm run lint` prüft das Studio und den Kern. Nach erfolgreicher Erstinstallation die erzeugte package-lock.json committen und künftig `npm ci` nutzen. Kein Lockfile in diesem Starter, da die npm-Registry in der Erstellungsumgebung nicht erreichbar war. Keine ungeprüften Dependency-Upgrades mit `npm audit fix --force`.

## Design Studio (v0.3.1)

- In der oberen Navigation „Design Studio“ öffnen. Links Farbvorlagen auswählen, rechts globale Farben, Schriftfamilien, Schriftgrößen, Abschnittsabstand, Radius und Button-Padding bearbeiten. Die Mitte zeigt die echte generierte Website oder CSS.
- Alte Entwürfe bleiben unverändert, bis „Designsystem übernehmen“ bestätigt wird. Dabei werden nur bekannte Vorlagenfarben sowie exakt passende Northline-Standardwerte angebunden; individuelle andere Werte bleiben erhalten. Gleiche Farbwerte lassen sich nicht nach ihrer ursprünglichen Absicht unterscheiden. Die Umstellung ist ein Undo-Schritt.
- Ein Klick auf eine Farbvorlage aktiviert das Designsystem bei alten Entwürfen erst nach Bestätigung. Neue Testwebsites (Reset) und leere Projekte verwenden das globale Design automatisch.
- Farbe im integrierten HEX-/RGB-Editor einstellen und mit OK/Übernehmen bestätigen. Kein Windows-Farbdialog. Lokale Einstellungen im Element-Inspector haben Vorrang. „Reset“ im Inspector entfernt die individuelle Eigenschaft, sodass globale Defaults greifen, soweit die Eigenschaft vererbt wird.
- Globale Farben steuern verknüpfte Eigenschaften, die Seitenfläche, Standardtext, Buttons und Fokusakzent. Bilder selbst werden nicht eingefärbt. Nicht alle Werte eines bestehenden Layouts werden automatisch ersetzt.
- Speicherung, JSON und HTML/CSS-Export verwenden das gleiche Dokumentmodell. Keine neuen Abhängigkeiten, Lockfile und npm-Manifest-Versionen bleiben unverändert.

Abnahme: `docs/acceptance-v0.3.1.md`. ZIP-Webexport und erweiterte Komponenten sind in v0.4 verfügbar.

## Erster Durchlauf – Visual Builder & Design Engine

1. In der Übersicht „Website bearbeiten“ öffnen. Alternativ „Leere Seite“ wählen (Bestätigung erforderlich).
2. Links einen Baustein oder eine vorgefertigte Sektion hinzufügen. Bei Auswahl eines Containers wird der Baustein als Kind eingefügt, bei einem Blatt danach. „Am Seitenende“ fügt auf oberster Ebene ein. Sektionen werden am Seitenende hinzugefügt.
3. Elemente im Navigator oder direkt in der Vorschau auswählen und im Inspector bearbeiten. In beiden Bereichen können vorhandene Elemente mit gedrückter Maustaste verschoben werden. Drag & Drop: obere/untere Kante = davor/danach, Mitte eines Containers = hinein. Ohne Maus: Hoch/Runter und Zielcontainer im Inspector.
4. Duplizieren, Kopieren/Einfügen (interne Zwischenablage), Löschen und Undo/Redo ausprobieren. Easy blendet Designfelder aus, Advanced zeigt sie. Der Modus ist kein Berechtigungssystem.
5. Zwischen Desktop, Tablet, Mobil wechseln; Auswahlumrandung erscheint ausschließlich in der Vorschau. Die Vorschau hat keine aktiven Navigationslinks. Im Editor läuft ausschließlich die feste Nachrichten-Brücke in einem iframe ohne Same-Origin-Rechte. Die Breite ist durch verfügbaren Platz begrenzt. Tablet-Regeln gelten bis 1024 px, Mobilregeln bis 768 px.
6. Gültige Entwürfe werden im localStorage dieses Browsers gespeichert. JSON exportieren/importieren ermöglicht Projektbackups (max. 2 Mio. Zeichen); ein Import ersetzt nach Bestätigung den Entwurf. Die Undo-Historie (40 Schritte) bleibt nur bis zum Reload erhalten. Ungültige Änderungen werden nicht gespeichert; Speicherfehler werden angezeigt. Kein Mehrtab-Konfliktschutz.
7. HTML/CSS ansehen und exportieren. Die eigenständige HTML-Datei funktioniert ohne CMS-Server; extern verlinkte Bilder bleiben externe Abhängigkeiten. Links sind im Export aktiv.
8. Reset stellt die Testwebsite wieder her (Bestätigung, Undo möglich).

## Module

- `packages/document`: Schema v1, acht Primitives, Registry, URL- und Style-Validierung, Baumsuche und unveränderliche Updates.
- `packages/renderer`: HTML-Escaping, stabile IDs/Klassen, semantische Tags, CSS und mobile Regeln, HTML-Ausgabe und Sandbox-Vorschau.
- `apps/studio`: Next.js App Router, Editor, Übersicht, Navigator, Inspector, Code-Ansicht und Downloads.
- `examples/northline.ts`: fiktive Architektur-Website, alle acht Primitives.
- `tests/core.test.mjs`: unabhängige Core-Tests mit Node Test Runner.
- `docs/adr`: dokumentierte Architekturentscheidungen; `ROADMAP.md`: vollständiger bisheriger Masterplan (Ziele, keine implementierten Funktionen).

## Kern ohne npm-Abhängigkeiten ausprobieren

```powershell
npm test
npm run example
```

Der Generator schreibt `examples/generated/index.html` + `styles.css`, `northline.html` und `document.json`. `npm run typecheck:core` benötigt TypeScript (lokal per npm install oder bereits global installiert). Die generierten Dateien sind nicht als Quellcode gedacht.

## Verifizierungsstand

Node 22.16: 67 Core-Tests bestanden, Core-Typecheck erfolgreich, TSX-Syntax geprüft. Isolierter Chromium-Test des generierten iframe: Auswahl, Auswahlmarkierung, Pointer-Drop, inaktive Navigation, opaque Origin und Mobile-CSS bestanden. Vollständiges Next.js-Typecheck, ESLint, Production Build, Browser-Abnahme des Studios und PowerShell-Ausführung sind offen; bitte lokal prüfen. Die bestehende Lockfile und sämtliche npm-Paketversionen/Abhängigkeiten bleiben unverändert; die App-Release-Version lautet v0.3.0.

## Bewusste Grenzen

Ein lokaler einseitiger Entwurf pro Browser und Origin; keine Datenbank, Cloud-Synchronisation, echte Benutzerkonten, Medienbibliothek, API-Anbindungen oder Veröffentlichung. Direkte Auswahl und Pointer-Drop im iframe sowie Pointer-Drop im Navigator. Bereichsübergreifendes Ziehen von der Palette in den iframe ist nicht implementiert; stattdessen „In Vorschau platzieren“. Keine pixelbasierte Positionierung, Inline-Textbearbeitung, frei programmierbaren Animationen, wiederverwendbaren Klassen/Varianten oder Medien-Uploads. Fokus-Styles bitte im exportierten HTML prüfen; Links in der Vorschau sind inaktiv. Die Browser-Zwischenablage ist nur für Code vorgesehen, Bausteine werden intern kopiert. Kein vollständiger Accessibility-Audit. Keine freie HTML-/JS-Ausführung. Schema v1 bleibt kompatibel. Ein gelöschtes Linkziel kann bestehende Fragmentlinks ungültig machen; Linkprüfung und erweiterte Design-Engine folgen später. Keine produktive Bereitstellung.

## Design-Engine v0.3

- Advanced → Design & Responsive: Basis, Tablet, Mobil, Hover, Fokus. Leere Overrides erben. Die Ebene und die Vorschaugröße sind separat wählbar.
- Globale Website-Farben: Token im Farb-Inspector zuweisen; anschließend die globale Farbe ändern. Bestehende Entwürfe behalten ihre bisherigen expliziten Farben. Die Northline-Vorlage bindet nach Reset Primär- und Oberflächenfarben bereits an Tokens. Vor Reset JSON-Backup erstellen.
- Neue Bausteine: Typ wählen, „In Vorschau platzieren“, dann Ziel anklicken (Container: hinein, sonst danach). Für leere Seiten + Element verwenden.
- Die Exportdatei enthält weder die Nachrichten-Brücke noch Auswahl-Attribute. Alle Designregeln erscheinen in CSS.
- Siehe `docs/acceptance-v0.3.0.md` für die lokale Abnahme.


## v0.4.0 – Static Export & Advanced Components

- **Export & SEO**: Seitentitel, Beschreibung, Sprache, HTTPS-Canonical und noindex. Prüfhinweise zu Überschriften, Alt-Texten, fehlenden Ankern, externen Bildern und Zielpfaden.
- **ZIP exportieren**: index.html, styles.css, bei Bildzoom gallery.js, deduplizierte eingebettete Rasterbilder, robots.txt, optional sitemap.xml sowie README und JSON-Manifest. Die Website benötigt keine ContentForge-Runtime. Externe Bilder und andere Seiten werden nicht abgerufen.
- **Lokale Bilder**: Im Bild-Inspector PNG/JPEG/WebP bis 8 MB wählen; der Browser decodiert, skaliert auf maximal 1600 px und komprimiert. Je Bild maximal 900.000 Zeichen als Data-URL; lokales Dokumentlimit weiterhin 2 Mio. Zeichen. Keine Medien-Datenbank oder Cloud-Uploads.
- **Wiederverwendbare Klassen**: Im Advanced-Inspector Basis-Stile als benannte CSS-Klasse speichern (max. 40), zuweisen, aktualisieren oder mit Erhalt der Stile lösen. Individuelle Stile, Breakpoints und Zustände überschreiben die Klasse. Die Klassen selbst enthalten vorerst nur Basis-Stile; keine frei editierbaren CSS-Regeln.
- **Bausteine**: FAQ mit nativem details/summary, Galerie mit optionalem Bildzoom, Navigation als Komposition; Section kann section/nav/header/footer sein. Die Editor-Vorschau zeigt FAQ geöffnet und deaktiviert die Navigation und den Bildzoom; der Export ist interaktiv.
- **Vertex Services**: zweite, fiktive Website-Vorlage über die Übersicht. Vorlagenwechsel ersetzt den aktuellen Entwurf nach Bestätigung und ist während der Sitzung rückgängig machbar. JSON vorher sichern.
- **Quellcode-Ansicht**: HTML, CSS, JS; separate Einzeldateien enthalten ggf. Referenzen aufeinander, vollständige ZIP für unabhängiges Hosting verwenden.

Die semantische/SEO-Prüfung ist eine Heuristik und kein vollständiges Barrierefreiheits-, Sicherheits- oder Performance-Audit. Das Produkt bleibt lokal und einseitig; keine Mehrseitenverwaltung, API-Anbindung oder Anmeldung. Npm-Workspace-Paketversionen sind weiterhin 0.1.0; die Produktversion ist 0.4.0. Abnahme: `docs/acceptance-v0.4.0.md`.


## v0.5.0-alpha.1 – Local Media Library

Neu: Arbeitsbereich **Medien** mit persistentem lokalem Dateispeicher, Mehrfachupload (auch per Drag & Drop), Ordnerzuordnung, Suche, Dateimetadaten und Bildvorschau. Der Editor kann ein Bild aus der Bibliothek übernehmen oder eine neue Grid-Galerie aus mehreren ausgewählten Bildern erstellen. Die Auswahlreihenfolge bestimmt die Galerie-Reihenfolge.

- Start wie bisher: `npm run dev`, `http://localhost:3002` (Server bindet an 127.0.0.1). Keine weiteren Pakete, Docker oder Cloud-Konten nötig.
- Standard-Speicher: `.contentforge-data/media` relativ zum Studio-Prozess (bei npm Workspace-Start normalerweise `apps/studio/.contentforge-data/media`). Optional vor dem Start `CF_MEDIA_DIR` auf einen absoluten lokalen Pfad setzen. Dieses Verzeichnis sichern; nicht in Git einchecken. Dateien bleiben bei Serverneustart erhalten.
- Browser encodiert Rasterbilder (max. 8 MB Eingabe) auf maximal 1600 px, bevorzugt WebP. Es wird nur die optimierte Datei übertragen, nicht das Original. Je Bild gilt ein Data-URL-Limit von 900.000 Zeichen. Bibliothekslimit: 100 Bilder / 50 MB. Maximal 20 Dateien pro Upload bzw. Galerieauswahl.
- API: `GET /api/media` listet Metadaten; `POST` fügt ein Bild hinzu; `GET /api/media?id=…` liefert die Rasterdatei; `&format=data` liefert eine portable Data-URL; `PATCH` ändert Metadaten; `DELETE` entfernt den Bibliothekseintrag.
- Der lokale Store implementiert ein `MediaStore`-Interface, speichert binäre Bilddaten getrennt von JSON-Metadaten und dedupliziert per SHA-256. Die API hat lokale Host-/Origin-Prüfungen, Request-Limits und Raster-Signaturprüfung. Keine Benutzeranmeldung, kein Mandantenschutz, keine vollständige serverseitige Bilddecodierung: **nicht öffentlich deployen**.
- Eingefügte Bilder sind vorerst Snapshots im bestehenden Dokumentmodell. JSON- und ZIP-Exporte bleiben eigenständig. Änderungen oder Löschung in der Bibliothek ändern bereits eingefügte Bilder nicht. Das bestehende 2-Mio.-Zeichen-Entwurfslimit gilt weiterhin; mehrere große Bilder können es erreichen. Dauerhafte referenzbasierte Medienverwendung, größere serverseitig gespeicherte Entwürfe und PostgreSQL folgen.
- In dieser Alpha: Grid-Galerien mit vorhandener Zoom-Funktion, keine Masonry-/Slideshow-Layouts, keine Hintergrundbildauswahl, keine separate Thumbnail-Pipeline, keine Cloud-Anbindung und keine Mehrseitenverwaltung. Die Ordner sind flache Metadaten, keine echte verschachtelte Dateihierarchie.

Abnahme: `docs/acceptance-v0.5.0-alpha.1.md`. `npm test` führt jetzt Core- und Medien-Tests aus. Paketversionen und Abhängigkeiten bleiben unverändert.

## CMS Foundation (alpha.2)

Install new dependencies with `npm install`. Start Docker Desktop and run `npm run db:up`, then `npm run dev`. PostgreSQL listens on `127.0.0.1:5435`; the API creates its initial table on demand. Set `DATABASE_URL` if using a different local database. Use `npm run db:down` to stop without deleting data. Do not remove the named volume. The old draft is accessible via Lokaler Editor or explicit import. See `docs/acceptance-v0.5.0-alpha.2.md` for limits and acceptance tests. No public deployment yet.

## Unified Workspace (v0.5.0-alpha.3)

- Projekt öffnen → großer Button „Website bearbeiten“. Im Editor die aktuelle Seite oben auswählen oder links zwischen „Elemente“ und „Seiten“ wechseln. Beim Wechsel wird ein ungespeicherter gültiger Entwurf zuerst gespeichert; Fehler halten die Seite offen. Undo/Redo ist weiterhin seitenbezogen und wird beim Wechsel neu initialisiert.
- „+ Neue Seite“ öffnet neun Vorlagen mit echten, verkleinerten HTML/CSS-Vorschauen im aktuellen Projektdesign. Vorlagen enthalten Beispielillustrationen und statische Platzhalter, keine funktionierenden Formulare, Blog- oder Recruiting-Anbindungen.
- Standardseiten beziehen Header/Nav und Footer aus den obersten semantischen Abschnitten der Startseite. Fehlende Bereiche werden beim Anlegen einer gemeinsamen Seite ergänzt. Vorhandene Alpha.2-Seiten bleiben individuell, bis man das Layout bewusst umstellt. Individuelle Header/Footer können zu doppelten Bereichen führen; der Dialog warnt davor. Gemeinsame Bereiche werden auf der Startseite bearbeitet.
- Navigation in der Projektzentrale: vorhandene Seiten auswählen, per Pfeiltasten sortieren, übernehmen. Das ersetzt nach Bestätigung die bisherigen obersten Nav-Abschnitte der Startseite. Die generierten Menülinks verwenden stabile Seiten-IDs; Umbenennen, neue URL und Löschen aktualisieren die Links. Das Menü ist flach; Untermenüs und Drag & Drop folgen später.
- Keine neue Datenbankmigration und keine neuen npm-Abhängigkeiten; die optionalen Layout- und Menüfelder werden in der vorhandenen JSONB-Seitenstruktur gespeichert.
- Medienreferenzen, Cloud, Login, persistente Revisionen und dynamische Inhalte bleiben geplant. Nur lokale Nutzung.
