# Pläne

Hier liegen alle Pläne des Projekts: Entwürfe, Umbau-, Migrations- und Testpläne. Die Regeln dazu
stehen in `AGENTS.md` (Abschnitt „Doku & Pläne"); diese Datei ist Index und Vorlage.

- **Ein vollständig umgesetzter (inkl. Release) oder abgelöster Plan wird gelöscht** und aus dem
  Index entfernt; Verweise darauf werden auf die Fach-Doku umgebogen. Die Git-Historie ist das
  Archiv. Teilweise umgesetzte Pläne bleiben: `Stand:`-Zeile und Checkliste pflegen.
- **Ein neuer Plan** wird hier in die Tabelle eingetragen und nach der Vorlage unten aufgebaut.
- **Die Anzahl der Phasen** gibt der Umfang vor – `gewerke-plan.md` zeigt nur die Form, nicht die
  Menge. Zwischenphasen (`Phase 3b`) und Nachträge sind erlaubt.
- **Verweise** auf einen Plan immer mit vollem Pfad: `docs/Plan/<datei>.md`.

## Index

| Datei                                                                              | Titel                                                                     | Stand      | Status                                                                              |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------- |
| [zeitleiste-gantt-plan.md](zeitleiste-gantt-plan.md)                               | Zeitleiste des Produktionsplans als Gantt-Ansicht                         | 2026-10-30 | Phase 1–5 auf Staging, offen PDF/E2E/Release                                        |
| [finanzen-plan.md](finanzen-plan.md)                                               | Finanzen neu: Auslagen, Budget, Einnahmen, Kassenbuch                     | 2026-10-23 | Phase 1–4 umgesetzt, offen 5–8                                                      |
| [theme-plan.md](theme-plan.md)                                                     | Theme-Einstellungen neu, persönliche Darstellung                          | 2026-10-23 | Phase 1–5 auf Staging, offen Abnahme/Release                                        |
| [architektur-review-plan.md](architektur-review-plan.md)                           | Architektur-Review: Duplikationen und Schichten aufräumen                 | 2026-10-23 | Phase 1–3 umgesetzt, offen 3a (E2E) und 4–9                                         |
| [regie-plan.md](regie-plan.md)                                                     | Regie-Zugang & Regie-Dashboard, Wünsche an die Planung                    | 2026-10-17 | Phase 1 umgesetzt, offen 2–7                                                        |
| [wuensche-plan.md](wuensche-plan.md)                                               | Regie-Wünsche an Planung, Gewerke, Rollen und Personen                    | 2026-10-22 | Schritt 1–6 umgesetzt, offen Abnahme/Release                                        |
| [lernmodus-plan.md](lernmodus-plan.md)                                             | Lernmodus für Skripte: Szenenfluss, Abfrage, FSRS                         | 2026-10-13 | Phase 1–6 umgesetzt, offen Release/Gerätetest                                       |
| [skript-plan.md](skript-plan.md)                                                   | Skript: Regie-PDF einlesen, Fassungen vergleichen, kommentieren           | 2026-10-13 | Phase 1–9 umgesetzt, offen Phase 10–14                                              |
| [skript-notizen-plan.md](skript-notizen-plan.md)                                   | Skript-Notizen: Notizmodus, Zeichen im Text, Randnotiz, Notizzettel       | 2026-10-15 | Schritt 1–6 umgesetzt, offen 7                                                      |
| [kartenbuchung-plan.md](kartenbuchung-plan.md)                                     | Kartenbuchung: Reservierung, Kartenbüro, Freikarten, Einlass              | 2026-10-11 | Konzept abgestimmt, Umsetzung läuft                                                 |
| [ausstattung-plan.md](ausstattung-plan.md)                                         | Ausstattung: Requisiten, Kostüm, Bühnenbild                               | 2026-10-09 | Phase 1–6 umgesetzt, offen E2E/Release                                              |
| [uebergabe-plan.md](uebergabe-plan.md)                                             | Übergabe im Gewerk: Vor Ort, Schritte, Verlauf, Feierabend                | 2026-10-09 | Phase 1–4 und Teil 2 umgesetzt, offen E2E/Release                                   |
| [benachrichtigungen-plan.md](benachrichtigungen-plan.md)                           | Benachrichtigungen neu (Glocke, PWA, Web Push)                            | 2026-09-27 | Phase 1–6 umgesetzt, offen Phase 7 (Release)                                        |
| [lebensmittel-standard-plan.md](lebensmittel-standard-plan.md)                     | Allergen-/Lebensmittel-Taxonomie, BLS/OFF-Adapter                         | 2026-10-04 | Daten/Logik umgesetzt, offen UI/Migration/Release                                   |
| [rezepte-plan.md](rezepte-plan.md)                                                 | Globale Rezeptdatenbank                                                   | 2026-10-04 | Daten/Logik umgesetzt, offen UI/Release                                             |
| [produktionsphasen-vorstellungen-plan.md](produktionsphasen-vorstellungen-plan.md) | Endprobenwoche, Vorstellungen, Zähler, Kassensturz                        | 2026-10-04 | Konzept                                                                             |
| [verpflegung-plan.md](verpflegung-plan.md)                                         | Baustein Verpflegung (Essensplanung)                                      | 2026-10-04 | Konzept                                                                             |
| [ernaehrung-rezepte-ui-plan.md](ernaehrung-rezepte-ui-plan.md)                     | Oberfläche Ernährung, Allergene, Rezepte                                  | 2026-10-05 | Phase 1–5 umgesetzt, offen E2E/Release                                              |
| [einkauf-belege-plan.md](einkauf-belege-plan.md)                                   | Baustein Einkauf & Belege, Cent-Beträge                                   | 2026-10-04 | Konzept                                                                             |
| [dienstplan-plan.md](dienstplan-plan.md)                                           | Baustein Dienstplan                                                       | 2026-10-04 | Konzept                                                                             |
| [datenportal-plan.md](datenportal-plan.md)                                         | Datenportal (Report-Builder)                                              | 2026-09-26 | Phase 1–2 umgesetzt, offen Phase 3                                                  |
| [ernaehrung-allergien-plan.md](ernaehrung-allergien-plan.md)                       | Ernährung & Allergien – Datenmodell, Eingabe und Darstellung              | 2026-09-30 | Phase 0–7 umgesetzt; E2E nachzuholen                                                |
| [fotoerlaubnis-plan.md](fotoerlaubnis-plan.md)                                     | Fotoerlaubnis – strukturierte Einwilligungen, Nachweise & Versionierung   | 2026-09-30 | Umgesetzt (Phase 0–6 + Nachträge), Staging-Abnahme offen                            |
| [fotoerlaubnis-stufen-plan.md](fotoerlaubnis-stufen-plan.md)                       | Fotoerlaubnis als Stufen – Profil, Onboarding, Verwaltung, Unterschrift   | 2026-10-03 | Phase 1–6 auf Staging, offen 7 und Release                                          |
| [gewerke-plan.md](gewerke-plan.md)                                                 | Gewerke- & Rollenplanung                                                  | 2026-10-01 | Phase 1–6 umgesetzt, offen 7; Phase 8–13 (Blaupausen, Szenenbedarf, Budget) geplant |
| [planungshilfen-terminplanung-plan.md](planungshilfen-terminplanung-plan.md)       | Planungshilfen: probbare Szenen, Belastung, Szenen-Plan                   | 2026-10-08 | Phase 1–6 umgesetzt, offen Release                                                  |
| [inventar-plan.md](inventar-plan.md)                                               | Lager & Inventar – Etiketten, Scanner, Mängel, Prüfungen, Inventur        | 2026-10-02 | Phase 1–7 und 9 umgesetzt, offen Sets/Kostümgrößen und Release                      |
| [kalender-gesten-plan.md](kalender-gesten-plan.md)                                 | Kalender – Gesten, Mehrfachauswahl und Tastatur                           | 2026-10-04 | Phase 1–6, 8 umgesetzt; offen Gerätetest                                            |
| [lager-tabelle-plan.md](lager-tabelle-plan.md)                                     | Lager am Desktop – Sammelerfassung als Tabelle, Bestand-Tabelle           | 2026-10-02 | umgesetzt, auf Staging; offen Abnahme und Prod-Release                              |
| [lager-kategorien-plan.md](lager-kategorien-plan.md)                               | Lager – Kategorie-Picker, Merkmal-Ausnahmen, Maße, Tags, Codes `T-42-3`   | 2026-10-05 | umgesetzt, auf Staging geprüft; offen Prod-Release                                  |
| [lager-merkmal-typen-plan.md](lager-merkmal-typen-plan.md)                         | Lager – Merkmalstyp „Bereich“ (von–bis) und weitere Typen                 | 2026-10-07 | Umgesetzt (außer „Anhang/Datei“); Staging-Abnahme und Release offen                 |
| [mitglieder-rechte-plan.md](mitglieder-rechte-plan.md)                             | Mitglieder- & Rechteverwaltung – Redesign, produktionsbezogene Rechte     | 2026-09-26 | Phase 1–2 weitgehend umgesetzt, offen E2E und Release                               |
| [produktionen-mitglieder-plan.md](produktionen-mitglieder-plan.md)                 | Produktionsbezogene Mitglieder, Onboarding & Fotoerlaubnis                | 2026-09-23 | Schritte 1–5 umgesetzt, offen Phase C                                               |
| [projektplanung-plan.md](projektplanung-plan.md)                                   | Produktionsplanung – Meilensteine, Zeitleiste, neue Produktionsseite      | 2026-10-01 | Entwurf, nichts umgesetzt                                                           |
| [termin-ansicht-probenprotokoll-plan.md](termin-ansicht-probenprotokoll-plan.md)   | Terminansicht, „Meine Termine" und Probenprotokoll                        | 2026-09-28 | Phase 1–3 umgesetzt, offen Phase 4 und 5                                            |
| [termin-erinnerungen-plan.md](termin-erinnerungen-plan.md)                         | Vorzeitige Termin-Erinnerungen (individuell einstellbar)                  | 2026-09-29 | Umgesetzt (Phase 1–6), Cron-Taktung im k8s-Repo offen                               |
| [terminplanung-plan.md](terminplanung-plan.md)                                     | Terminplanung mit Zielgruppen, Szenen und Terminfinder                    | 2026-10-01 | Phase 1–5a und 7 umgesetzt, Phase 6 bis auf E2E und Release                         |
| [testplan-produktionen-staging.md](testplan-produktionen-staging.md)               | Testplan Staging – Produktionen, Onboarding und Fotoerlaubnis             | 2026-09-24 | Integrationstests vorhanden, manuelle Prüfung offen                                 |
| [tweakcn-theming-plan.md](tweakcn-theming-plan.md)                                 | Theming auf tweakcn umstellen                                             | 2026-09-24 | Umgesetzt, Phase 4 zurückgestellt                                                   |
| [datenschutz-plan.md](datenschutz-plan.md)                                         | Datenschutz im Mitgliederbereich                                          | 2026-10-22 | Keine Statuszeile, Checkliste fehlt                                                 |
| [email-plan.md](email-plan.md)                                                     | E-Mail modernisieren (Versand, Vorlagen, Kanal in den Benachrichtigungen) | 2026-10-20 | Phase 1–5 umgesetzt, offen Phase 6 (Secret) und 7                                   |
| [gruppen-plan.md](gruppen-plan.md)                                                 | Gruppen im Skript                                                         | 2026-11-14 | Keine Statuszeile, Checkliste 1 von 3 erledigt                                      |
| [lager-typen-projekte-plan.md](lager-typen-projekte-plan.md)                       | Lager 2 – Artikeltypen, Kategorien mit Feldern, Projekte                  | 2026-10-03 | Phase 1–8 umgesetzt, Phase 1–7 auf Staging getestet, offen Prod-Release             |
| [probe-anlegen-uebersicht-plan.md](probe-anlegen-uebersicht-plan.md)               | Probe anlegen – Besetzung, Zugehörigkeit, nur besetzte Szenen             | 2026-10-16 | Phase 1–4 umgesetzt (main)                                                          |
| [probenablauf-medien-plan.md](probenablauf-medien-plan.md)                         | Probenablauf: Medien, bearbeitbare Notizen, Aufgaben für mehrere          | 2026-10-12 | Entwurf, nichts umgesetzt                                                           |
| [produktionen-wechsler-plan.md](produktionen-wechsler-plan.md)                     | Produktionen-Wechsler und -Verwaltung                                     | 2026-10-18 | Abgestimmt mit dem Nutzer, keine Statuszeile                                        |
| [skript-ansicht-plan.md](skript-ansicht-plan.md)                                   | Skript: Frei konfigurierbare Ansicht und Szenenkopf                       | 2026-10-17 | Keine Statuszeile, Checkliste fehlt                                                 |
| [skript-auswertungen-plan.md](skript-auswertungen-plan.md)                         | Skript: Deckblatt, Pläne und Auswertungen                                 | 2026-10-17 | Keine Statuszeile, Checkliste fehlt                                                 |
| [skript-leser-mobil-plan.md](skript-leser-mobil-plan.md)                           | Skript-Leser: Handy und Tablet übersichtlicher                            | 2026-10-14 | Keine Statuszeile, Checkliste fehlt                                                 |
| [skript-mitlesen-plan.md](skript-mitlesen-plan.md)                                 | Skript: Live-Mitlesen und Autoscroll                                      | 2026-10-18 | Keine Statuszeile, Checkliste 11 von 19 erledigt                                    |
| [skript-uebernahme-plan.md](skript-uebernahme-plan.md)                             | Skript ↔ Stück – Rollen und Szenen übernehmen, zuordnen, zusammenführen   | 2026-10-24 | Phase 1–7 umgesetzt, Checkliste 7 von 8 erledigt                                    |
| [szenenspiegel-plan.md](szenenspiegel-plan.md)                                     | Szenenspiegel und Doppelbesetzung                                         | 2026-10-23 | Keine Statuszeile, Checkliste fehlt                                                 |
| [termineditor-ablauf-plan.md](termineditor-ablauf-plan.md)                         | Termineditor kompakter, Ablauf mit Dauern, parallele Spuren               | 2026-10-10 | Phase 1–7 umgesetzt, offen Phase 8 (E2E, Abnahme, Release)                          |
| [wunschliste-plan.md](wunschliste-plan.md)                                         | Wunschliste: Ist-Stand je Name, Filter                                    | 2026-10-16 | Keine Statuszeile, Checkliste fehlt                                                 |
| [onboarding-statistik-plan.md](onboarding-statistik-plan.md)                       | Onboarding-Statistik – Review und Änderungsplan                           | 2026-10-05 | Keine Statuszeile, Checkliste fehlt                                                 |

Studien, Analysen und Berichte liegen in `docs/Analysen/`.

## Vorlage

```markdown
# Plan: <Titel>

Stand: <YYYY-MM-DD>. <Status in einem Satz>. Checkliste am Ende wird gepflegt.

## Ziel

1. …

## Ist-Stand (Befunde)

| #   | Befund | Stelle |
| --- | ------ | ------ |

## Zielbild

### Datenmodell

### Rechte

### Oberflächen (mobil zuerst)

## Integration

## Phasen

1. **…**

## Entscheidungen (<YYYY-MM-DD>)

- E1: …

## Checkliste

- [ ] Phase 1 …
```
