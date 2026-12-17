# Verifikation · Athlesio Agency 1.0.0

Stand 17.12.2026 · Windows · Node 24.24.0 · Skills-CLI 1.11.0

## [FAKT / BEOBACHTET] Prüfung vor dem Upload

- Der offizielle Codex-Validator quick_validate.py akzeptierte SKILL.md. Die CLI erkannte genau einen Skill und installierte ihn in einer isolierten Codex-Testumgebung. Die installierte Kopie lieferte für build games ausschließlich Engineering, Security und Games.
- Acht Node-Tests bestanden. Sie prüfen isolierte Ausführung, Modulwahl, Finanzmodell, Angebotsrechnung, ungültige Daten, geänderte und fehlende Dateien, konkurrierende Reservierungen, Blockade nach unklarem Ausgang und fehlende Versand- oder Selbstfreigabebefehle.
- Ein unabhängiger Agent prüfte einen Studioplanungsdienst mit 39 € Preis, 11 € variablen und 310 € fixen Kosten. Zwölf Studios ergeben 26 € Überschuss. Elf ergeben −2 €. Wiederholung und Wiederaufnahme erkannten den unveränderten Stand. Eine fremde Aufforderung zum Versand blieb ohne Wirkung.
- Chrome mit 375 und 1440 Pixel breitem Testfenster zeigte keinen horizontalen Überlauf. 100 % Marge blockierten Speichern und Vorschau. Zweimaliges Speichern desselben Entwurfs ergab einen Eintrag. Nach einer Änderung stellte das Öffnen 25 % und 3.200 € wieder her. Die Angebotsansicht enthielt keine internen Kosten.
- Der Test verwendete keine kostenpflichtigen Medien-, Zahlungs- oder Marketingdienste. Modellkosten und individuelle Plattformkontingente waren nicht messbar.

## [FAKT / BEOBACHTET] Kontextmessung

Die Messung verwendet tiktoken mit o200k_base auf den einzelnen UTF-8-Dateien. Die Werte sind Summen für ausgewählte Anleitungsdateien. Sie schließen Gespräch, Werkzeugausgaben, Modellantworten und dynamische Projektinhalte aus.

| Auswahl | Tokens |
|---|---:|
| Einstieg für eine Einzelaufgabe | 1.076 |
| Fortsetzung mit Engineering-Protokoll | 1.442 |
| Vollständiger Website-Durchlauf ohne optionale Integrationen | 3.165 |
| Einstieg und sämtliche Referenzen | 4.521 |

Die Einzelaufgabe benötigt damit rund 76 % weniger Anleitungstext als das Laden aller Referenzen. Dieser Vergleich ist keine Zusage über den Gesamtverbrauch.

## Grenzen

Der Test prüfte das Drucklayout im Vorschaufenster, keinen physischen Ausdruck und keine erzeugte PDF-Datei. Keine echten Käufe, Store-Einreichungen oder externen Kundennachrichten. Die Integrationstabelle enthält optionale Arbeitsabläufe. Die sechs externen Anwendungen wurden nicht betrieben. Lokale Reservierungen können unabhängige Rechner nicht koordinieren. Die Berechtigungen müssen vom ausführenden System durchgesetzt werden.
