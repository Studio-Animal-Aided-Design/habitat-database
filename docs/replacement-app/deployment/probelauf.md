# IONOS-Probelauf und Übergabe

Für den Probelauf den eigenen IONOS-Server und zwei eigene Testhostnamen verwenden. Beim Kundentermin am 22. Dezember 2026 dieselben Schritte im Kundenvertrag ausführen. Die Freigabe für die öffentliche Produktionsadresse wird in #115 festgehalten. Für den gemeinsamen Termin genügt zunächst eine geschützte RC mit gültigem TLS und geprüftem Import.

## Server und Versionsstand für beide Konten

| Merkmal | Für die Generalprobe festlegen | Beim Kunden abgleichen |
| --- | --- | --- |
| Vertrag und Server | Möglichst derselbe IONOS-Produktbereich und deutscher Standort. Vorschlag: VPS M+ mit 2 vCores, 4 GB RAM und 120 GB NVMe. Build-Dauer und Auslastung messen. | Vertrag, bestätigter Standort, Preis, Betriebsverantwortung und Freigabe der Vertragsunterlagen. |
| Betriebssystem | Ubuntu 24.04 LTS und x86_64 als Ausgangspunkt. Docker Engine und Compose nach den offiziellen Installationsschritten installieren. | Identisches Image und dieselbe Architektur wählen, soweit verfügbar. Docker-, Compose- und PostgreSQL-Versionen protokollieren. |
| Zugang | SSH-Schlüssel für den benannten Betreiber und Zugang zur IONOS-Konsole. Port 22 aus dem administrativen Netz, 80/TCP und 443/TCP für Caddy. 443/UDP bei HTTP/3. | Eigene Schlüssel und Firewallregeln verwenden. PostgreSQL läuft ausschließlich im Docker-Netz. |
| Domains | Zwei freie Test-Hostnamen. A-Records auf die Server-IPv4 setzen. AAAA nur mit funktionierendem IPv6 und entsprechender Firewall setzen. | Zuständigkeit für DNS, Hostnamen und ACME-Kontakt dokumentieren. |
| Release | Integrierten Commit aus #153 oder einen geprüften Nachfolger festhalten. Eindeutigen Image-Tag setzen und Image-ID nach dem Build notieren. | Den freigegebenen Commit und dieselbe geprüfte Image-ID verwenden. Auf getrennten Hosts einen Registry-Digest nutzen oder beide Builds vergleichen. |

Anleitungen: [IONOS Cloud Panel](https://www.ionos.de/hilfe/index.php?id=5334), [Docker für Ubuntu](https://docs.docker.com/engine/install/ubuntu/), [Docker Compose](https://docs.docker.com/compose/install/linux/).

IONOS Hosting bietet für passende VPS-Verträge einen [Hosting-MCP](https://developer.hosting.ionos.com/mcp). Für ein IONOS CLOUD Konto gibt es den [CLOUD-MCP](https://github.com/ionos-cloud/ionoscloud-mcp) und [`ionosctl`](https://docs.ionos.com/cli-ionosctl). Im konkreten Vertrag zuerst lesend prüfen, welche Ressourcen und Aktionen verfügbar sind. Der Ablauf unten verwendet Cloud Panel und SSH und funktioniert unabhängig von einem MCP. Installation, Compose, Migrationen und Import laufen per SSH auf dem Linux-Server.

## Tarif im Probelauf prüfen

Das Angebot ging von einer deutschen VM mit etwa 6–12 Euro laufenden Serverkosten pro Monat aus. Der VPS M+ wird öffentlich mit 12 Euro pro Monat und 10 Euro Einrichtung inklusive MwSt. angeboten. Maßgeblich sind der Preis, Standort und die Laufzeit im jeweiligen Konto. Der günstigere S+ mit 2 GB RAM ist für den Aufbau mit zwei Apps, zwei Datenbanken und Image-Build bislang ungeprüft. [IONOS-Tarife](https://www.ionos.de/server/cloud-vps)

Den Web-Build einmal starten. Während Build, Import und anschließendem Seitenaufruf auf RAM, Swap, Plattenplatz und Neustarts achten. `free -h`, `df -h` und `docker stats --no-stream` zeigen den Zustand. Bei knapper Build-Kapazität den passenden Linux-Build außerhalb des Servers als festes Image vorbereiten und den Laufzeitbedarf auf M+ erneut messen. Wenn der laufende Stack zu wenig Reserven hat, vor der Kundenbestellung den nächstgrößeren Tarif abgleichen.

## Ablauf für die Probe und den Kundentermin

1. Vertrag, Server, DNS und SSH wie oben festlegen. Die Schritte 1–6 der [Installation](installation.md) auf dem Host durchführen. Auf dem Testserver einen eigenen Compose-Projektnamen verwenden und diesen bei späteren Befehlen beibehalten, beispielsweise über `COMPOSE_PROJECT_NAME` in `.env`.
2. Die eigene oder der Kundenversion zugeordnete Datenkopie in den RC übernehmen. Für das private Konto das Prüfpaket nur verwenden, wenn seine Nutzung dort abgedeckt ist. Bei Bedarf die Probe mit einem geeigneten freigegebenen Testdatensatz beginnen. Das vollständige Paket entpacken und den Import nach Schritt 7 ausführen. Dry-Run, Manifest und Zählwerte protokollieren. Einen zweiten Dry-Run nach dem Apply ausführen und null weitere Änderungen erwarten.
3. Beide App-Dienste und Caddy mit `compose.prelaunch.yaml` starten. Von außerhalb des Netzwerks HTTPS, Vorschau-Login und die öffentliche 503-Antwort am Produktionshost prüfen. Bei erwarteter SSL-Ausstellung auch das gültige Zertifikat verifizieren. Produktion intern prüfen. Die getrennten Datenbanken, Volumes und Zugangsdaten prüfen. PostgreSQL darf extern nicht erreichbar sein.
4. Auf der RC Startseite, Kataloge, ein Artenporträt mit Jahresrad, eine Pflanze und ein Habitatelement mit dem verwendeten Datenstand vergleichen. Ein Beispiel für einen Import über den Converter auf der RC testen. Dazu den RC-Import-Token verwenden und vor Apply den geprüften Bericht bestätigen. Für das vorbereitete CSV-Paket beim Operator-Import bleiben, damit erneutes Konvertieren die redaktionellen Korrekturen nicht überschreibt.
5. Neustart und einen App-Update- oder Rollback-Durchlauf auf der RC anhand von [Betrieb und Wiederherstellung](betrieb.md) prüfen. Anschließend Zählwerte, Login und Erreichbarkeit erneut prüfen. Für den Kundentermin Installationsdauer, Abweichungen und erforderliche Zugänge festhalten.
6. Für öffentliche Produktion die offenen Medienpunkte und Datenfreigabe in #114 klären. Der Maintainer legt den geprüften Release fest. Nach #115 in der Produktionsdatenbank den eigenen Dry-Run, den bestätigten Apply und einen internen Test ausführen. Erst danach die Caddy-Vorschaltkonfiguration gemäß Schritt 8 zur Veröffentlichung wechseln. Render liefert währenddessen weiterhin die PR-Vorschauen.

## DNS und Zertifikate vor dem Termin prüfen

Die A-Records in der aktiven DNS-Zone setzen. Mit `dig +short NS DOMAIN` den zuständigen DNS-Anbieter prüfen und beide A-Records zusätzlich direkt beim autoritativen Nameserver abfragen. Nach einem Nameserverwechsel auch öffentliche Resolver prüfen. In der Generalprobe meldete die vorherige DNS-Zone zunächst `NXDOMAIN`. Nach der Umstellung auf IONOS DNS konnte Caddy für beide Adressen Zertifikate beziehen. Mit `curl` von außen gültiges HTTPS, die Vorschau-Anmeldung und die Antwort 503 am Produktionshost einschließlich Import-Endpunkt prüfen.

## Artenporträts auf dem Kundenserver prüfen

Den für den Termin bestätigten Stand von PR #154 einschließlich des Bildfixes aus PR #155 bauen. Die zwölf nachweislich lizenzierten Porträts liegen als bereits optimierte WebP-Dateien unter `apps/web/public/catalog/species-portraits/`. Der Docker-Build kopiert sie mit dem übrigen Verzeichnis `public` ins Web-Image. Für den Umzug genügen das vollständige Build-Archiv oder der Repository-Checkout. Ein separater Medien-Upload und Object Storage sind für diese zwölf Dateien entbehrlich. Bei der späteren Produktionsfreigabe dasselbe geprüfte Web-Image verwenden.

Der PostgreSQL-Katalog ordnet die hinterlegten Bild-URLs den mitgelieferten Dateien zu. Im CSV-Paket und in PostgreSQL bleiben die Original-URLs, Alt-Texte und Credits erhalten. Die zwölf Dateien werden direkt ausgeliefert, sodass der Next.js-Bildoptimierer zur Laufzeit keine Anfragen für diese Bilder an Wikimedia stellt. Die Quellen, Urheber und Lizenzen liegen in `apps/web/public/catalog/species-portraits/CREDITS.md`. Haussperling und Mauersegler bleiben bis zur Medienentscheidung in #114 externe Bilder.

Nach dem Import auf der Kunden-Vorschau anmelden, den Artenkatalog über `/species` öffnen und alle 14 Karten durchscrollen. Die Porträts der Spalten-Wollbiene und der Zauneidechse zusätzlich als Detailseiten prüfen. In den Browser-Netzwerkdetails sollten die mitgelieferten Bilder von `/catalog/species-portraits/` mit Status 200 kommen. Einen dieser Pfade ohne Vorschau-Sitzung öffnen und die Weiterleitung zur Anmeldung bestätigen. Screenshot und Image-ID im Protokoll festhalten. Bei einem fehlenden lokalen Bild zuerst Image-Tag und Inhalt von `public/catalog/species-portraits/` im laufenden Container prüfen. Bei einem externen Bild den HTTP-Status der Quelle und die App-Logs prüfen.

## Nativen macOS-Converter gegen die Vorschau prüfen

1. Geprüfte Converter-Version starten und die HTTPS-Adresse der Vorschau im Feld **App-URL** eintragen. Im Feld **Import-Token** den separat bereitgestellten Vorschau-Token eintragen. Das Browserpasswort gehört zur Vorschau-Anmeldung. **Verbindung testen** wählen und die Einrichtung speichern.
2. Im **Direktmodus** einen freigegebenen Testdatensatz wählen. Für vorbereitete CSVs den Ordner mit den bereitgestellten CSV-Ausgaben verwenden. Für einen Test der Excel-Konvertierung die Excel-Quelldateien wählen und die erzeugten CSVs vor dem Senden prüfen.
3. **An App senden** wählen. Im Dialog **App-Import bestätigen** die Mengen für neue, geänderte und entfernte Einträge sowie Hinweise prüfen. Manifest und Datenbestand festhalten. Beim erneuten Import eines identischen Snapshots werden null Änderungen erwartet. Bei unerwarteten Änderungen den Dialog abbrechen.
4. Den geprüften Vorschau-Import ausdrücklich bestätigen. Danach Erfolgsmeldung, Importstatus und eine repräsentative Detailseite prüfen. Screenshots von Dry-Run und Ergebnis ohne Token oder Passwort sichern. Für das vorbereitete Produktionspaket den Operator-Import aus der Installationsanleitung verwenden.

Bei HTTP 401 unter **App-Verbindung** die Vorschau-URL und den für diese Umgebung ausgegebenen Import-Token prüfen. Ein früher gespeicherter Schlüsselbund-Token hat Vorrang vor einem per Umgebung bereitgestellten Token. Für den Kundentermin nach dem Wechsel auf die Ziel-URL den zugehörigen Token über **Verbindung testen** prüfen. Bei vorbereiteten CSVs kann das Inventar fehlende Excel-Dateien melden, obwohl der Dry-Run alle CSVs annimmt.

Wenn der Converter ein gültiges Zertifikat ablehnt, zunächst Hostname und Aussteller in einem Browser sowie auf dem Mac den Vertrauensspeicher prüfen. Der Python-API-Client auf dem Probe-Mac benötigte das System-CA-Bundle `/etc/ssl/cert.pem` über `SSL_CERT_FILE`. Die TLS-Prüfung bleibt dabei aktiv. Für die Abnahme den Verbindungstest mit dem tatsächlich eingesetzten macOS-Paket durchführen.

## Protokoll zum Ausfüllen während der Installation

| Eintrag | Eigene IONOS-Probe | Kundentermin |
| --- | --- | --- |
| Datum, Operator und Serverprodukt | Offen | Offen |
| Standort, Linux-Image, Architektur | Offen | Offen |
| Docker, Compose, PostgreSQL | Offen | Offen |
| Commit, Image-ID, Compose-Projekt | Offen | Offen |
| RC und Produktionshostname, DNS und TLS | Offen | Offen |
| RC-Login und Produktionssperre | Offen | Offen |
| Postgres intern erreichbar, extern geschlossen | Offen | Offen |
| Datenmanifest, Zählwerte, Dry-Run/Apply/Repeat | Offen | Offen |
| Nativer Converter, Version, Dry-Run und Apply | 0.1.5 auf macOS arm64, zehn synthetische CSVs. Dry-Run ohne Änderungen und Hinweise, Apply erfolgreich. | Mit Kunden-URL, vorgesehenem Mac und freigegebenem Testdatensatz wiederholen. |
| Seitenprüfung, Restart, Rollback | Offen | Offen |
| Dauer, Abweichungen und Übergabe | Offen | Offen |

Nach jedem Durchlauf tatsächliche Abweichungen in #117 festhalten. Das Handbuch erst anhand reproduzierter Schritte ergänzen und mit dem nächsten Bediener erneut abgleichen. #145 beschreibt die manuelle Kundenprüfung. Der eigene Probelauf wird separat erfasst. #118 dokumentiert die Übernahme der geprüften Version in Produktion.
