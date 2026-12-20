# Installation der Habitat Datenbank auf einem IONOS Server

Dieses Kapitel führt eine künftige Betreiberin oder einen künftigen Betreiber durch die erstmalige Installation der Replacement App. Die Befehle setzen einen freigegebenen Linux-Server voraus und werden, soweit nicht anders angegeben, im Verzeichnis `deploy/ionos` des ausgecheckten Repositorys ausgeführt. Die Anwendung ist als Docker-Compose-Stack portabel; IONOS ist der gewählte Zielhoster, aber kein Anwendungscode hängt von einer IONOS-API ab.

Der Entwicklungsumfang aus #105 liefert die Installationsvorlage. Eine tatsächlich erreichbare IONOS-Umgebung entsteht erst in #117. Vor einer Bestellung oder DNS-Änderung müssen die offenen Entscheidungen aus „Konfiguration“ bestätigt werden. Kein Platzhalter in diesem Handbuch bedeutet, dass der zugehörige Wert schon feststeht.

## Voraussetzungen für die reale Installation

Der Vertragsinhaber oder die benannte Betriebsverantwortung muss in #117 den konkreten Server-Tarif samt Ressourcen und Kosten, den deutschen Rechenzentrumsstandort, Vertrag und AVV/TOM, die beiden Domains, DNS-Berechtigung sowie den Server- und Notfallzugang freigeben. Zusätzlich werden ein geprüfter Release-Commit, ein freigegebener vollständiger CSV-Datenstand und die für Preview vereinbarte Zugangsregelung benötigt. Details und Zuständigkeiten stehen in „Konfiguration“.

Für einen reinen Entwicklungstest von #105 genügen lokale Platzhalter und eine Test-VM; echte Kundenverträge, Domains oder Zugangsdaten sind dafür nicht erforderlich. Eine lokale Prüfung ersetzt weder TLS- noch Netz- oder Standortnachweise der späteren Bereitstellung.

## Generalprobe im eigenen IONOS-Konto

Der [IONOS-Probelauf](probelauf.md) beschreibt den Abgleich beider Verträge, die Abfolge für den Kundentermin und das Ausführungsprotokoll.

## Lokale Generalprobe vor IONOS

Im Repository-Hauptverzeichnis lässt sich derselbe Web- und Migrations-Container mit einer neuen lokalen PostgreSQL-Datenbank prüfen. Benötigt werden eine laufende lokale Docker Engine, Compose ab Version 2.24.4 und Python mit den Abhängigkeiten aus `requirements-converter.txt`. Die lokale Overlay-Datei ersetzt das Profil der Produktionswerkzeuge ausdrücklich, damit `--profile ops` ausschließlich die lokalen Migrationswerkzeuge aktiviert. Die Images verwenden Node 24.13.0; vor dem Web-Build werden die Lockfiles von Web-App und Datenbankpaket separat installiert.

```bash
python3 scripts/local_rc_rehearsal.py prepare
```

Die ausgegebene Run-ID als `RUN_ID` verwenden. Jeder Aufruf von `prepare` erzeugt eigene Zugangsdaten, einen eigenen Compose-Projektnamen und neue Volumes unter diesem Projektnamen. Konfiguration und Berichte liegen unter `.local/rc-runs/RUN_ID`, außerhalb von Git und Docker-Build-Kontext. Die Secret-Dateien sind nur für den lokalen Benutzer lesbar. Keine bestehenden Kunden-Zugangsdaten eintragen.

```bash
python3 scripts/local_rc_rehearsal.py run RUN_ID
python3 scripts/local_rc_rehearsal.py status RUN_ID
```

Die Generalprobe baut Images, migriert eine leere Datenbank und prüft den Converter-Import über HTTP: Verbindung, ungültigen Token, Dry-Run ohne fachliche Änderungen, falsche Prüfsumme, Apply, wiederholten Apply und identischen Zweitimport, fehlerhafte CSV-Datei, Staging-Bereinigung, Audit-Ereignisse und Daten nach App-Neustart. Die Quelldaten unter `data` werden nur gelesen; neue CSVs und Berichte entstehen im Run-Verzeichnis. Ein bereits befüllter Run wird nicht zurückgesetzt; für einen neuen Gesamtlauf erneut `prepare` verwenden.

Die App ist standardmäßig nur unter `http://127.0.0.1:3120` erreichbar (`prepare --port 3121` wählt einen anderen Port). Die lokale Generalprobe benutzt den Produktions-Datenmodus mit deaktiviertem Preview-Login, damit der öffentliche Lese- und Importweg ohne TLS geprüft werden kann. Caddy und die Produktionsdienste bleiben ausgeschaltet; PostgreSQL hat keinen Host-Port. Die beiden echten Umgebungen der IONOS-Vorlage bleiben getrennt konfiguriert.

`evidence.json` enthält Revision, Arbeitsbaumstatus, CSV-Prüfsummen, tatsächliche Schritte und Status. Eine fehlende Engine ergibt `blocked`, keinen Erfolg. Ein technisch erfolgreicher CLI-Lauf ersetzt weder den nativen Converter-GUI-Test samt Screenshots noch Preview-Zugang, TLS, IONOS- oder Kundenabnahme. Erst danach die zugehörigen UAT-Ergebnisse dokumentieren.

```bash
python3 scripts/local_rc_rehearsal.py stop RUN_ID
```

`stop` entfernt die Container und Netzwerke dieses Testlaufs, erhält jedoch dessen Datenbankvolumes und Evidenz. Es löscht keine vorhandenen Kundendaten. Die Skript-Kommandos akzeptieren ausschließlich erzeugte lokale Run-IDs und eine lokale Docker-Schnittstelle.

## Schritt 1 Server bereitstellen und absichern

Den freigegebenen IONOS-Server am bestätigten deutschen Standort mit einer unterstützten Linux-LTS-Version anlegen. Einen namentlich zugeordneten Nicht-root-Benutzer für das Deployment einrichten und dessen Docker-Berechtigung bewusst vergeben: Zugriff auf die Docker-Schnittstelle kann praktisch Root-Rechte auf dem Host bedeuten. Administratorzugang auf benannte IPs oder VPN begrenzen und einen IONOS-Konsolen-Notfallweg festhalten.

Eingehend nur TCP 80 und 443 sowie UDP 443 für Caddy freigeben. SSH nur über den vereinbarten Administrationsweg zulassen. PostgreSQL-Port 5432 darf weder in der Host-Firewall noch in einer IONOS-Firewall öffentlich freigegeben werden. Sicherheitsupdates für Host und Container müssen einer Betreiberrolle zugeordnet sein.

## Schritt 2 Docker und Compose installieren

Eine unterstützte Docker Engine mit Compose-Plugin nach der für das gewählte Linux gültigen Herstelleranleitung installieren. Danach als Deployment-Benutzer Versionen und Rechte prüfen:

```bash
docker version
docker compose version
docker info
```

Die konkrete Paketinstallation ist distributionsabhängig und gehört zur Serverbereitstellung in #117. Die Anwendung verlangt keine IONOS-spezifischen Pakete.

## Schritt 3 Geprüften Release auschecken

Dem Deployment-Benutzer nur den erforderlichen Lesezugriff auf das Repository geben. Das Repository in ein dokumentiertes, von diesem Benutzer verwaltetes Verzeichnis klonen und einen überprüften Commit oder unveränderlichen Release-Tag auschecken. `REPOSITORY_URL` und `RELEASE_COMMIT` sind bewusst Platzhalter:

```bash
git clone REPOSITORY_URL habitat-database
cd habitat-database
git checkout RELEASE_COMMIT
cd deploy/ionos
```

Den verwendeten Commit, die Freigabe und den Betreiber in #117 dokumentieren. Nicht auf einem beliebigen beweglichen Branch deployen.

## Schritt 4 Konfiguration als eigenes Arbeitspaket abschließen

Die fünf Beispiel-Umgebungsdateien kopieren, Domains, ACME-Kontakt, unterschiedliche Datenbank-Passwörter, Preview-Zugangsschutz und je Umgebung einen Import-Token-Hash nach „Konfiguration“ eintragen. Die Dateien bleiben auf dem Server und werden nicht committet. Vor dem Start müssen Preview- und Produktions-Datenbankpasswörter jeweils zwischen `POSTGRES_PASSWORD` und `DATABASE_URL` übereinstimmen. Die Klartext-Import-Tokens werden getrennt und sicher an den Converter-Arbeitsplatz übergeben; sie gehören nicht auf den Server oder in das Repository.

Die zwei für die Probe freigegebenen Hostnamen dürfen für die TLS-Prüfung auf den Server zeigen. Bis zur Freigabe in #115 hält die Caddy-Vorschaltkonfiguration die Produktions-App intern. Wenn ein bestehender Kundenhostname bereits genutzt wird, für die Vorschaltprobe einen eigenen Testhostname verwenden und die bestehende Zuordnung erst zum abgestimmten Umschalttermin ändern.

## Schritt 5 Konfiguration und Images prüfen

Im Verzeichnis `deploy/ionos` ausführen:

```bash
docker compose config --quiet
docker compose --profile ops build preview-app preview-db-tools production-db-tools
docker compose config --images
```

Die tatsächliche Web-Image-ID nach dem Build mit `docker image inspect IMAGE:TAG --format '{{.Id}}'` ermitteln. `IMAGE:TAG` aus der Compose-Konfiguration übernehmen. Fehlschläge zuerst anhand der Umgebungsdateien, der Docker-Version und des Release-Commits aufklären. `docker compose config` prüft die Compose-Struktur, beweist aber noch keine Erreichbarkeit oder korrekte Kundenkonfiguration.

## Schritt 6 Datenbanken starten und migrieren

Preview und Produktion haben getrennte Datenbanken, Import-Staging-Volumes und interne Netzwerke. Zuerst nur die Datenbanken starten, dann die Migration für jede Umgebung ausführen:

```bash
docker compose up -d preview-db production-db
docker compose --profile ops run --rm preview-db-tools db:migrate
docker compose --profile ops run --rm production-db-tools db:migrate
docker compose ps
```

Der Datenbankdienst hat keinen öffentlichen Host-Port. Die Migrationswerkzeuge erhalten ihre jeweilige `DATABASE_URL` aus der getrennten App-Konfiguration.

## Schritt 7 Freigegebenen CSV Stand einspielen

Das vollständige geprüfte CSV-Paket auf den Server übertragen und in einem eigenen Verzeichnis entpacken. `SNAPSHOT_DATA` muss auf dessen `data`-Ordner zeigen. Das Tools-Image enthält Repo-Daten. Der schreibgeschützte Mount legt stattdessen die Dateien des geprüften Pakets für den Import fest. Den Pfad und das Datenmanifest pro Umgebung dokumentieren.

```bash
export SNAPSHOT_DATA=/absoluter/pfad/zum/entpackten/paket/data
test -f "$SNAPSHOT_DATA/plants/import/out/plants/all_plants.csv"
docker compose --profile ops run --rm --volume "$SNAPSHOT_DATA:/workspace/data:ro" \
  preview-db-tools db:dry-run -- --mode sync
```

Vor dem Apply die tatsächlichen Inserts, Updates, Löschungen und Archivierungen im Ziel-Dry-Run prüfen. `CHECKSUM` durch das exakte Manifest aus diesem Bericht ersetzen. Danach mit demselben Mount erneut trocken prüfen. Für Produktion die Befehle mit `production-db-tools` und dem für diese Datenbank geprüften Bericht ausführen. Der Produktionsstand braucht die Freigabe aus #114 und #115.

```bash
docker compose --profile ops run --rm --volume "$SNAPSHOT_DATA:/workspace/data:ro" \
  preview-db-tools db:apply -- --mode sync --approve CHECKSUM
docker compose --profile ops run --rm --volume "$SNAPSHOT_DATA:/workspace/data:ro" \
  preview-db-tools db:dry-run -- --mode sync
```

## Schritt 8 Apps und Reverse Proxy starten

Bis zur öffentlichen Freigabe die Caddy-Vorschaltkonfiguration verwenden. Der geschützte RC bleibt erreichbar. Der Produktionshostname liefert HTTPS mit HTTP 503, während der Betreiber die Produktions-App intern prüfen kann.

```bash
docker compose -f compose.yaml -f compose.prelaunch.yaml config --quiet
docker compose -f compose.yaml -f compose.prelaunch.yaml up -d --wait preview-app production-app caddy
docker compose -f compose.yaml -f compose.prelaunch.yaml ps
docker compose exec -T production-app node -e "fetch('http://127.0.0.1:3000/health').then(r=>{if(!r.ok)process.exit(1);return r.text()}).then(console.log)"
```

Für alle Befehle, die Caddy vor Freigabe neu erstellen könnten, dieselben beiden Compose-Dateien angeben. Nach Freigabe in #115 und bestandenem Produktions-Dry-Run mit bestätigtem Apply nur Caddy auf die reguläre Konfiguration wechseln.

```bash
docker compose up -d --no-deps --force-recreate caddy
```

Bei einem Problem mit der öffentlichen Freigabe die Vorschaltkonfiguration sofort wieder aktivieren.

```bash
docker compose -f compose.yaml -f compose.prelaunch.yaml up -d --no-deps --force-recreate caddy
```

## Schritt 9 Erreichbarkeit und Schutzgrenzen prüfen

Von einem externen Rechner die Preview-Domain und die Produktionssperre prüfen. `PREVIEW_DOMAIN` und `PRODUCTION_DOMAIN` sind Hostnamen. Für den Produktionshostname muss der erste Aufruf den HTTP-Status 503 mit gültigem TLS liefern.

```bash
curl --fail --silent --show-error https://PREVIEW_DOMAIN/health
curl --silent --show-error --output /dev/null --write-out '%{http_code}\n' https://PRODUCTION_DOMAIN/
# Nach öffentlicher Freigabe:
curl --fail --silent --show-error https://PRODUCTION_DOMAIN/health
docker compose logs --tail 200 caddy preview-app production-app preview-db production-db
```

Zusätzlich im Browser prüfen: Preview leitet ohne Zugang zur Passwortseite, angemeldete Preview zeigt den kanonischen Datenstand, Produktion zeigt nach Freigabe öffentliche Leseansichten ohne Preview-Login. Ein externer Porttest muss bestätigen, dass PostgreSQL nicht erreichbar ist. `/health` allein belegt weder fachliche Datenrichtigkeit noch den Standort. Diese Nachweise gehen in #114 und #115 ein.

Zusätzlich mit dem Converter je Umgebung einen autorisierten API-Dry-Run durchführen, die zurückgegebenen Dateianzahlen, Prüfsumme und Diagnosen prüfen und erst danach einen ausdrücklich bestätigten Apply auslösen. Ein Request ohne Token muss mit `401` abgewiesen werden. Nach erfolgreichem Apply eine repräsentative öffentliche Seite neu laden und den Datensatz prüfen. Run-Status, Audit-Ereignisse und die Bereinigung des Staging-Verzeichnisses ohne Secret-Werte in #117 dokumentieren.

## Schritt 10 Übergabe dokumentieren

In #117 Commit, Standort- und Vertragsnachweis, Domains, Betreiberkontakt, TLS- und Netztests, verwendeten CSV-Manifest-Checksum und Prüfergebnis ohne Secrets festhalten. Das Betriebskapitel an die zuständige Person übergeben. Die bestehenden Render-PR-Previews bleiben aktiv; IONOS übernimmt die Release-Candidate- beziehungsweise Produktionsumgebung. Eine spätere Ablösung von Render ist eine separate, ausdrücklich zu entscheidende Betriebsänderung.
