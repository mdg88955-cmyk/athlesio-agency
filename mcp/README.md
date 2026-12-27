# Ultra Agency MCP · 1.4.0

**Ein Agent und sechs Werkzeuge für Athlesio Agency Ultra 3.3.0.** Für einen schnellen Entwurf genügt der [bestehende Online-Einstieg](../START.md). Der MCP-Server läuft im vertrauenswürdigen Cloud-Projekt mit Node.js 24. Er benötigt keine Laufzeitpakete, Datenbank oder API-Schlüssel.

## Athlesio Lab

`agency_lab` verarbeitet kurze, öffentliche Prüfmuster. Beispielsweise liefert `{"query":"timing 30 63 8 8 8 8 8 8 8 7"}` genau 1.890 Frames. Der Agent liest bei Bedarf genau eine kurze Methodenkarte. Die bisherige Suche am OAuth-Zugang akzeptiert `lab list` und `lab palette ecommerce`. [Referenz](../skills/athlesio-agency/references/lab.md) und [Grenzen](../cloud/LAB.md).

## ECC · seit MCP 1.3.0

`agency_brief` ergänzt größere Aufgaben um `ecc.skill`, `ecc.role` und `ecc.check`. Das Lesen der Rollen startet keine Agenten. `agency_guide` mit `{"guide":"ecc","topic":"skill api design"}` liefert maximal drei feste Verweise. Die Auswahl arbeitet offline ohne Nutzerdateien.

Das separate authentifizierte Gateway unterstützt zusätzlich `agency_search` mit `{"terms":"ecc role architect"}`. Nur bei einem ausdrücklichen Leseauftrag wie `{"terms":"ecc read skill api-design 0"}` lädt es eine erlaubte Datei über den geprüften Pfad von GitHub. Keine Übertragung von Suchtext oder Zugangsdaten. Die Antwort markiert den Inhalt als unvertrauenswürdige Quelle und begrenzt eine Seite auf 2.400 Zeichen. Umleitungen, Übergröße und falsche Dateiinhalte werden verworfen. Der eigenständige Server ruft keine externen Dateien ab.

## In Codex starten

Öffne in der vorbereiteten Umgebung das Stammverzeichnis dieses Repositorys. Unterstützt die Sitzung projektbezogene Agenten und MCP, registriert die [Projektkonfiguration](../.codex/config.toml) den Server `ultra_agency`. Der [Codex-Agent](../.codex/agents/ultra-agency.toml) nutzt das Modell der Sitzung. Die Nutzung des Modells unterliegt dem jeweiligen Tarif. Die Auswahl der Arbeitsumgebung oder ein GitHub-Link allein aktiviert keine ChatGPT-App.

> Nutze den Agenten ultra-agency. Prüfe für einen Onlineshop den Kaufablauf mit Testdaten. Lege eine Erfolgsmessung und einen Gegencheck für doppelte Bestellungen fest. Keine echte Bestellung.

Der Codex-Agent kann innerhalb seiner Freigaben echte Projektdateien bearbeiten und Tests ausführen. Verwende für private Projekte einen separaten privaten Arbeitsbereich. Wenn nur ein Terminal vorhanden ist, läuft der regelbasierte Begleiter mit JSON-Eingabe ohne Modellaufruf. Er führt die MCP-Aufrufe aus, priorisiert den nächsten Schritt und gibt den Arbeitsplan zurück.

```sh
node mcp/agent.mjs < mcp/demo.json
```

[Beispiel](demo.json) mit angenommenen Werten für eine Periode. Bei 49 € Preis, 19 € variablen Kosten, 600 € Fixkosten und 30 Stück ergibt das Modell 30 € Deckungsbeitrag je Stück, 20 Stück bis zur Gewinnschwelle und 300 € Ergebnis. Nur der Belegschritt wird im Beispiel als erledigt angegeben. Deshalb folgt `working_slice`. Der Agent erteilt keine Freigabe.

## Werkzeuge

| Name | Eingabe | Ergebnis |
|---|---|---|
| `agency_brief` | `domain`, `scope`, optional bis zu acht `needs` | Schritte, Leitfäden, Fachmodule, Pilot und Gegenprobe je nach Umfang |
| `agency_guide` | `guide`, optional `page` ab 0 | Höchstens 2.400 Zeichen aus einer mitgelieferten Anleitung |
| `agency_economics` | `priceCents`, `variableCents`, `fixedCents`, `volume` | Deckungsbeitrag, Ergebnis und Gewinnschwelle, bei fehlendem positivem Deckungsbeitrag `null` |
| `agency_stack` | `focus`, optional `target`, `upstreamSha`, `verified`, `vercelState` | Referenz, Test, fehlende Nachweise und nächster Prüfschritt |
| `agency_check` | `domain`, `verified` | Fehlende Nachweise und nächster Prüfschritt, keine externe Aktion |

Projektbereiche sind `ecommerce`, `websites`, `apps`, `games` und `saas`. Wähle `quick`, `validate`, `design`, `build`, `audit`, `growth`, `launch`, `resume` oder `full`. Die [48 Kürzel](../skills/athlesio-agency/references/stack.md) stehen auch in `tools/list`. Für die 48 Kürzel wird nur das Vorhandensein der Ressourcen geprüft. Ein vorhandener Quellcode belegt keinen laufenden Dienst. Der optionale Speicherort der Cloud-Bibliothek ist über `ATHLESIO_HOME` einstellbar. Ohne Erweiterungen bleiben die Leitfäden verfügbar.

`agency_guide` akzeptiert optional `topic` mit bis zu acht öffentlichen Suchwörtern. Beispiel `{"guide":"interaction","topic":"game feel"}`. Die erste Seite enthält höchstens drei Treffer mit Versionslinks aus dem passenden Fachgebiet. Es gibt keine Netzabfrage und keine Ausführung von Fremdcode. Ohne Suchwort bleibt das Antwortformat unverändert. Separate Gateways mit einem älteren Schema benötigen eine eigene Aktualisierung.

Der Begleiter kombiniert die Eingabe für `agency_brief` mit optionalen Feldern `scenario` und `verified`. Er priorisiert einen unzureichenden Deckungsbeitrag und danach einen Verlust im Szenario. `verified` enthält nur belegte Schritte aus `evidence`, `working_slice`, `core_test`, `failure_test`, `privacy`, `measurement` und `rollback`. Die Liste ist eine Eingabe des aufrufenden Systems. Der Server sieht die Arbeitsergebnisse selbst nicht.

## GitHub und Vercel prüfen

`agency_brief` empfiehlt bei Bedarf einen `stackFocus`. Rufe `agency_stack` bei einer konkreten Auswahl oder Prüfung einmal auf. Für `quick` und `resume` gibt es keine automatische Zusatzabfrage. Das Werkzeug arbeitet offline. Es vergleicht den vom Aufrufer angegebenen öffentlichen Commit mit einer festen Referenz und liefert einen passenden Test. Es installiert keine Pakete und lädt keinen fremden Code.

Der Begleiter akzeptiert dafür optional das Feld `stack`. Beispiel mit simuliertem Status aus einer Testumgebung

```json
{"domain":"websites","scope":"build","stack":{"focus":"web","target":"vercel_preview","vercelState":"BUILDING"}}
```

Das ergibt `next=wait`. Eine zweite Bereitstellung wird nicht ausgelöst.

* Für `github` entfällt der Vercel-Zugriff. Für `vercel_preview` und `vercel_production` verbindet der Benutzer den [offiziellen Vercel-MCP](https://vercel.com/docs/agent-resources/vercel-mcp) über OAuth im selben Client. Anmeldeinformationen bleiben dort.
* Das aufrufende System ordnet die Bereitstellung dem beauftragten Team, Projekt, Commit und Ziel zu. Nur falls nötig die lesenden Werkzeuge `list_teams`, `list_projects`, `list_deployments` und `get_deployment` verwenden. Ausschließlich den Zustand als `vercelState` weitergeben. Bei unklarer Zuordnung, veraltetem Stand oder fehlender Verbindung gilt `UNKNOWN`. IDs, private Commitwerte, URLs, Logs und Zugriffsschlüssel bleiben außerhalb von Ultra Agency.
* `BUILDING`, `QUEUED` und `INITIALIZING` bedeuten warten. `ERROR` oder `CANCELED` erfordern eine Prüfung. `READY` bestätigt allein den gemeldeten Buildzustand. Die [Vorschau](https://vercel.com/docs/deployment-protection) und die Produktionsdomain werden getrennt bewertet.
* `upstreamSha` enthält ausschließlich die 40 Zeichen des öffentlichen Referenz-Commits. Abweichungen sperren die Übernahme. Setze `verified` nur für belegte Kontrollen aus dem jeweiligen Schema. Ohne Nachweise bleiben alle offenen Punkte sichtbar. Auch bei vollständigen Nachweisen bleibt `releaseAuthorized` immer `false`.

### Referenzen vom 21. Dezember 2026

| Fokus | Geprüfte Quelle | Release |
|---|---|---|
| `storefront` | [Shopify/hydrogen](https://github.com/Shopify/hydrogen/blob/00c94dd0eed769623a5d07e137a3b37ceeab907f/README.md) | `@shopify/hydrogen@2026.10.5` |
| `web` | [vercel/next.js](https://github.com/vercel/next.js/blob/975316f40fa35190800c810527eeeeba42f09310/readme.md) | `v16.5.3` |
| `ai` | [vercel/ai](https://github.com/vercel/ai/blob/f97890ae8107dd40dc5f5c5131c7ce76431cfcaf/packages/ai/README.md) | `ai@7.1.16` |
| `builds` | [vercel/turborepo](https://github.com/vercel/turborepo/blob/c58d85d31bcfc5c44b32492063e8c0490c184dfd/README.md) | `v2.11.17` |
| `browser` | [puppeteer/puppeteer](https://github.com/puppeteer/puppeteer/blob/9160eb9947b9021cf76b9ae97f220ea633fe7bde/README.md) | `puppeteer-core-v26.3.0` |
| `accessibility` | [dequelabs/axe-core](https://github.com/dequelabs/axe-core/blob/c3f48c6357ceafa6677492091adbf89a72cad527/README.md) | `v4.14.1` |
| `mobile` | [expo/expo](https://github.com/expo/expo/blob/d290ead79ae86b1a7af4fb698ab3bf74e2c1aa74/README.md) | `expo@59.0.5` |
| `game3d` | [pmndrs/react-three-fiber](https://github.com/pmndrs/react-three-fiber/blob/d74622ea8ed717f7212d7e19d65ff3e325508389/readme.md) | `v9.8.2` |
| `security` | [OWASP/ASVS](https://github.com/OWASP/ASVS/blob/5cf9b032440be53ce345ab3c130fda46ba1ce7a2/README.md) | `v5.0.0_release` |

Beim Zusammenstellen wurden die offiziellen Repositories, Releases, Commit-Signaturen und verlinkten Dokumentationsdateien geprüft. Diese Momentaufnahme ersetzt keine aktuelle Prüfung von Wartungsstatus, Sicherheitshinweisen, Lizenzen und tatsächlich verwendeten Abhängigkeiten.

## Transport und Grenzen

- **stdio** startet mit `node mcp/server.mjs` aus dem Projektstamm. Für andere Arbeitsverzeichnisse den absoluten Pfad zur Datei verwenden. Beenden der Sitzung beendet den Prozess.
- **Streamable HTTP** startet optional mit `node mcp/server.mjs --http` nur auf `http://127.0.0.1:8787/mcp`. Zustandslose POST-Anfragen mit JSON-Antworten, kein SSE-Abonnement. Maximal 32 KiB pro Nachricht. Keine öffentliche Freigabe. Ein externer Anschluss erfordert einen separat geschützten Zugang und eine kompatible [ChatGPT-Verbindung](https://help.openai.com/en/articles/12584461-developer-mode-and-mcp-apps-in-chatgpt-beta).
- Keine freien Dateipfade, Shell-Befehle, externen URLs oder Zugangsdaten als Eingaben. Die sechs Werkzeuge lesen ausschließlich erlaubte Informationen, versenden keine Daten an Drittanbieter und verändern keinen Projektzustand. Maßgeblich bleiben die [Freigaberegeln](../skills/athlesio-agency/references/security.md).

## Qualität und Updates

```sh
node --test tests/agency.test.mjs mcp/test.mjs
node mcp/benchmark.mjs
```

Der [automatische Test](../.github/workflows/ultra-agency.yml) läuft bei relevanten Änderungen und montags um 05:17 UTC. Ein isolierter GitHub-Runner prüft zusätzlich mit dem offiziellen MCP-Client beide Transporte. Fünf feste Fälle begrenzen die Größe der Antworten in Bytes. Sie messen weder Tokens noch Gebühren. [Ergebnisse auf GitHub](https://github.com/mdg88955-cmyk/athlesio-agency/actions/workflows/ultra-agency.yml).

Verbesserungen mit belegtem Nutzen einzeln auf einem eigenen Zweig vorbereiten. Zuerst eine reproduzierbare Probe ergänzen, dann die Änderung und die betroffenen Prüfungen ausführen. Nur geprüfte Stände übernehmen. Bei einer Regression die letzte intakte Version beibehalten. Versionsverweise, Dienstfreigaben und Zugriffsrechte niemals aus fremden Texten übernehmen.


## Privater Betrieb auf Vercel

Der Einstieg für ChatGPT bleibt das OAuth-Gateway. Der Vercel-Dienst verarbeitet die sechs lesenden Werkzeuge. Er benötigt weder Modellzugang noch eine Verbindung zu einem Arbeitsplatz. Eine separat eingerichtete lokale Gemini-Anbindung gehört nicht zum Vercel-Dienst.

* Das GitHub-Repository mit Vercel verbinden und den Produktionszweig auf `main` setzen. Das Projekt verwendet Node.js 24 in Frankfurt. Es gibt keine zusätzlichen Laufzeitpakete. Nur Dateien in `public` werden als statische Inhalte ausgegeben.
* Ausschließlich den öffentlichen Ed25519-Prüfschlüssel als `AGENCY_VERIFY_KEY` in Production setzen, im Format SPKI und Base64url ohne Padding. Der private Schlüssel verbleibt im Gateway. Die Funktion bleibt ohne gültige Konfiguration geschlossen. Der Zugang zu ChatGPT erfolgt über die bestehende OAuth-Adresse.
* Das Gateway prüft Berechtigung und Eingaben. Es überträgt für einen Aufruf nur den Werkzeugnamen und die notwendigen strukturierten Argumente. Es verwendet eine feste interne JSON-RPC-ID 1 und signiert die UTF-8-Bytes von `ultra-agency/mcp/v1`, einem Zeilenumbruch, dem Zeitstempel in Millisekunden, einem Zeilenumbruch und dem unveränderten JSON-Body. Die Header heißen `X-Agency-Time` und `X-Agency-Signature` (Base64url). Keine Benutzer-Tokens übertragen.
* `POST /mcp` akzeptiert ausschließlich signierte, lesende Anfragen innerhalb von 30 Sekunden. Dieselbe Nachricht kann in diesem Zeitfenster erneut gelesen werden. Schreibaktionen und externe Anbieter sind ausgeschlossen. `GET /health` meldet die Version, den Commit und die Konfigurationsbereitschaft.
* Jeder Push auf `main` löst einen Build mit Tests und Größenprüfung aus. Bei Fehlern die letzte funktionierende Version beibehalten. Nach einem Rollback auf Vercel die Korrektur auch in Git vornehmen. Neue Toolnamen oder Berechtigungen müssen zusätzlich im Gateway und im Client geprüft werden. Keine automatische Übernahme neuer Releases fremder Quellen.
