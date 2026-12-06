# Pläne

Hier liegen alle Pläne des Projekts: Entwürfe, Umbau-, Migrations- und Testpläne. Die Regeln dazu
stehen in `AGENTS.md` (Abschnitt „Doku & Pläne"); diese Datei ist Index und Vorlage.

- **Ein vollständig umgesetzter (inkl. Release) oder abgelöster Plan wird gelöscht** und aus dem
  Index entfernt; Verweise darauf werden auf die Fach-Doku umgebogen. Die Git-Historie ist das
  Archiv. Teilweise umgesetzte Pläne bleiben: `Stand:`-Zeile und Checkliste pflegen.
- **Ein neuer Plan** wird hier in die Tabelle eingetragen und nach der Vorlage unten aufgebaut.
- **Die Anzahl der Phasen** gibt der Umfang vor – die Vorlage unten zeigt nur die Form, nicht die
  Menge. Zwischenphasen (`Phase 3b`) und Nachträge sind erlaubt.
- **Verweise** auf einen Plan immer mit vollem Pfad: `docs/Plan/<datei>.md`.

## Index

| Datei                                                                              | Titel                                                                   | Stand      | Status                                            |
| ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ---------- | ------------------------------------------------- |
| [zeitleiste-gantt-plan.md](zeitleiste-gantt-plan.md)                               | Zeitleiste des Produktionsplans als Gantt-Ansicht                       | 2026-10-30 | Phase 1–5 auf Staging, offen PDF/E2E/Release      |
| [finanzen-plan.md](finanzen-plan.md)                                               | Finanzen neu: Auslagen, Budget, Einnahmen, Kassenbuch                   | 2026-10-23 | Phase 1–4 umgesetzt, offen 5–8                    |
| [architektur-review-plan.md](architektur-review-plan.md)                           | Architektur-Review: Duplikationen und Schichten aufräumen               | 2026-10-23 | Phase 1–3 umgesetzt, offen 3a (E2E) und 4–9       |
| [skript-plan.md](skript-plan.md)                                                   | Skript: Regie-PDF einlesen, Fassungen vergleichen, kommentieren         | 2026-10-13 | Phase 1–9 umgesetzt, offen Phase 10–14            |
| [ausstattung-plan.md](ausstattung-plan.md)                                         | Ausstattung: Requisiten, Kostüm, Bühnenbild                             | 2026-10-09 | Phase 1–6 umgesetzt, offen E2E/Release            |
| [lebensmittel-standard-plan.md](lebensmittel-standard-plan.md)                     | Allergen-/Lebensmittel-Taxonomie, BLS/OFF-Adapter                       | 2026-10-04 | Daten/Logik umgesetzt, offen UI/Migration/Release |
| [rezepte-plan.md](rezepte-plan.md)                                                 | Globale Rezeptdatenbank                                                 | 2026-10-04 | Daten/Logik umgesetzt, offen UI/Release           |
| [produktionsphasen-vorstellungen-plan.md](produktionsphasen-vorstellungen-plan.md) | Endprobenwoche, Vorstellungen, Zähler, Kassensturz                      | 2026-10-04 | Konzept                                           |
| [verpflegung-plan.md](verpflegung-plan.md)                                         | Baustein Verpflegung (Essensplanung)                                    | 2026-10-04 | Konzept                                           |
| [einkauf-belege-plan.md](einkauf-belege-plan.md)                                   | Baustein Einkauf & Belege, Cent-Beträge                                 | 2026-10-04 | Konzept                                           |
| [dienstplan-plan.md](dienstplan-plan.md)                                           | Baustein Dienstplan                                                     | 2026-10-04 | Konzept                                           |
| [datenportal-plan.md](datenportal-plan.md)                                         | Datenportal (Report-Builder)                                            | 2026-09-26 | Phase 1–2 umgesetzt, offen Phase 3                |
| [fotoerlaubnis-stufen-plan.md](fotoerlaubnis-stufen-plan.md)                       | Fotoerlaubnis als Stufen – Profil, Onboarding, Verwaltung, Unterschrift | 2026-10-03 | Phase 1–6 auf Staging, offen 7 und Release        |
| [produktionen-mitglieder-plan.md](produktionen-mitglieder-plan.md)                 | Produktionsbezogene Mitglieder, Onboarding & Fotoerlaubnis              | 2026-09-23 | Schritte 1–5 umgesetzt, offen Phase C             |
| [datenschutz-plan.md](datenschutz-plan.md)                                         | Datenschutz im Mitgliederbereich                                        | 2026-10-22 | Keine Statuszeile, Checkliste fehlt               |
| [gruppen-plan.md](gruppen-plan.md)                                                 | Gruppen im Skript                                                       | 2026-11-14 | Keine Statuszeile, Checkliste 1 von 3 erledigt    |
| [probenablauf-medien-plan.md](probenablauf-medien-plan.md)                         | Probenablauf: Medien, bearbeitbare Notizen, Aufgaben für mehrere        | 2026-10-12 | Entwurf, nichts umgesetzt                         |
| [produktionen-wechsler-plan.md](produktionen-wechsler-plan.md)                     | Produktionen-Wechsler und -Verwaltung                                   | 2026-10-18 | Abgestimmt mit dem Nutzer, keine Statuszeile      |
| [skript-ansicht-plan.md](skript-ansicht-plan.md)                                   | Skript: Frei konfigurierbare Ansicht und Szenenkopf                     | 2026-10-17 | Keine Statuszeile, Checkliste fehlt               |
| [skript-auswertungen-plan.md](skript-auswertungen-plan.md)                         | Skript: Deckblatt, Pläne und Auswertungen                               | 2026-10-17 | Keine Statuszeile, Checkliste fehlt               |
| [skript-mitlesen-plan.md](skript-mitlesen-plan.md)                                 | Skript: Live-Mitlesen und Autoscroll                                    | 2026-10-18 | Keine Statuszeile, Checkliste 11 von 19 erledigt  |
| [onboarding-statistik-plan.md](onboarding-statistik-plan.md)                       | Onboarding-Statistik – Review und Änderungsplan                         | 2026-10-05 | Keine Statuszeile, Checkliste fehlt               |
| [offene-tests-plan.md](offene-tests-plan.md)                                       | Offene Tests und Abnahmen aus abgeschlossenen Plänen                    | 2026-12-06 | Sammelliste, Staging/Gerätetest/Release offen     |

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
