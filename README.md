# Athlesio Agency

**Founder OS · v1.0.0 · Deutsch / English**

Ein Briefing für Onlineshops, Websites, Apps, Spiele und SaaS. Athlesio Agency verbindet Geschäftsmodell, Design, Entwicklung, Wirtschaftlichkeit und Markteinführung. Ein kurzer Auftrag lädt nur die dafür benötigten Anleitungen.

**[Hier starten · Start here](START.md)** · [Skill](skills/athlesio-agency/SKILL.md) · [Kalkblatt-Demo](examples/kalkblatt/) · [Prüfbericht](VERIFICATION.md) · [MIT](LICENSE)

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
node skills/athlesio-agency/scripts/agency.mjs economics 3900 1100 31000 12
```

The helper prints JSON. Monetary inputs are cents. Only checkpoint and operation commands use a local SQLite record. It never grants permission or sends remote requests. See [checkpoints](skills/athlesio-agency/references/engineering.md) and [approval boundaries](skills/athlesio-agency/references/security.md). The optional demo stores a draft in the browser only when Save is selected.
