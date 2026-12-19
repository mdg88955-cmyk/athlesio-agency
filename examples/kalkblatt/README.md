# Kalkblatt · Pilot

[NUTZERANGABE] Entwickle einen Angebotsrechner für Freelancer mit Zeitaufwand, Marge, Gewinnschwelle, gespeicherten Entwürfen und einer druckbaren Ansicht. Externes Budget 0 €.

[FAKT / BEOBACHTET] Die [Anwendung](index.html) benötigt keine externen Ressourcen. Öffne index.html zusammen mit den drei benachbarten Dateien in einem Browser oder stelle diesen Ordner über einen statischen Webserver bereit. Die GitHub-Dateiansicht zeigt Quelltext. Speichern verwendet den Speicher des aktuellen Browsers. Für Tests nur Beispieldaten eingeben.

## Entscheidung

[FAKT / BEOBACHTET] [Lexware Office](https://www.lexware.de/funktionen/angebote-schreiben/) beschreibt unter anderem PDF-Angebote und Online-Annahme. [sevdesk](https://sevdesk.de/funktionen/) beschreibt den Übergang von einem bestätigten Angebot zur Auftragsbestätigung. Beide Quellen wurden am 17.12.2026 abgerufen. Sie belegen bestehende Angebotsabläufe. Aus ihnen lässt sich keine Nachfrage nach einem neuen Rechner ableiten.

[ANNAHME] Solo-Designer mit Festpreisprojekten wollen vor der Zusage sehen, wie eine zusätzliche Korrekturschleife den Gewinn verändert. Ihre einfache Alternative ist ein Tabellenblatt. Kalkblatt testet eine einzelne Entscheidung vor der Angebotserstellung. Rechnungsstellung, Steuerberechnung, Signatur, Versand und ein Kundenkonto liegen außerhalb des Piloten.

**PILOT** · [ANNAHME] Mit einem begrenzten Bedienungstest beginnen. Kein bezahlter Vertrieb, bis ein Nutzen belegt ist. Wer bereits eine eigene Tabelle pflegt, könnte für den Wechsel zu wenig Zeit sparen.

## Rechenbeispiel

[ANNAHME] 32 Stunden zu internen 65 €, 120 € projektbezogene Kosten, monatlich 600 € Fixkosten auf drei gleichartige Projekte, 25 % Zielmarge. Alle Beträge netto. Der Stundensatz enthält keinen Fixkostenanteil.

[FAKT / BEOBACHTET] Arbeit 2.080 €, anteilige Fixkosten 200 €, Selbstkosten 2.400 €. Der Festpreis beträgt 2.400 € / 0,75 = 3.200 €. Der Deckungsbeitrag von 1.000 € deckt die monatlichen Fixkosten mit einem Projekt. Der Gewinn pro Projekt nach anteiligen Fixkosten beträgt 800 €. Vgl. [IHK zur Kostentrennung](https://www.ihk.de/rostock/servicemarken/branchen/verkehr/brancheninfo-verkehr/existenzgruendung-verkehrsgewerbe-2649360), abgerufen am 17.12.2026.

| [PROGNOSE / SCHÄTZUNG] Aufwand | Ergebnis bei gleichem Preis | Marge |
|---|---:|---:|
| 25,6 Stunden | 1.216 € | 38 % |
| 32 Stunden | 800 € | 25 % |
| 38,4 Stunden | 384 € | 12 % |

## Geschäftsmodell für das Werkzeug

[ANNAHME] Der Rechner bleibt kostenlos. Ein späteres Vorlagenpaket könnte 19 € netto kosten. Modellannahmen sind 3 € variable Kosten pro Verkauf und 160 € monatliche Fixkosten. Kundengewinnung und zusätzliche Arbeitszeit sind noch unbeziffert.

[PROGNOSE / SCHÄTZUNG] Bei 16 € Deckungsbeitrag liegt die Schwelle bei zehn Verkäufen pro Monat. Fünf Verkäufe ergeben −80 €, zehn ergeben 0 €, zwanzig ergeben 160 €. Das sind Modellwerte, keine Verkäufe. Es gibt keinen aktiven Checkout.

## Design, Markteinführung und Messung

[FAKT / BEOBACHTET] Kobaltblau trennt das Ergebnis von den editierbaren Eingaben. Limette hebt Gewinn und Vorschau hervor. Die Vorschau enthält Leistung, Datum und Nettopreis. Interne Zahlen bleiben im Rechner. Die Startansicht ist die Landingpage mit einem direkt nutzbaren Beispiel.

[ANNAHME] Suchintention „Festpreis kalkulieren Freelancer“, ergänzend „Projektmarge berechnen“. Suchvolumen unbekannt. Die Growth-Rolle plant einen moderierten Test mit zwei Textvarianten und identischem Ziel „Beispiel ausprobieren“.

- **A · LinkedIn-Entwurf** — „Dein Angebot steht. Was passiert mit deiner Marge, wenn die Abstimmung sechs Stunden länger dauert? Probiere den Festpreisrechner aus.“
- **B · LinkedIn-Entwurf** — „Welchen Festpreis brauchst du für 25 % Marge? Gib Zeit und Kosten ein und prüfe dein Angebot.“
- **Motiv** — Den Wechsel von 32 auf 38,4 Stunden zeigen. 3.200 € Festpreis bleiben stehen, der Modellgewinn fällt von 800 € auf 384 €. Nur synthetische Werte verwenden.

[ANNAHME] Vor öffentlicher Vermarktung Markenname, Pflichtangaben, Datenschutz und Preisangaben für das Zielgebiet prüfen. Keine Aussagen zu garantierten Gewinnen. Keine Kampagne versendet.

| Geplantes Ereignis | Auslöser | Auswertung |
|---|---|---|
| start | Beispiel im Test geöffnet | einmal pro Testsitzung |
| valid_change | erste gültige Änderung | Eingabe verstanden |
| quote_view | Vorschau nach Änderung geöffnet | Aktivierung |
| print_requested | Druckschaltfläche gedrückt | Absicht, kein bestätigter Export |

[ANNAHME] In 14 Tagen 20 freiwillige Testsitzungen anstreben. Pro Sitzung nur Ereignisse ohne Namen, Beträge oder Freitext manuell zählen. Ab 14 aktivierten Sitzungen Zahlungsbereitschaft separat testen, bei 9–13 die Bedienung überarbeiten, darunter pausieren. Bei weniger als 20 Sitzungen bleibt die Entscheidung offen. Es sind weder Telemetrie noch Live-Tracking eingebaut.

## Kampagnenvorschau

[Sieben Sekunden im Browser](spot.html) · 210 Bilder bei 30 fps, manuell abspielbar und über den Regler überprüfbar. Die Vorschau verwendet die Kalkulation des Rechners. Bei reduzierter Bewegung wechseln nur die drei Zustände. Für den Test die Dateien zusammen bereitstellen. Kein Videoexport und kein Werbeversand.
