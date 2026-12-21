# Betrieb und Wiederherstellung

Dieses Kapitel beschreibt den Betrieb nach der Installation. Die Befehle werden im Verzeichnis `deploy/ionos` des aktiven Release-Checkouts ausgeführt. Die verantwortliche Person muss Zugang zum Server und zum freigegebenen Release haben. Änderungen an DNS, Secrets, Datenbankvolumes oder öffentlicher Produktion benötigen die dokumentierte Freigabe aus #117 beziehungsweise #115.

## Regelmäßige Zustandsprüfung

Den Zustand der Container und die begrenzten Logs prüfen. Die Vorlage begrenzt JSON-Logs je Container, ersetzt aber keine spätere Überwachung oder zentrale Aufbewahrung:

```bash
docker compose ps
docker compose logs --tail 200 caddy preview-app production-app preview-db production-db
curl --fail --silent --show-error https://PREVIEW_DOMAIN/health
curl --fail --silent --show-error https://PRODUCTION_DOMAIN/health
```

Ein erfolgreicher Health-Response ist nur eine technische Stichprobe. Nach Deployments auch mindestens eine repräsentative Detailseite und die korrekte Preview-Zugangssperre von außen prüfen. Bei Fehlern zuerst Containerstatus, Caddy-/App-Logs, DNS und Zertifikatsstatus prüfen; keine Secrets in Support-Tickets kopieren.

## Geprüften Release aktualisieren

Vor dem Update aktuellen Commit, aktive Image-ID, bisherigen eindeutigen Image-Tag und Datenmanifest dokumentieren. Die frühere Image-Version verfügbar halten. Migrationen und ihre Rückwärtskompatibilität prüfen. Vor Migration oder Datenimport klären, wie die betroffene Datenbank bei einem Fehler wiederhergestellt werden kann.

Den neuen Commit auschecken, in `.env` dessen eigenen Image-Tag setzen und das Web-Image einmal bauen. Bei Datenbankmigrationen auch das passende Tools-Image bauen. Auf einem neuen Host den aktuellen Ordner, die Compose-Projektkennung und die getrennten Umgebungsdateien vor dem Start prüfen.

```bash
docker compose config --quiet
docker compose build preview-app
docker compose up -d --no-deps --no-build --wait preview-app
```

RC nach dem Update gegen die Release-Checkliste prüfen. Nach Freigabe auf diesem Host dieselbe Image-ID für Produktion verwenden. Fehlt das Image, zuerst den geprüften Build oder Registry-Digest bereitstellen. Für den Wechsel Produktionsmigrationen und Datenimport gemäß Release-Entscheidung ausführen. Danach die App mit `docker compose up -d --no-deps --no-build --wait production-app` umstellen und die Zieladresse prüfen. Bei einer noch gesperrten Umgebung Caddy weiterhin mit der Vorschaltdatei betreiben.

## Neustart und Anwendungs Rollback

Bei einem Fehler zuerst `docker compose ps` sowie die Logs des betroffenen Dienstes prüfen. Einen gewöhnlichen Neustart nur für den betroffenen Dienst ausführen. Datenbank, TLS und App getrennt überprüfen.

```bash
docker compose restart preview-app
docker compose ps
```

Für einen App-Rollback zuerst die Kompatibilität zum aktuellen Datenbankschema bestätigen. Den zuvor aufgezeichneten Image-Tag in `.env` setzen. Den Rollback für den betroffenen Dienst ausführen, hier am Beispiel RC.

```bash
docker compose up -d --no-deps --no-build --wait preview-app
```

Anschließend Health, Login, Datenzählwerte und eine repräsentative Seite erneut prüfen. Ein App-Rollback setzt weder eine Migration noch importierte Daten zurück. Bei nicht kompatiblem Schema die Fehlerbehebung oder Wiederherstellung mit dem Betreiber abstimmen. Muss die öffentliche Produktion vorübergehend gesperrt werden, die Caddy-Vorschaltkonfiguration aus der Installationsanleitung aktivieren.

## Datenbank Wiederaufbau aus freigegebenen CSVs

M1 besitzt noch keine automatisierte Backup-Wiederherstellung. Der dokumentierte Notfallpfad ist ein bewusster Neuaufbau aus Migrationen und einem freigegebenen vollständigen CSV-Snapshot. Dadurch können alle Daten verloren gehen, die nur in der betroffenen Datenbank vorhanden und nicht im Snapshot enthalten sind. Dieses Verfahren darf nur nach fachlicher Risikoentscheidung verwendet werden.

Vor einem Wiederaufbau den Vorfall sichern, betroffene Umgebung und exakten Volume-Namen mit einer zweiten Person prüfen und den zu verwendenden Snapshot freigeben. Dann die betroffene App stoppen, ausschließlich das ausdrücklich bestätigte Datenbankvolume entfernen, Datenbank neu starten, Migration ausführen, Dry-Run-Bericht prüfen, Checksum freigeben und CSVs anwenden. Danach App starten und Health, Mengen, Beziehungen und Stichproben prüfen. Ein pauschaler Löschbefehl steht absichtlich nicht in diesem Handbuch. Wiederkehrende Backups, Aufbewahrung und ein getesteter Restore bleiben #79 / Kunden-M4.

## Gesicherte Importe betreiben

Der Web-Container läuft als Benutzer 1001 mit schreibgeschütztem Root-Dateisystem. Das Image legt das Import-Staging-Verzeichnis mit diesem Eigentümer an, damit neue benannte Docker-Volumes beschreibbar sind. Vorhandene Volumes behalten ihre bisherigen Rechte; bei einer Migration diese bewusst prüfen. Der Next.js-Cache liegt in einem auf 128 MiB begrenzten temporären Dateisystem mit denselben Benutzerrechten. Ein Neustart leert diesen Cache, erhält jedoch PostgreSQL und das getrennte Import-Staging-Volume.

Ein regulärer Datenimport beginnt im Converter mit einem vollständigen lokalen Lauf. Anschließend sendet die verantwortliche Person einen Dry-Run an die gewählte Umgebung, prüft Prüfsumme, Diagnosen sowie eingefügte, geänderte und entfernte Datensätze und bestätigt Apply getrennt. Preview und Produktion verwenden unterschiedliche Basis-URLs, Tokens, Datenbanken und Staging-Volumes. Ein Preview-Run darf nicht in Produktion angewendet werden.

Bei einer unsicheren Netzwerkantwort nach Apply nicht mit einem neuen Upload fortfahren. Zuerst den bestehenden Run-Status über die API beziehungsweise die Tabellen `import_runs`, `import_files` und `audit_events` prüfen und denselben Run idempotent wiederholen. Ein erfolgreicher Apply entfernt die Staging-Dateien und aktualisiert die öffentlichen Leseansichten; Metadaten und Audit-Ereignisse bleiben in PostgreSQL. Fehlgeschlagene oder abgelaufene Runs dürfen bereinigt werden, nachdem Ursache und benötigte Diagnoseinformationen gesichert sind. Import-Tokens niemals in Logs oder Support-Tickets kopieren; bei Verdacht auf Offenlegung neues Token und neuen Hash konfigurieren und die App kontrolliert neu starten.

Für lokale Converter-Kandidaten `./package_converter_release.sh 0.1.5` verwenden. Der Build prüft, dass API-Client, Import-Einstellungen und GUI tatsächlich im eingefrorenen Programm enthalten sind. Die vor der Signatur geschriebene `Contents/Resources/build-info.json` dokumentiert Quell-Commit, Arbeitsbaumstatus, Python-/Bibliotheksversionen und Quell-Prüfsummen. `scripts/verify_macos_release.sh` prüft das entpackte ZIP, Version und Signatur. Ein lokales ad-hoc-signiertes Paket ist keine veröffentlichte oder notarisierte Kundenfreigabe. Der Start, die Einrichtung, der Schlüsselbund und der bestätigte Import müssen zusätzlich in der macOS-Oberfläche nach UAT-M1-002 bis 006 geprüft und mit redigierten Screenshots dokumentiert werden.

## Render-PR-Previews beibehalten

Die bestehende Render-Mock-Preview und die automatischen PR-Previews bleiben aktiv. IONOS stellt die Release-Candidate- und Produktionsumgebung bereit; die dafür nötigen Nachweise werden in #117 festgehalten. Render-Blueprint, PR-Preview-Service, Preview-Passworthash und Session-Secret dürfen im Rahmen von #117 nicht entfernt oder deaktiviert werden. Eine spätere Ablösung von Render braucht eine eigene Entscheidung, ein eigenes Issue und einen dokumentierten Migrations- beziehungsweise Rollback-Plan. Den Status beider Hosting-Pfade in [`render-previews.md`](../render-previews.md) synchron halten.

## Handbuchpflege

Bei jeder Änderung an Compose, Images, Import, Sicherheitskonfiguration oder Betriebsverfahren die passende Markdown-Quelle in diesem Ordner im selben PR aktualisieren. Danach `handbuch.docx` neu erzeugen und seitenweise prüfen. Betriebliche Erkenntnisse aus #117 und der M1-Abnahme ergänzen, ohne Zugangsdaten in Git abzulegen.
