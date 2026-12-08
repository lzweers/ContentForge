# Lokale Datensicherung und Wiederherstellung (v0.6.0-alpha.2)

Gilt ausschließlich für die lokale Standardinstallation: Docker Compose Service `postgres`, Datenbank `contentforge`, Benutzer `contentforge`, Host `127.0.0.1:5435` und Medienordner `apps/studio/.contentforge-data/media`. Bei abweichenden `.env`-Dateien bzw. Umgebungsvariablen bricht das Skript absichtlich ab. Keine produktive Cloud-Sicherung. Die Datenbank muss bereits durch einen erfolgreichen Studio-Aufruf initialisiert worden sein.

**Ab v0.6.0-alpha.1:** Dieses Anwendungsbackup schließt die lokalen Auth-Tabellen bewusst aus. Passwort-Hashes und Sitzungen werden nicht mitgesichert. In einer neu eingerichteten Wiederherstellungsumgebung muss ein Owner-Konto mit `npm run auth:setup` angelegt werden. Kein Auth-Passwort oder Auth-Datenbankdump veröffentlichen.

**Ab Alpha.2:** Backupformat 2 sichert auch die getrennten Workspace-Medienordner und die Workspace-Spalte der Projekttabelle. Alte Format-1-Backups bleiben lesbar. Auth-Konten/Sitzungen sind nicht enthalten. Benannte Konten mit denselben Workspace-IDs und neuen Passwörtern in der separaten Restore-Umgebung erneut anlegen; nicht geheime Zuordnungen separat sichern. Niemals auf Alpha.1 gegen die migrierte Datenbank zurückrollen: alte Versionen filtern nicht nach Workspace. Siehe [Workspace-Anleitung](acceptance-v0.6.0-alpha.2.md).

## Sicherung erstellen

1. Alle Änderungen speichern, Browser-Tabs schließen, Entwicklungsserver per Strg+C stoppen. Keine parallelen Studio-Instanzen oder anderen Schreibzugriffe; DB und Medien sind keine gemeinsame Transaktion.
2. Docker Desktop laufen lassen. Im Projektordner `npm run db:up` ausführen.
3. `npm run backup:create` ausführen. Das Skript meldet den absoluten Sicherungsordner (standardmäßig `../contentforge-data-backups/<Zeitstempel>`).
4. Den kompletten Ordner an einen geschützten weiteren Speicherort kopieren. Sicherung enthält private Daten und ist nicht verschlüsselt: nicht auf GitHub veröffentlichen.

Optional: `npm run backup:create -- "C:\Backups\CF-2026-12-07"`. Das Ziel darf noch nicht existieren und muss außerhalb des Quellcodeordners liegen.

Enthalten: PostgreSQL-Custom-Format-Dump der beiden aktuellen Anwendungstabellen `cf_projects` und `cf_section_libraries` (inkl. Seiten, Collections, Revisionen, Vorlagen); lokale Medienobjekte inkl. archivierter Bilder und Metadaten; SHA-256-Dateimanifest. Keine Docker-Volumes, Datenbankrollen, Datenbank-Serverkonfiguration, externen Bild-URLs, Browser-LocalStorage-Entwürfe oder Quellcode. Lokale Browserentwürfe und noch nicht gespeicherte Änderungen separat als JSON sichern. Quellcode-Backup des Updaters bleibt separat. Temporäre Medienordner werden nicht kopiert.

## Integrität prüfen

```powershell
npm run backup:verify -- "C:\Pfad\zum\Sicherungsordner"
```

Prüft Dateiliste, Dateigrößen, SHA-256, Dump-Kennung und Medien-IDs. Keine inhaltliche PostgreSQL-Validierung und keine Garantie, dass schon vor der Sicherung fehlende Medien vorhanden sind. Prüfsummen schützen vor versehentlicher Beschädigung, sind keine Signatur. Nur eigene, vertrauenswürdige Sicherungen wiederherstellen (SQL-Dumps können Code enthalten).

## Sichere Wiederherstellungsprobe

Studio stoppen; Docker und PostgreSQL laufen lassen. Die Originaldatenbank bleibt erhalten. Der folgende Befehl erzeugt ausschließlich eine neue `cf_restore_<32 hex Zeichen>`-Datenbank und einen separaten Medienordner. Der Dump wird mit `--single-transaction --exit-on-error` wiederhergestellt. Das Skript versucht im Fehlerfall ausschließlich die von ihm erzeugte Testdatenbank zu entfernen. Bei fehlgeschlagener Bereinigung meldet es Datenbankname und Pfad.

```powershell
npm run backup:restore-copy -- "C:\Pfad\zum\Sicherungsordner"
```

Der Befehl gibt `database` und `mediaDir` aus. Zum Testen ein **neues** PowerShell-Terminal öffnen, in den Projektordner wechseln und beide Werte exakt aus der Ausgabe übernehmen:

```powershell
$env:DATABASE_URL = 'postgresql://contentforge:contentforge_local@127.0.0.1:5435/cf_restore_HIER_DEN_NAMEN_EINSETZEN'
$env:CF_MEDIA_DIR = 'C:\Pfad\zum\Restore-Ordner\media'
npm run auth:setup
# Owner-Konto wird ausschließlich in der oben konfigurierten Restore-Datenbank angelegt.
# Weitere Workspace-Konten bei Bedarf mit denselben Workspace-IDs und neuen Passwörtern anlegen.
npm run dev
```

Die Beispielwerte sind Platzhalter. In `DATABASE_URL` den vollständigen ausgegebenen Datenbanknamen einsetzen. Projekte, Unterseiten, Collection-Einträge, Bilder, archivierte Medien, Vorlagen und Export vergleichen. Browser-LocalStorage gehört nicht zur Datenbank und kann weiterhin alte lokale Entwürfe enthalten; keine lokalen Entwürfe in der Wiederherstellungsprobe importieren. Studio anschließend stoppen, das separate Terminal schließen und Studio im ursprünglichen Terminal ohne diese Umgebungsvariablen starten (`npm run dev:local`). Niemals dieselben Umgebungsvariablen versehentlich für die Originalinstallation beibehalten.

Eine erfolgreiche Wiederherstellungsprobe muss lokal mit echtem PostgreSQL durchgeführt werden; die automatisierten Backup-Tests nutzen temporäre Dateien und simulierte Docker-Befehle. Testdatenbank und Restore-Ordner bleiben nach Erfolg für die Prüfung erhalten. Nach erfolgreicher Probe können sie bewusst manuell entfernt werden; vorher den vollständigen Namen kontrollieren. Kein automatischer Austausch der Live-Datenbank in diesem Release.
