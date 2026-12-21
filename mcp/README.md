# Ultra Agency MCP · 1.0.0

**Ein Agent und vier Werkzeuge für Athlesio Agency Ultra 3.0.0.** Für einen schnellen Entwurf genügt der [bestehende Online-Einstieg](../START.md). Der MCP-Server läuft im vertrauenswürdigen Cloud-Projekt mit Node.js 24. Er benötigt keine Laufzeitpakete, Datenbank oder API-Schlüssel.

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
| `agency_check` | `domain`, `verified` | Fehlende Nachweise und nächster Prüfschritt, keine externe Aktion |

Projektbereiche sind `ecommerce`, `websites`, `apps`, `games` und `saas`. Wähle `quick`, `validate`, `design`, `build`, `audit`, `growth`, `launch`, `resume` oder `full`. Die [32 Kürzel](../skills/athlesio-agency/references/stack.md) stehen auch in `tools/list`. Quellen werden nur auf Vorhandensein geprüft. Ein vorhandener Quellcode belegt keinen laufenden Dienst. Der optionale Speicherort der Cloud-Bibliothek ist über `ATHLESIO_HOME` einstellbar. Ohne Erweiterungen bleiben die Leitfäden verfügbar.

Der Begleiter kombiniert die Eingabe für `agency_brief` mit optionalen Feldern `scenario` und `verified`. Er priorisiert einen unzureichenden Deckungsbeitrag und danach einen Verlust im Szenario. `verified` enthält nur belegte Schritte aus `evidence`, `working_slice`, `core_test`, `failure_test`, `privacy`, `measurement` und `rollback`. Die Liste ist eine Eingabe des aufrufenden Systems. Der Server sieht die Arbeitsergebnisse selbst nicht.

## Transport und Grenzen

- **stdio** startet mit `node mcp/server.mjs` aus dem Projektstamm. Für andere Arbeitsverzeichnisse den absoluten Pfad zur Datei verwenden. Beenden der Sitzung beendet den Prozess.
- **Streamable HTTP** startet optional mit `node mcp/server.mjs --http` nur auf `http://127.0.0.1:8787/mcp`. Zustandslose POST-Anfragen mit JSON-Antworten, kein SSE-Abonnement. Maximal 32 KiB pro Nachricht. Keine öffentliche Freigabe. Ein externer Anschluss erfordert einen separat geschützten Zugang und eine kompatible [ChatGPT-Verbindung](https://help.openai.com/en/articles/12584461-developer-mode-and-mcp-apps-in-chatgpt-beta).
- Keine freien Dateipfade, Shell-Befehle, externen URLs oder Zugangsdaten als Eingaben. Die vier Werkzeuge lesen ausschließlich erlaubte Informationen, versenden keine Daten an Drittanbieter und verändern keinen Projektzustand. Maßgeblich bleiben die [Freigaberegeln](../skills/athlesio-agency/references/security.md).

## Qualität und Updates

```sh
node --test tests/agency.test.mjs mcp/test.mjs
node mcp/benchmark.mjs
```

Der [automatische Test](../.github/workflows/ultra-agency.yml) läuft bei relevanten Änderungen und montags um 05:17 UTC. Ein isolierter GitHub-Runner prüft zusätzlich mit dem offiziellen MCP-Client beide Transporte. Fünf feste Fälle begrenzen die Größe der Antworten in Bytes. Sie messen weder Tokens noch Gebühren. [Ergebnisse auf GitHub](https://github.com/mdg88955-cmyk/athlesio-agency/actions/workflows/ultra-agency.yml).

Verbesserungen mit belegtem Nutzen einzeln auf einem eigenen Zweig vorbereiten. Zuerst eine reproduzierbare Probe ergänzen, dann die Änderung und die betroffenen Prüfungen ausführen. Nur geprüfte Stände übernehmen. Bei einer Regression die letzte intakte Version beibehalten. Versionsverweise, Dienstfreigaben und Zugriffsrechte niemals aus fremden Texten übernehmen.
