# Athlesio Agency Ultra

**Founder OS · v3.3.0 · Deutsch / English**

Ein Briefing für Onlineshops, Websites, Apps, Spiele und SaaS. Athlesio Agency verbindet Geschäftsmodell, Design, Entwicklung, Wirtschaftlichkeit und Markteinführung. Ein kurzer Auftrag lädt nur die dafür benötigten Anleitungen.

**[Hier starten · Start here](START.md)** · [Skill](skills/athlesio-agency/SKILL.md) · [Kalkblatt-Demo](examples/kalkblatt/) · [Prüfbericht v2](VERIFICATION.md) · [MIT](LICENSE)

**[Ultra Agency MCP · Agent, Werkzeuge und Demo](mcp/README.md)** · [Automatische Prüfung](https://github.com/mdg88955-cmyk/athlesio-agency/actions/workflows/ultra-agency.yml)

## Gezielte Prüfungen

[Elf neue Methoden und vier Berechnungen](skills/athlesio-agency/references/lab.md) ergänzen die Planung. Die Cloud kann Schnittlängen und Textkontrast direkt prüfen. Für private Projekte stehen eine Analyse der Änderungsfolgen und ein begrenzter Remotion-Test bereit. Der [Prüfbericht](cloud/LAB.md) trennt externe Quellen, freigegebene Funktionen und offene Grenzen.

## ECC als Fachbibliothek

Athlesio wählt bei größeren Aufträgen eine Methode, eine Prüfrolle und einen konkreten Test aus. Einfache Fragen überspringen den Katalog. Die [Auswahlhilfe](skills/athlesio-agency/references/ecc.md) erklärt die Suche. Der [festgelegte Quellenstand](cloud/extensions.lock.json) umfasst 326 ECC-Skills, 72 Rollen, 121 Regeln, 99 Befehlsbeschreibungen und drei Arbeitskontexte. Drei auf offensive Prüfungen oder personenbezogene Recherche ausgerichtete Module sind ausgenommen. Es laufen keine fremden Hooks, Agenten, Befehle oder Hintergrunddienste.

## Was Ultra auswählt

| Auftrag | Ergebnis |
|---|---|
| „Ändere den Kaufbutton“ | Text und direkte Prüfung, keine Zusatzmodule |
| „Baue einen Shop mit Produktvideo“ | Geschäftskonzept, Warenkorb, Testkauf, Medien und Launch-Paket |
| „Warum steigen die Fehler seit dem Release?“ | Eingrenzung anhand bereinigter Daten, Hypothesen und Prüfschritt |
| „Übernimm den Projektstand“ | Geänderte Dateien, offene Entscheidungen und gezielte Wiederholung der Tests |

[Cloud-Installation](cloud/README.md) · [26 Module und sechs Repositories](cloud/sources.lock.json) · [1.011 Fachanleitungen und acht weitere Quellprojekte](cloud/extensions.lock.json) · [Testläufe](https://github.com/mdg88955-cmyk/athlesio-agency/actions)

Ein Einstieg wählt gezielt aus 48 Bereichen. Der Kern funktioniert auch ohne komplette Cloud-Bibliothek. Externe Dienste werden separat geprüft. Die [Kampagnenvorschau](examples/kalkblatt/spot.html) zeigt ein Beispiel ohne externes Rendering.

## Direkt online nutzen

Öffne die [Startseite](START.md) und kopiere den passenden Auftrag in einen Agenten mit GitHub-Zugriff. So bleibt der Skill auf GitHub. Zugangsdaten und private Briefings gehören ausschließlich in eine dafür freigegebene Umgebung. Ein Link allein aktiviert keinen kontoweiten Standard auf anderen Geräten.

## Optional installieren

Für eine Umgebung, in der du Dateien installieren möchtest, verwende die [Skills-CLI](https://www.skills.sh/docs/cli). Der Befehl erzeugt lokale Dateien. Die CLI unterstützt die Umgebungsvariable `DISABLE_TELEMETRY=1`.

```sh
npx skills add mdg88955-cmyk/athlesio-agency --skill athlesio-agency -a codex
```

Danach beispielsweise `$athlesio-agency full | Entwickle eine Terminverwaltung für kleine Studios. Budget 0 €.`

## English

[Start from a link](START.md) in a GitHub-enabled agent, or use the optional installation command above. Describe the user, desired outcome, platform and constraints in one brief. Responses follow your language. For example, `$athlesio-agency build games | Make a playable original browser puzzle with keyboard controls and a restart button.`

| Mode | Outcome |
|---|---|
| auto / quick | Select the smallest useful scope or solve one task |
| validate | Evaluate evidence, economics and pilot conditions |
| design / build | Design an experience or ship a tested vertical slice |
| growth / audit / launch | Prepare acquisition, review risks or assess readiness |
| full / resume | Complete the workflow or continue from verified work |

Eight roles share one record. The five [domain guides](skills/athlesio-agency/references/) are independent. [Optional integrations](skills/athlesio-agency/references/integrations.md) need their own tools, access and approvals. No provider account is required for the core. Default external spend is zero. External changes always require explicit platform approval.

## Developer checks

Node 22.20+ with built-in SQLite, tested on Node 24. No npm dependencies in this repository. Run from an approved workspace.

```sh
node --test tests/agency.test.mjs
node skills/athlesio-agency/scripts/agency.mjs route build saas
node skills/athlesio-agency/scripts/agency.mjs plan full ecommerce video browser
node skills/athlesio-agency/scripts/agency.mjs plan auto - video handoff
node skills/athlesio-agency/scripts/agency.mjs economics 3900 1100 31000 12
```

The helper prints JSON. Use `plan MODE DOMAIN [NEED ...]` with a domain or `-`. Supported needs: interview, teach, handoff, architecture, domain, review, tdd, browser, mobile, ui, triage, azure, image, video, avatar, animation, provider, discover. Repeated modules are deduplicated. This is a planning aid. It cannot grant permissions or send jobs. Monetary inputs are cents. Only checkpoint and operation commands use a local SQLite record. It never grants permission or sends remote requests. See [checkpoints](skills/athlesio-agency/references/engineering.md) and [approval boundaries](skills/athlesio-agency/references/security.md). The optional demo stores a draft in the browser only when Save is selected.
