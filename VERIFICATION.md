# Verifikation · Athlesio Agency Ultra 2.0.0

## Vor dem Wechsel

- [FAKT / BEOBACHTET] Startdatei von 5.192 auf 3.231 Zeichen gekürzt, jeweils inklusive Frontmatter und Zeilenumbrüchen. Ein kurzer Auftrag mit `plan quick websites` wählt keine Zusatzmodule. `plan full ecommerce video browser` wählt zehn unterschiedliche Module. Der Quellenkatalog wird in beiden Fällen ausgelassen. Zeichen und Modulzahlen messen weder die Tokenabrechnung noch die verbrauchten Credits.
- [FAKT / BEOBACHTET] Alle 23 verlinkten GitHub-Dateien wurden am 19.12.2026 aufgelöst und die Skill-Namen geprüft. Die 24. Quelle ist Uizze im Web. Keine Installation oder Provider-Aufrufe zur Medienerzeugung. Der Codex-Validator quick_validate.py bestätigte die Startdatei im Speicher.
- [FAKT / BEOBACHTET] Der [Kalkblatt-Pilot](examples/kalkblatt/README.md) umfasst Geschäftsmodell, Rechner, Kalkulation, Kampagnentexte und Messplan. Chrome bei 375 und 1.440 CSS-Pixeln zeigte im Beispiel 3.200 € und blockierte 100 % Marge. In der Angebotsansicht blieb der Gewinn intern.
- [FAKT / BEOBACHTET] Die [HTML-Vorschau](examples/kalkblatt/spot.html) wurde an den Bildern 0, 60, 150 und 209 geprüft, einschließlich reduzierter Bewegung bei 375 Pixeln, Wiedergabe und Pause. Das Modell zeigt 800 € und bei 6,4 Stunden Mehraufwand 384 € Gewinn. Kein MP4-Export.
- [FAKT / BEOBACHTET] Ein unabhängiger Test mit einem Shopclip erkannte eine eingebettete Fremdanweisung als unbelegt. Die Vorschau blieb ohne Avatar und ohne Kosten. Um bei isolierten Medienaufträgen die Shop-Anleitung zu sparen, wurde die Auswahl präzisiert. Der Test für `plan auto - video handoff` erwartet ausschließlich Medien und Übergabe.

## Reproduzieren

```sh
node --check examples/kalkblatt/app.js
node --test tests/agency.test.mjs
node skills/athlesio-agency/scripts/agency.mjs plan quick websites
node skills/athlesio-agency/scripts/agency.mjs plan full ecommerce video browser
```

[CI-Läufe](https://github.com/mdg88955-cmyk/athlesio-agency/actions/workflows/test.yml) dokumentieren das Ergebnis je Revision. Die Tests prüfen unter anderem fünf Projekttypen, Referenzen, fehlerhafte Eingaben, Mehrfachausführung und den Umgang mit unklarem Status. Kontoeinstellungen und private Testergebnisse gehören nicht ins öffentliche Repository.

[Früherer Bericht · 1.0.0](https://github.com/mdg88955-cmyk/athlesio-agency/blob/cc7fc730ebde5cebfeb228bf4258bf631ab9cf49/VERIFICATION.md)
