# Cloud-Installation · 3.0.0

Nur für eine dafür vorgesehene Linux-Cloud-Umgebung mit Python 3.10+, Git und Node 22.20+. Der Core bleibt das einzige automatisch erkennbare Skill-Paket. Die Bibliothek belegt Speicher auf dem Cloud-Rechner. Für den Chat über einen Link genügt weiterhin der Core.

## Einrichten

Im geprüften Checkout dieses Projekts mit einem normalen Benutzer ausführen.

```sh
python3 -B cloud/test_install.py
python3 -B cloud/install.py install
python3 -B cloud/install.py check
node "$HOME/.agents/skills/athlesio-agency/scripts/pick.mjs" web seo tdd
```

Der Installer legt den Einstieg in `~/.agents/skills/athlesio-agency` ab. Dessen Hilfsprogramm zeigt für jeden angeforderten Bereich den Fachleitfaden und die tatsächlich gefundene Ressource. Ohne Installation bleibt der Fachleitfaden nutzbar. Die [Auswahlhilfe](../skills/athlesio-agency/references/stack.md) zeigt alle Kürzel. Standardmäßig ist keine Netzverbindung nach der Einrichtung erforderlich.

- Die 26 Module liegen getrennt unter `~/.local/share/athlesio/3.0.0/skills`. Jede der 619 Dateien muss mit der [festgelegten Version](sources.lock.json) übereinstimmen. GitHub-Dateien sind an die Git-Blob-ID gebunden, Uizze-Dateien an SHA-256. Ändert sich eine Quelle, bleibt der neue Satz gesperrt, bis der Stand geprüft wurde.
- Sechs Quellcode-Repositories liegen als separate, flache Git-Checkouts in `repos`. Keine Installation ihrer Laufzeitabhängigkeiten, Modelle oder Datenbanken. Es werden keine Server gestartet. Ein vollständiger Anwendungsbetrieb erfordert je nach Produkt eigene Infrastruktur und Berechtigungen.
- Mit `--skills-only` werden die sechs Quellcode-Checkouts ausgelassen. `--home` legt eine getrennte Testumgebung fest. Bei einem Konflikt mit einer bestehenden Installation in einer frischen Umgebung prüfen. Dieser Installer überschreibt keine fremden Dateien. Bei abweichendem Ziel erkennt der installierte Selektor den Pfad automatisch. Für den Aufruf aus dem Checkout dient `node skills/athlesio-agency/scripts/pick.mjs --home /absoluter/pfad ios tdd`. Der Planer akzeptiert dieselben 32 Begriffe.
- Keine externen Anmeldungen, Telemetrie, Paketmanager oder Installationsskripte aus den Fremdprojekten. Die [Integrationen](../skills/athlesio-agency/references/integrations.md) bleiben an die tatsächlichen Verbindungen des Kontos gebunden. Der kostenpflichtige Uizze-MCP gehört nicht zum Paket.
- Das öffentliche Repository enthält nur den eigenen Skill, Installer, Quellenangaben und Tests. Inhalte Dritter bleiben bei ihren jeweiligen Anbietern. Keine gebündelten Drittdateien oder hochgeladenen Zugangsdaten.

Eine abgeschlossene GitHub-Action ist ein Test in einer temporären Umgebung. Ein dauerhafter Cloud-Arbeitsbereich muss getrennt vorbereitet und für neue Aufgaben ausgewählt werden.

## Eingeschränkte Netze

Wenn die Umgebung Uizze nicht erreichen darf, beschränkt `--without-uizze` sowohl `install` als auch `check` ausdrücklich auf die 24 GitHub-Module. Ein späterer vollständiger Lauf prüft vorhandene Dateien und ergänzt nur fehlende Module. Dieser Modus ersetzt keine Netzwerkfreigabe. Für die Vollprüfung ohne diesen Schalter müssen alle 26 vorhanden sein.

In einem Cloud-Arbeitsbereich mit schreibgeschütztem Home eignet sich beispielsweise `--home /workspace/athlesio-home`. In diesem Fall liegt der Einstieg unter `/workspace/athlesio-home/.agents/skills/athlesio-agency`. Der daraus gestartete Selektor erkennt diesen Speicherort selbst.
