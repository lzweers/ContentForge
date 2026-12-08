# Abnahme v0.6.0-alpha.1 — Local Identity & Authentication

**Nur lokale Entwicklung.** Ausgangspunkt RC.3. Kein öffentliches Hosting, keine Mandantentrennung, keine Produktionsfreigabe. Alte Projekte und Medien bleiben erhalten. Neue DB-Tabellen werden bei der CLI-Einrichtung bzw. beim Auth-Status erstmalig idempotent erstellt. Kein npm install erforderlich.

## Installation und erstmalige Einrichtung

1. Studio stoppen, Docker Desktop laufen lassen. Gespeicherte Projekte mit `npm run backup:create` sichern; lokale Browserentwürfe als JSON exportieren.
2. Updater `-CheckOnly`, dann installieren. `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.
3. `npm run db:up`, dann **einmalig** `npm run auth:setup`. Das generierte Passwort erscheint im Terminal. Im Passwortmanager speichern und Terminalausgabe vertraulich halten. Kein Standardpasswort und kein öffentliches Registrierungsformular. Das Setup überschreibt kein existierendes Konto.
4. `npm run dev:local`; http://localhost:3002 im Browser öffnen und mit dem generierten Passwort anmelden. Immer denselben Hostnamen verwenden (localhost oder 127.0.0.1); Cookies sind hostgebunden.
5. Passwort verloren? Studio stoppen, `npm run auth:reset` ausführen, neues Passwort speichern, Studio erneut starten. Bisherige Sessions werden ungültig. Eine ausgelöste Anmeldesperre läuft unabhängig davon nach höchstens fünf Minuten aus.

## Lokale Abnahme

- [ ] 237 Tests bestanden; zwei DB-Tests ggf. übersprungen; Typecheck/Lint/Build erfolgreich.
- [ ] Setup einmalig, erneutes Setup verweigert und lässt das alte Passwort gültig.
- [ ] Login-Screen vor Editor sichtbar; falsches Passwort verweigert; richtiges Passwort öffnet Projektübersicht.
- [ ] Bestehende Projekte, Medien, CMS-Collections und Website-Export verfügbar und unverändert.
- [ ] Ohne Cookie (privates Browserfenster) direkte GET-Anfragen an `/api/projects` und `/api/media` ergeben HTTP 401. Auch alle schreibenden Methoden müssen geschützt sein.
- [ ] Abmelden, bestätigen, anschließend API-Zugriff verweigert. Seitenwechsel und Browser-Reload bei gültiger Sitzung funktionieren.
- [ ] Nach `auth:reset` können alte Sessions und Passwort nicht mehr verwendet werden.
- [ ] Zwei Integrationstests mit separater lokaler Testdatenbank (`CF_TEST_DATABASE_URL`) durchführen; Auth-Test nutzt zufälliges Test-Schema und räumt es wieder auf. Keine produktive DB verwenden.
- [ ] Bestehende Backup/Restore-Probe aus RC.1 durchführen (Anwendungstabellen und Medien; keine Auth-Daten).

## Grenzen und Sicherheitsmodell

Ein einziger lokaler Owner hat Zugriff auf alle Projekte. Das Konto wird nur durch eine lokale CLI mit DB-Zugriff eingerichtet. Passwörter werden mit zufälligem Salt und scrypt (N=32768, r=8, p=3) gehasht; Sitzungen mit 256 Bit Zufall, SHA-256-Token-Digest und absolutem Ablauf nach zwölf Stunden gespeichert. HttpOnly-/SameSite=Strict-Cookie, kein Domain-Attribut. Kein Secure-Cookie, da lokale HTTP-Entwicklung. Lokale Origin-/Host-Prüfung, Cross-Origin-Resource-Policy, serverseitige Sessionprüfung in beiden bestehenden APIs, acht Anmeldeversuche pro globalem Fünf-Minuten-Fenster (auch erfolgreiche Versuche zählen); keine öffentlichen Accounts, keine E-Mail-Wiederherstellung, keine MFA, kein Audit Log. Lokale Prozesse, Browserprofil und Datenbankzugang sind vertrauenswürdig; der Login schützt nicht vor Personen mit Zugriff auf das Betriebssystem, Datenbank oder Browserprofil. Cookies sind nicht portgebunden. Keine öffentliche Bereitstellung oder echten Kundendaten. Sessions können bei Ablauf oder Reset zu nicht gespeicherten Änderungen führen: regelmäßig speichern; Abmelden warnt vor ungespeicherten Änderungen. Der Editor bleibt bei einem vorübergehenden Verbindungsfehler im UI, serverseitig schlagen API-Zugriffe fehl.

Datensicherungen enthalten absichtlich keine Auth-Tabellen, Passworthashes oder Sitzungen. Bei Wiederherstellung in eine neue Umgebung `auth:setup` erneut verwenden; bestehende Sicherungen sind unverändert kompatibel. Der Quellcode-Rollback entfernt den API-Schutz; nur offline und lokal verwenden.

## Prüfstatus

Automatisierte Unit-/Route-Tests mit simulierten SQL-Antworten sowie die bestehenden Dateisystemtests. Echte PostgreSQL-Abnahme, vollständiger Next.js-Build und Windows-PowerShell-Ausführung sind Release-Gates. RC.3 als lokal funktionierend gemeldet; keine vollständige v0.5-Final-Abnahme behauptet.

Bei Erstellung: 237 bestanden, 0 fehlgeschlagen, 2 übersprungen (DB). Core-/Studio-TypeScript und ESLint bestanden. Isolierter Chromium-Test des tatsächlichen React-Frontends mit simulierten APIs: Setup-Hinweis, falsches Passwort, Login und Projektabruf, Logout, abgelaufene Sitzung. Vollständiger Next.js-Build versucht, fehlendes natives Linux-SWC-Paket. Keine echte Windows-/PostgreSQL-Ausführung in dieser Umgebung.
